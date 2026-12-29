// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearAllRequested,
  notifyRequested,
} from "@/shared/model/notifications";
import { NotificationToaster } from "./NotificationToaster";

const ttlMs = 3000;
const longerThanTtlMs = ttlMs * 2;

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

const showToast = async () => {
  render(<NotificationToaster />);
  act(() =>
    notifyRequested({
      type: "info",
      title: "Уведомление",
      ttlMs,
      actions: [{ label: "Действие", onClick: () => undefined }],
    })
  );
  await wait(0);

  return {
    toast: screen.getByRole("status"),
    action: screen.getByRole("button", { name: "Действие" }),
  };
};

const isToastShown = () => screen.queryByText("Уведомление") !== null;

describe("автозакрытие уведомления", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    clearAllRequested();
    vi.useRealTimers();
  });

  it("ждёт, пока фокус с клавиатуры внутри, и закрывается после ухода", async () => {
    const { action } = await showToast();

    act(() => action.focus());
    await wait(longerThanTtlMs);
    expect(isToastShown()).toBe(true);

    act(() => action.blur());
    await wait(longerThanTtlMs);
    expect(isToastShown()).toBe(false);
  });

  it("ждёт, если мышь ушла, а фокус с клавиатуры остался", async () => {
    const { toast, action } = await showToast();

    act(() => action.focus());
    fireEvent.mouseEnter(toast);
    // jsdom после любого события мыши считает фокус мышиным, браузер — нет.
    vi.spyOn(Element.prototype, "querySelector").mockImplementation(
      (selector) => (selector === ":focus-visible" ? action : null)
    );
    fireEvent.mouseLeave(toast);
    vi.restoreAllMocks();
    await wait(longerThanTtlMs);

    expect(isToastShown()).toBe(true);
  });

  it("закрывается после клика мышью и ухода курсора", async () => {
    const { toast, action } = await showToast();

    fireEvent.mouseEnter(toast);
    fireEvent.mouseDown(action);
    act(() => action.focus());
    await wait(longerThanTtlMs);
    expect(isToastShown()).toBe(true);

    fireEvent.mouseLeave(toast);
    await wait(longerThanTtlMs);
    expect(isToastShown()).toBe(false);
  });
});
