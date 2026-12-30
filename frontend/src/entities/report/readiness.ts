import {
  combine,
  createEffect,
  createEvent,
  createStore,
  sample,
} from "effector";

import { fetchBootstrapFx } from "@/shared/model";
import { preloadMarkdownEditor } from "@/shared/ui/MarkdownEditor";
import { preloadMarkdownText } from "@/shared/ui/MarkdownText";
import {
  $isReportCreatedHereStore,
  $isReportSettledStore,
  clearReport,
  updateReportPathIdEvent,
} from "./model";

// Чанки разметки едут параллельно репорту. Не доехали — не беда: поля подгрузят их сами.
export const preloadMarkdownFx = createEffect<void, unknown>(() =>
  Promise.allSettled([preloadMarkdownText(), preloadMarkdownEditor()])
);

// Предел ожидания чанков после ответа репорта: зависший запрос не должен держать страницу.
const markdownWaitMs = 1500;

const waitForMarkdownFx = createEffect<number, void>(
  () => new Promise((resolve) => setTimeout(resolve, markdownWaitMs))
);

const markdownWaitExpired = createEvent<number>();

// Номер открытого репорта по счёту: по нему отличаем отсчёт, начатый для прошлого.
const $reportVisit = createStore(0).on(clearReport, (visit) => visit + 1);

// Истёкшее ожидание не повторяется: опоздавший чанк подменит заглушку сам.
const $isMarkdownSettled = createStore(false).on(
  [preloadMarkdownFx.finally, markdownWaitExpired],
  () => true
);

sample({
  clock: $isReportSettledStore,
  source: { visit: $reportVisit, isMarkdownSettled: $isMarkdownSettled },
  filter: ({ isMarkdownSettled }, isReportSettled) =>
    isReportSettled && !isMarkdownSettled,
  fn: ({ visit }) => visit,
  target: waitForMarkdownFx,
});

sample({
  clock: waitForMarkdownFx.done,
  source: $reportVisit,
  filter: (visit, { params: startedVisit }) => startedVisit === visit,
  target: markdownWaitExpired,
});

/** Репорт можно рисовать сразу начисто: без заглушек и без сырого markdown. */
export const $isReportReadyStore = combine(
  $isReportCreatedHereStore,
  $isReportSettledStore,
  $isMarkdownSettled,
  (isCreatedHere, isReportSettled, isMarkdownSettled) =>
    isCreatedHere || (isReportSettled && isMarkdownSettled)
);

// Старт сразу после bootstrap: к переходу из списка чанки уже на месте.
sample({
  clock: [fetchBootstrapFx.done, updateReportPathIdEvent],
  source: $isMarkdownSettled,
  filter: (isSettled) => !isSettled,
  fn: () => undefined,
  target: preloadMarkdownFx,
});
