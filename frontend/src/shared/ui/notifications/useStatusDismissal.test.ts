// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConnectionStatusKey } from "./connectionStatus";
import { useStatusDismissal } from "./useStatusDismissal";

const render = (shownKey: ConnectionStatusKey | null) =>
  renderHook(({ shownKey }) => useStatusDismissal(shownKey), {
    initialProps: { shownKey },
  });

describe("useStatusDismissal", () => {
  it("скрывает статус, пока он не сменится", () => {
    const { result, rerender } = render("websocket");

    act(() => result.current.dismiss());
    rerender({ shownKey: "websocket" });
    expect(result.current.isDismissed).toBe(true);

    rerender({ shownKey: "websocket-stuck" });
    expect(result.current.isDismissed).toBe(false);
  });

  it("показывает тот же статус, если он возник заново", () => {
    const { result, rerender } = render("degraded");

    act(() => result.current.dismiss());
    rerender({ shownKey: null });
    rerender({ shownKey: "degraded" });

    expect(result.current.isDismissed).toBe(false);
  });
});
