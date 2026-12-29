import {
  createEvent,
  createStore,
  sample,
  type Effect,
  type EventCallable,
  type Store,
} from "effector";

type Fields = Record<string, unknown>;

export type SaveQueue<Params> = {
  save: EventCallable<Params>;
  /** Запись удалена: ожидающее по ней больше не отправляем. */
  drop: EventCallable<number>;
  /** Несохранённое по id записи: первое уже отправлено, остальное ждёт. */
  $queue: Store<Record<number, Params[]>>;
  /** Последний несохранённый текст поля, а если такого нет — `saved`. */
  readText: (
    queue: Params[] | undefined,
    field: string,
    saved: string
  ) => string;
};

type Config<Params, Done, Fail> = {
  saveFx: Effect<Params, Done, Fail>;
  getRecordId: (params: Params) => number;
  getFields: (params: Params) => object;
};

/**
 * По одной записи запросы идут строго друг за другом: иначе медленный старый запрос
 * затёр бы новый текст. Из ожидающих изменений одного поля остаётся последнее.
 */
export const createSaveQueue = <Params, Done, Fail>({
  saveFx,
  getRecordId,
  getFields,
}: Config<Params, Done, Fail>): SaveQueue<Params> => {
  const save = createEvent<Params>();
  const drop = createEvent<number>();

  const isCoveredBy = (older: Params, newer: Params) => {
    const fields = getFields(newer);
    return Object.keys(getFields(older)).every((key) => key in fields);
  };

  const $queue = createStore<Record<number, Params[]>>({})
    .on(save, (state, params) => {
      const id = getRecordId(params);
      const [sent, ...waiting] = state[id] ?? [];
      if (!sent) return { ...state, [id]: [params] };
      const kept = waiting.filter((older) => !isCoveredBy(older, params));
      return { ...state, [id]: [sent, ...kept, params] };
    })
    .on(saveFx.finally, (state, { params }) => {
      const id = getRecordId(params);
      return { ...state, [id]: (state[id] ?? []).slice(1) };
    })
    .on(drop, (state, id) => ({
      ...state,
      [id]: (state[id] ?? []).slice(0, 1),
    }));

  sample({
    clock: save,
    source: $queue,
    filter: (queue, params) => queue[getRecordId(params)].length === 1,
    fn: (_, params) => params,
    target: saveFx,
  });

  // И после ошибки тоже: одно неудачное сохранение не останавливает следующие.
  sample({
    clock: saveFx.finally,
    source: $queue,
    filter: (queue, { params }) => queue[getRecordId(params)].length > 0,
    fn: (queue, { params }) => queue[getRecordId(params)][0],
    target: saveFx,
  });

  const readText = (
    queue: Params[] | undefined,
    field: string,
    saved: string
  ) => {
    const texts = (queue ?? [])
      .map((params) => (getFields(params) as Fields)[field])
      .filter((text) => typeof text === "string");
    return texts.at(-1) ?? saved;
  };

  return { save, drop, $queue, readText };
};
