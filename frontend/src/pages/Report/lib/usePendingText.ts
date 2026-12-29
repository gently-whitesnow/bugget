import { useStoreMap } from "effector-react";
import type { SaveQueue } from "../model-save-queue";

/** Текст поля вместе с изменениями, которые ещё не сохранились. */
export const usePendingText = <Params>(
  { $queue, readText }: SaveQueue<Params>,
  recordId: number,
  field: string,
  saved: string
): string =>
  useStoreMap({
    store: $queue,
    keys: [recordId, field, saved] as const,
    fn: (state, [id, name, text]) => readText(state[id], name, text),
  });
