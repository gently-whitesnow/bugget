import { useEffect, useState } from "react";
import {
  ConnectionStatus,
  ConnectionStatusKey,
  restoredStatus,
} from "./connectionStatus";

/** Короткий обрыв сокета (сон вкладки, смена сети) чинится сам — его не показываем. */
export const websocketRevealDelayMs = 1500;
export const restoredVisibleMs = 2000;
/** После возврата сети сокет обычно поднимается сразу: «Переподключаемся» мелькнуло бы. */
export const offlineHoldMs = 600;

/** hidden — чипа нет, held — на экране ещё прежний статус, revealed — виден сам обрыв. */
type WebsocketPhase = "hidden" | "held" | "revealed";

const getWebsocketPhase = (
  prevKey: ConnectionStatusKey | null,
  wasShowing: boolean
): WebsocketPhase => {
  if (!wasShowing) return "hidden";
  return prevKey === "websocket-stuck" ? "revealed" : "held";
};

type DisplayedConnectionStatus = {
  /** Последний показанный статус: остаётся в чипе, пока тот уезжает. */
  status: ConnectionStatus | null;
  isVisible: boolean;
  /** Скрывает чип до появления другого статуса. */
  dismiss: () => void;
};

export const useDisplayedConnectionStatus = (
  current: ConnectionStatus | null
): DisplayedConnectionStatus => {
  const key = current?.key ?? null;
  const [prevKey, setPrevKey] = useState(key);
  const [websocketPhase, setWebsocketPhase] =
    useState<WebsocketPhase>("hidden");
  const [isRestored, setIsRestored] = useState(false);
  const [lastShown, setLastShown] = useState<ConnectionStatus | null>(null);
  const [dismissedKey, setDismissedKey] = useState<ConnectionStatusKey | null>(
    null
  );

  if (key !== prevKey) {
    const wasShowing =
      prevKey === null
        ? isRestored
        : prevKey !== "websocket" || websocketPhase !== "hidden";

    setPrevKey(key);
    setWebsocketPhase(
      key === "websocket" ? getWebsocketPhase(prevKey, wasShowing) : "hidden"
    );
    setIsRestored(
      key === null && wasShowing && prevKey !== null && prevKey !== "degraded"
    );
  }

  const isHoldingOffline =
    websocketPhase === "held" && lastShown?.key === "offline";

  useEffect(() => {
    if (key !== "websocket" || websocketPhase === "revealed") {
      return;
    }

    const timeoutId = window.setTimeout(
      () => setWebsocketPhase("revealed"),
      isHoldingOffline ? offlineHoldMs : websocketRevealDelayMs
    );
    return () => window.clearTimeout(timeoutId);
  }, [key, websocketPhase, isHoldingOffline]);

  useEffect(() => {
    if (!isRestored) {
      return;
    }

    const timeoutId = window.setTimeout(
      () => setIsRestored(false),
      restoredVisibleMs
    );
    return () => window.clearTimeout(timeoutId);
  }, [isRestored]);

  let active: ConnectionStatus | null = current;
  if (key === null) {
    active = isRestored ? restoredStatus : null;
  } else if (key === "websocket" && websocketPhase !== "revealed") {
    active = websocketPhase === "held" ? lastShown : null;
  }

  if (
    active &&
    (active.key !== lastShown?.key || active.message !== lastShown.message)
  ) {
    setLastShown(active);
  }

  const activeKey = active?.key ?? null;
  if (dismissedKey !== null && dismissedKey !== activeKey) {
    setDismissedKey(null);
  }

  return {
    status: active ?? lastShown,
    isVisible: activeKey !== null && dismissedKey !== activeKey,
    dismiss: () => setDismissedKey(activeKey),
  };
};
