import {
  createEffect,
  createEvent,
  createStore,
  sample,
  type Effect,
  type Event,
  type EventCallable,
  type Store,
} from "effector";

import {
  applyTaskToggles,
  hasTask,
  type TaskToggle,
} from "@/shared/lib/markdownEditing";

type ToggleRequest<Target> = { target: Target; toggle: TaskToggle };

type Operation<Target, Params> = { isSent: boolean } & (
  | ({ kind: "toggle" } & ToggleRequest<Target>)
  | { kind: "edit"; params: Params }
);

export type TaskQueue<Target, Params> = {
  toggleTask: EventCallable<ToggleRequest<Target>>;
  saveEdit: EventCallable<Params>;
  dropRecord: EventCallable<number>;
  /** Пункта на прежнем месте нет — одно событие на пачку отметок. */
  toggleMissed: Event<ErrorNotice>;
  /** Ещё не сохранённые отметки и правки — по id записи. */
  $pending: Store<Record<number, Operation<Target, Params>[]>>;
  getRecordId: (target: Target) => number;
  applyPending: (
    text: string,
    target: Target,
    pending: Operation<Target, Params>[]
  ) => string;
};

type ErrorNotice = {
  title: string;
  message: string;
  options: { dedupeKey: string };
};

type Config<
  RecordRef,
  Target extends RecordRef,
  Params extends RecordRef,
  State,
  Done,
  Fail,
> = {
  $records: Store<State>;
  saveFx: Effect<Params, Done, Fail>;
  getRecordId: (record: RecordRef) => number;
  getField: (target: Target) => string;
  getFields: (params: Params) => object;
  /** `undefined` — записи в сторе нет, `null` — текст пуст. */
  readText: (state: State, target: Target) => string | null | undefined;
  toSaveParams: (target: Target, text: string) => Params;
  /** Правку показывает сам редактор: при ошибке черновик должен остаться в нём. */
  isDraftInEditor?: boolean;
};

/**
 * Очередь сохранений для одного вида записей: по одной записи запросы идут строго друг за
 * другом, иначе медленный старый запрос затёр бы новый текст. Модель записи создаёт
 * очередь сама, поэтому та не знает ни о комментариях, ни о шагах, ни о багах.
 */
export const createTaskQueue = <
  RecordRef,
  Target extends RecordRef,
  Params extends RecordRef,
  State,
  Done,
  Fail,
>({
  $records,
  saveFx,
  getRecordId,
  getField,
  getFields,
  readText,
  toSaveParams,
  isDraftInEditor = false,
}: Config<RecordRef, Target, Params, State, Done, Fail>): TaskQueue<
  Target,
  Params
> => {
  type Pending = Operation<Target, Params>;
  type KnownTexts = Record<number, Record<string, unknown> | undefined>;

  const toggleTask = createEvent<ToggleRequest<Target>>();
  const saveEdit = createEvent<Params>();
  const dropRecord = createEvent<number>();
  const batchTaken = createEvent<{ id: number; batch: Pending[] }>();
  const recordIdle = createEvent<number>();
  const queueDrained = createEvent<number>();

  const $activeSaves = createStore<Record<number, number>>({})
    .on(saveFx, (state, params) => {
      const id = getRecordId(params);
      return { ...state, [id]: (state[id] ?? 0) + 1 };
    })
    .on(saveFx.finally, (state, { params }) => {
      const id = getRecordId(params);
      return { ...state, [id]: Math.max(0, (state[id] ?? 0) - 1) };
    });

  sample({
    clock: saveFx.finally,
    source: $activeSaves,
    filter: (saves, { params }) => !saves[getRecordId(params)],
    fn: (_, { params }) => getRecordId(params),
    target: recordIdle,
  });

  // Отметку пользователь уже видел в тексте, который правил, поэтому правка её включает.
  const isReplacedBy = (operation: Pending, fields: object) =>
    operation.kind === "toggle"
      ? getField(operation.target) in fields
      : Object.keys(getFields(operation.params)).every((key) => key in fields);

  const $pending = createStore<Record<number, Pending[]>>({})
    .on(toggleTask, (state, request) => {
      const id = getRecordId(request.target);
      const added: Pending = { kind: "toggle", isSent: false, ...request };
      return { ...state, [id]: [...(state[id] ?? []), added] };
    })
    .on(saveEdit, (state, params) => {
      const id = getRecordId(params);
      const fields = getFields(params);
      const kept = (state[id] ?? []).filter(
        (operation) => operation.isSent || !isReplacedBy(operation, fields)
      );
      return {
        ...state,
        [id]: [...kept, { kind: "edit", isSent: false, params }],
      };
    })
    .on(batchTaken, (state, { id, batch }) => ({
      ...state,
      [id]: (state[id] ?? []).map((operation) =>
        batch.includes(operation) ? { ...operation, isSent: true } : operation
      ),
    }))
    // Сохранилось — изменение уже в тексте записи, не сохранилось — это и есть откат.
    .on(recordIdle, (state, id) => ({
      ...state,
      [id]: (state[id] ?? []).filter(({ isSent }) => !isSent),
    }))
    .on(dropRecord, (state, id) => ({
      ...state,
      [id]: (state[id] ?? []).filter(({ isSent }) => isSent),
    }));

  // При уходе со страницы запись пропадает из стора, а отметки ещё ждут отправки.
  const $knownTexts = createStore<KnownTexts>({})
    .on(saveFx.done, (state, { params }) => {
      const id = getRecordId(params);
      return { ...state, [id]: { ...state[id], ...getFields(params) } };
    })
    .on(queueDrained, (state, id) => ({ ...state, [id]: undefined }));

  sample({
    clock: toggleTask,
    source: { known: $knownTexts, records: $records },
    filter: ({ records }, { target }) =>
      readText(records, target) !== undefined,
    fn: ({ known, records }, { target }) => {
      const id = getRecordId(target);
      const text = readText(records, target);
      return { ...known, [id]: { ...known[id], [getField(target)]: text } };
    },
    target: $knownTexts,
  });

  // Асинхронная граница: к следующему шагу ответ уже разложен по сторам записей.
  const settleFx = createEffect(async (id: number) => id);

  sample({
    clock: [
      toggleTask.map(({ target }) => getRecordId(target)),
      saveEdit.map((params) => getRecordId(params)),
      recordIdle,
    ],
    target: settleFx,
  });

  const recordReady = sample({
    clock: settleFx.doneData,
    source: $activeSaves,
    filter: (saves, id) => !saves[id],
    fn: (_, id) => id,
  });

  sample({
    clock: recordReady,
    source: $pending,
    filter: (pending, id) => !pending[id]?.length,
    fn: (_, id) => id,
    target: queueDrained,
  });

  const batchReady = sample({
    clock: recordReady,
    source: { pending: $pending, known: $knownTexts, records: $records },
    filter: ({ pending }, id) => !!pending[id]?.length,
    fn: ({ pending, known, records }, id) => {
      const [head] = pending[id];
      if (head.kind === "edit") {
        return { id, batch: [head], params: head.params, isMissed: false };
      }

      const { target } = head;
      const field = getField(target);
      const batch = pending[id].filter(
        (operation) =>
          operation.kind === "toggle" && getField(operation.target) === field
      );
      const stored = readText(records, target);
      const saved = String(
        (stored === undefined ? known[id]?.[field] : stored) ?? ""
      );
      const text = applyPending(saved, target, batch);
      return {
        id,
        batch,
        params: text === saved ? null : toSaveParams(target, text),
        isMissed: batch.some(
          (operation) =>
            operation.kind === "toggle" && !hasTask(saved, operation.toggle)
        ),
      };
    },
  });

  sample({ clock: batchReady, target: batchTaken });

  const toggleMissed = sample({
    clock: batchReady,
    filter: ({ isMissed }) => isMissed,
    fn: () => ({
      title: "Не удалось сохранить отметку",
      message: "Текст успели изменить. Проверьте пункт и попробуйте снова",
      options: { dedupeKey: "report-task-toggle-missed" },
    }),
  });

  // Сохранять нечего: пункта нет или уже в нужном состоянии. Очередь идёт дальше.
  sample({
    clock: batchReady,
    filter: ({ params }) => params === null,
    fn: ({ id }) => id,
    target: recordIdle,
  });

  sample({
    clock: batchReady,
    filter: ({ params }) => params !== null,
    fn: ({ params }) => params as Params,
    target: saveFx,
  });

  const applyPending = (text: string, target: Target, pending: Pending[]) => {
    const field = getField(target);
    return pending.reduce((current, operation) => {
      if (operation.kind === "toggle") {
        return getField(operation.target) === field
          ? applyTaskToggles(current, [operation.toggle])
          : current;
      }
      const edited = Object.entries(getFields(operation.params)).find(
        ([key]) => key === field
      )?.[1];
      return typeof edited === "string" && !isDraftInEditor ? edited : current;
    }, text);
  };

  return {
    toggleTask,
    saveEdit,
    dropRecord,
    toggleMissed,
    $pending,
    getRecordId,
    applyPending,
  };
};
