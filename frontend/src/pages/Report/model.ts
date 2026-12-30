import {
  combine,
  createEffect,
  createEvent,
  createStore,
  sample,
} from "effector";

import {
  applyExternalSearchResult,
  searchExternal,
} from "./api/externalSearch";
import type {
  ExternalSearchApplyRequest,
  ExternalSearchItem,
  ExternalSearchResponse,
} from "./api/contracts";
import {
  $isReportSettledStore,
  clearReport,
  updateReportPathIdEvent,
} from "@/entities/report";
import { fetchBootstrapFx } from "@/shared/model";
import { preloadMarkdownEditor } from "@/shared/ui/MarkdownEditor";
import { preloadMarkdownText } from "@/shared/ui/MarkdownText";

// Чанки разметки едут параллельно репорту. Не доехали — не беда: поля подгрузят их сами.
export const preloadMarkdownFx = createEffect<void, unknown>(() =>
  Promise.allSettled([preloadMarkdownText(), preloadMarkdownEditor()])
);

// Дольше после ответа репорта чанки не ждём: зависший запрос не давал бы открыть страницу.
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
  $isReportSettledStore,
  $isMarkdownSettled,
  (isReportSettled, isMarkdownSettled) => isReportSettled && isMarkdownSettled
);

// Старт сразу после bootstrap: к переходу из списка чанки уже на месте.
sample({
  clock: [fetchBootstrapFx.done, updateReportPathIdEvent],
  source: $isMarkdownSettled,
  filter: (isSettled) => !isSettled,
  fn: () => undefined,
  target: preloadMarkdownFx,
});

export const searchExternalFx = createEffect<string, ExternalSearchResponse>(
  async (query) => {
    return await searchExternal(query);
  }
);

export const applyExternalSearchResultFx = createEffect<
  ExternalSearchApplyRequest,
  void
>(async (payload) => {
  return await applyExternalSearchResult(payload);
});

export const selectExternalSearchItemEvent = createEvent<ExternalSearchItem>();
export const clearExternalSearchResultsEvent = createEvent<void>();
export const clearExternalSelectionEvent = createEvent<void>();

export const $externalSearchResultsStore = createStore<ExternalSearchItem[]>([])
  .on(searchExternalFx.doneData, (_, data) => data.items)
  .reset(clearReport, clearExternalSearchResultsEvent);

// `total` внешнего поиска — канон Int64String: хранится строкой, сравнивается
// точно (`shared/lib/wireInt64`), `Number(...)` к нему не применяется.
export const $externalSearchTotalStore = createStore<string>("0")
  .on(searchExternalFx.doneData, (_, data) => data.total)
  .reset(clearReport, clearExternalSearchResultsEvent);

export const $selectedExternalSearchItemStore =
  createStore<ExternalSearchItem | null>(null)
    .on(selectExternalSearchItemEvent, (_, item) => item)
    .reset(clearReport, clearExternalSelectionEvent);

sample({
  clock: selectExternalSearchItemEvent,
  target: clearExternalSearchResultsEvent,
});

sample({
  clock: applyExternalSearchResultFx.done,
  target: clearExternalSelectionEvent,
});
