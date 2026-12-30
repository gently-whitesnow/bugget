// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  $isReportSettledStore,
  clearReport,
  getReportFx,
  updateReportPathIdEvent,
} from "./model";

afterEach(() => {
  clearReport();
});

describe("$isReportSettledStore", () => {
  it("ждёт ответа и сбрасывается при смене репорта", async () => {
    let fail = () => {};
    getReportFx.use(
      () =>
        new Promise((_, reject) => {
          fail = () => reject(new Error("404"));
        })
    );

    updateReportPathIdEvent("1");
    expect($isReportSettledStore.getState()).toBe(false);

    // Ошибка тоже ответ: иначе страница осталась бы пустой.
    await vi.waitFor(() => {
      fail();
      expect($isReportSettledStore.getState()).toBe(true);
    });

    clearReport();
    expect($isReportSettledStore.getState()).toBe(false);
  });
});
