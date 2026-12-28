import {
  createEffect,
  createEvent,
  createStore,
  sample,
  type Effect,
  type EventCallable,
  type Store,
} from "effector";

import {
  applyTaskToggles,
  type TaskToggle,
} from "@/shared/lib/markdownEditing";

type QueuedToggle<Target> = {
  target: Target;
  toggle: TaskToggle;
  isSent: boolean;
};

export type TaskQueue<Target> = {
  toggleTask: EventCallable<{ target: Target; toggle: TaskToggle }>;
  /** Нажатые, но ещё не сохранённые отметки — по id записи. */
  $toggles: Store<Record<number, QueuedToggle<Target>[]>>;
  getRecordId: (target: Target) => number;
  isSameText: (a: Target, b: Target) => boolean;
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
  isSameText?: (a: Target, b: Target) => boolean;
  readText: (state: State, target: Target) => string | null | undefined;
  toSaveParams: (target: Target, text: string) => Params;
};

/**
 * Очередь отметок для одного вида записей. Модель записи создаёт её сама, поэтому
 * очередь не знает ни о комментариях, ни о шагах, ни о багах.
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
  isSameText = () => true,
  readText,
  toSaveParams,
}: Config<RecordRef, Target, Params, State, Done, Fail>): TaskQueue<Target> => {
  const toggleTask = createEvent<{ target: Target; toggle: TaskToggle }>();
  const batchTaken = createEvent<{ id: number; target: Target }>();
  const recordIdle = createEvent<number>();

  // Считаем сохранения любым путём, в том числе обычной правкой: отметка ждёт их конца,
  // чтобы лечь на свежий текст, а не затереть его.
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

  const $toggles = createStore<Record<number, QueuedToggle<Target>[]>>({})
    .on(toggleTask, (state, { target, toggle }) => {
      const id = getRecordId(target);
      const queued = { target, toggle, isSent: false };
      return { ...state, [id]: [...(state[id] ?? []), queued] };
    })
    .on(batchTaken, (state, { id, target }) => ({
      ...state,
      [id]: (state[id] ?? []).map((item) =>
        isSameText(item.target, target) ? { ...item, isSent: true } : item
      ),
    }))
    // Сохранилось — отметка уже в тексте записи, не сохранилось — это и есть откат.
    .on(recordIdle, (state, id) => ({
      ...state,
      [id]: (state[id] ?? []).filter((item) => !item.isSent),
    }));

  // Асинхронная граница: к следующему шагу ответ уже разложен по сторам записей.
  const settleFx = createEffect(async (id: number) => id);

  sample({
    clock: [toggleTask.map(({ target }) => getRecordId(target)), recordIdle],
    target: settleFx,
  });

  const saveRequested = sample({
    clock: settleFx.doneData,
    source: { toggles: $toggles, saves: $activeSaves, records: $records },
    filter: ({ toggles, saves }, id) => !saves[id] && !!toggles[id]?.length,
    fn: ({ toggles, records }, id) => {
      const queue = toggles[id];
      const { target } = queue[0];
      const saved = readText(records, target) ?? "";
      const text = applyTaskToggles(
        saved,
        queue
          .filter((item) => isSameText(item.target, target))
          .map((item) => item.toggle)
      );
      return { id, target, text, isChanged: text !== saved };
    },
  });

  sample({ clock: saveRequested, target: batchTaken });

  // Сохранять нечего: пункт исчез или уже в нужном состоянии. Очередь идёт дальше.
  sample({
    clock: saveRequested,
    filter: ({ isChanged }) => !isChanged,
    fn: ({ id }) => id,
    target: recordIdle,
  });

  sample({
    clock: saveRequested,
    filter: ({ isChanged }) => isChanged,
    fn: ({ target, text }) => toSaveParams(target, text),
    target: saveFx,
  });

  return { toggleTask, $toggles, getRecordId, isSameText };
};
