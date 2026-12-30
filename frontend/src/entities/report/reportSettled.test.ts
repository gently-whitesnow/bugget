// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { $isReportSettledStore, clearReport, getReportFx } from "./model";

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

    const request = getReportFx("1").catch(() => undefined);
    expect($isReportSettledStore.getState()).toBe(false);

    // Ошибка тоже ответ: иначе страница осталась бы пустой.
    await vi.waitFor(() => {
      fail();
      expect($isReportSettledStore.getState()).toBe(true);
    });
    await request;

    clearReport();
    expect($isReportSettledStore.getState()).toBe(false);
  });
});
