// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConnectionStatus } from "./connectionStatus";
import {
  offlineHoldMs,
  restoredVisibleMs,
  useDisplayedConnectionStatus,
  websocketRevealDelayMs,
} from "./useDisplayedConnectionStatus";

const offline: ConnectionStatus = { key: "offline", message: "Нет интернета" };
const websocket: ConnectionStatus = {
  key: "websocket",
  message: "Переподключаемся",
};
const degraded: ConnectionStatus = { key: "degraded", message: "Деградация" };

const render = (initial: ConnectionStatus | null) =>
  renderHook(({ current }) => useDisplayedConnectionStatus(current), {
    initialProps: { current: initial },
  });

describe("useDisplayedConnectionStatus", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("показывает отсутствие интернета сразу", () => {
    const { result, rerender } = render(null);

    rerender({ current: offline });

    expect(result.current).toMatchObject({ status: offline, isVisible: true });
  });

  it("не показывает короткий обрыв сокета", () => {
    const { result, rerender } = render(null);

    rerender({ current: websocket });
    expect(result.current.isVisible).toBe(false);
    act(() => vi.advanceTimersByTime(websocketRevealDelayMs - 1));
    rerender({ current: null });

    expect(result.current.isVisible).toBe(false);
    act(() => vi.advanceTimersByTime(restoredVisibleMs));
    expect(result.current.isVisible).toBe(false);
  });

  it("показывает долгий обрыв сокета после задержки", () => {
    const { result, rerender } = render(null);

    rerender({ current: websocket });
    act(() => vi.advanceTimersByTime(websocketRevealDelayMs));

    expect(result.current).toMatchObject({
      status: websocket,
      isVisible: true,
    });
  });

  it("после показанной проблемы сообщает о восстановлении и скрывается", () => {
    const { result, rerender } = render(offline);

    rerender({ current: null });
    expect(result.current.status?.key).toBe("restored");
    expect(result.current.isVisible).toBe(true);

    act(() => vi.advanceTimersByTime(restoredVisibleMs));
    expect(result.current.isVisible).toBe(false);
    expect(result.current.status?.key).toBe("restored");
  });

  it("переход из офлайна в переподключение сокета не прячет чип", () => {
    const { result, rerender } = render(offline);

    rerender({ current: websocket });
    expect(result.current).toMatchObject({ status: offline, isVisible: true });

    act(() => vi.advanceTimersByTime(offlineHoldMs));
    expect(result.current).toMatchObject({
      status: websocket,
      isVisible: true,
    });
  });

  it("быстрое восстановление после офлайна не мелькает переподключением", () => {
    const { result, rerender } = render(offline);

    rerender({ current: websocket });
    act(() => vi.advanceTimersByTime(offlineHoldMs - 1));
    expect(result.current).toMatchObject({ status: offline, isVisible: true });
    rerender({ current: null });

    expect(result.current.status?.key).toBe("restored");
    expect(result.current.isVisible).toBe(true);
  });

  it("короткий обрыв не перебивает деградированный режим, долгий — виден", () => {
    const { result, rerender } = render(degraded);

    rerender({ current: websocket });
    act(() => vi.advanceTimersByTime(websocketRevealDelayMs - 1));
    expect(result.current).toMatchObject({ status: degraded, isVisible: true });

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toMatchObject({
      status: websocket,
      isVisible: true,
    });
  });

  it("короткий обрыв сразу после восстановления не мелькает", () => {
    const { result, rerender } = render(offline);
    rerender({ current: null });

    rerender({ current: websocket });
    act(() => vi.advanceTimersByTime(websocketRevealDelayMs - 1));
    expect(result.current.status?.key).toBe("restored");
    rerender({ current: null });
    expect(result.current.status?.key).toBe("restored");

    act(() => vi.advanceTimersByTime(restoredVisibleMs));
    expect(result.current.isVisible).toBe(false);
  });

  it("снятие деградированного режима не показывает восстановление", () => {
    const { result, rerender } = render(degraded);

    rerender({ current: null });

    expect(result.current).toMatchObject({
      status: degraded,
      isVisible: false,
    });
  });

  it("после скрытия молчит, пока не сменится статус", () => {
    const { result, rerender } = render(offline);

    act(() => result.current.dismiss());
    rerender({ current: offline });
    expect(result.current.isVisible).toBe(false);

    rerender({ current: null });
    expect(result.current).toMatchObject({
      status: { key: "restored" },
      isVisible: true,
    });
  });

  it("показывает скрытый статус, если он возник заново", () => {
    const { result, rerender } = render(degraded);

    act(() => result.current.dismiss());
    rerender({ current: null });
    rerender({ current: degraded });

    expect(result.current).toMatchObject({ status: degraded, isVisible: true });
  });
});
