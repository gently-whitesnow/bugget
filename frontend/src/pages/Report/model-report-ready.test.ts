// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const never = () => new Promise<never>(() => {});

// Ожидание чанков проходит один раз за жизнь приложения: каждому тесту — свежая модель.
const openApp = async () => {
  vi.resetModules();
  const page = await import("./model");
  const entity = await import("@/entities/report");
  entity.getReportFx.use(async () => {
    throw new Error("содержимое репорта тесту не нужно");
  });

  return {
    ...page,
    clearReport: entity.clearReport,
    preload: () => void page.preloadMarkdownFx().catch(() => undefined),
    answer: () => entity.getReportFx("1").catch(() => undefined),
    isReady: () => page.$isReportReadyStore.getState(),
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
    const app = await openApp();
    app.preloadMarkdownFx.use(never);
    app.preload();
    // Отсчёт идёт от ответа репорта: долгая загрузка до него в ожидание не входит.
    await vi.advanceTimersByTimeAsync(10_000);
    await app.answer();

    await vi.advanceTimersByTimeAsync(1_400);
    expect(app.isReady()).toBe(false);

    await vi.advanceTimersByTimeAsync(200);
    expect(app.isReady()).toBe(true);
  });

  it("после истёкшего ожидания следующий репорт открывается сразу", async () => {
    const app = await openApp();
    app.preloadMarkdownFx.use(never);
    app.preload();
    await app.answer();
    await vi.advanceTimersByTimeAsync(2_000);

    app.clearReport();
    expect(app.isReady()).toBe(false);
    await app.answer();
    expect(app.isReady()).toBe(true);
  });

  it("отсчёт закрытого репорта не действует на следующий", async () => {
    const app = await openApp();
    app.preloadMarkdownFx.use(never);
    app.preload();
    await app.answer();
    await vi.advanceTimersByTimeAsync(1_000);

    app.clearReport();
    await app.answer();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(app.isReady()).toBe(false);

    await vi.advanceTimersByTimeAsync(600);
    expect(app.isReady()).toBe(true);
  });

  it("чанки загрузились раньше ответа: репорт открывается без ожидания", async () => {
    const app = await openApp();
    app.preloadMarkdownFx.use(async () => undefined);
    await app.preloadMarkdownFx();
    expect(app.isReady()).toBe(false);

    await app.answer();
    expect(app.isReady()).toBe(true);
  });

  it("чанки загрузились во время ожидания: репорт открывается сразу", async () => {
    const app = await openApp();
    let finish = () => {};
    app.preloadMarkdownFx.use(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    app.preload();
    await app.answer();
    await vi.advanceTimersByTimeAsync(300);
    expect(app.isReady()).toBe(false);

    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(app.isReady()).toBe(true);
  });
});
