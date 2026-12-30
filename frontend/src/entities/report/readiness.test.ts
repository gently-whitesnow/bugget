// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const never = () => new Promise<never>(() => {});

// Ожидание чанков проходит один раз за жизнь приложения: каждому тесту — свежая модель.
const openApp = async (loadMarkdown: () => Promise<unknown>) => {
  vi.resetModules();
  const report = await import("./index");
  const { fetchBootstrapFx } = await import("@/shared/model");
  const preload = vi.fn(loadMarkdown);
  report.preloadMarkdownFx.use(preload);
  fetchBootstrapFx.use(async () => ({ workspaces: [] }) as never);

  let answer = () => {};
  report.getReportFx.use(
    () =>
      new Promise((_, reject) => {
        answer = () => reject(new Error("содержимое репорта тесту не нужно"));
      })
  );

  return {
    preload,
    bootstrap: () => fetchBootstrapFx(),
    close: report.clearReport,
    open: () => report.updateReportPathIdEvent("1"),
    answer: async () => {
      answer();
      await vi.advanceTimersByTimeAsync(0);
    },
    isReady: () => report.$isReportReadyStore.getState(),
  };
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("готовность репорта к показу", () => {
  it("зависший чанк разметки не держит репорт дольше полутора секунд", async () => {
    const app = await openApp(never);
    app.open();
    // Отсчёт идёт от ответа репорта: долгая загрузка до него в ожидание не входит.
    await vi.advanceTimersByTimeAsync(10_000);
    await app.answer();

    await vi.advanceTimersByTimeAsync(1_400);
    expect(app.isReady()).toBe(false);

    await vi.advanceTimersByTimeAsync(200);
    expect(app.isReady()).toBe(true);
  });

  it("после истёкшего ожидания следующий репорт открывается сразу", async () => {
    const app = await openApp(never);
    app.open();
    await app.answer();
    await vi.advanceTimersByTimeAsync(2_000);

    app.close();
    app.open();
    expect(app.isReady()).toBe(false);
    await app.answer();
    expect(app.isReady()).toBe(true);
  });

  it("отсчёт закрытого репорта не действует на следующий", async () => {
    const app = await openApp(never);
    app.open();
    await app.answer();
    await vi.advanceTimersByTimeAsync(1_000);

    app.close();
    app.open();
    await app.answer();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(app.isReady()).toBe(false);

    await vi.advanceTimersByTimeAsync(600);
    expect(app.isReady()).toBe(true);
  });

  it("чанки загрузились раньше ответа: репорт открывается без ожидания", async () => {
    const app = await openApp(async () => undefined);
    app.open();
    await vi.advanceTimersByTimeAsync(0);
    expect(app.isReady()).toBe(false);

    await app.answer();
    expect(app.isReady()).toBe(true);
  });

  it("чанки загрузились во время ожидания: репорт открывается сразу", async () => {
    let finish = () => {};
    const app = await openApp(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    app.open();
    await app.answer();
    await vi.advanceTimersByTimeAsync(300);
    expect(app.isReady()).toBe(false);

    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(app.isReady()).toBe(true);
  });
});

describe("предзагрузка разметки", () => {
  it("начинается после bootstrap и не повторяется при открытии репорта", async () => {
    const app = await openApp(async () => undefined);
    await app.bootstrap();
    await vi.advanceTimersByTimeAsync(0);
    expect(app.preload).toHaveBeenCalledTimes(1);

    app.open();
    expect(app.preload).toHaveBeenCalledTimes(1);
  });

  it("начинается с открытием репорта, если ещё не загружена", async () => {
    const app = await openApp(never);
    app.open();

    expect(app.preload).toHaveBeenCalledTimes(1);
  });
});
