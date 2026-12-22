import { useState } from "react";
import { ConnectionStatusKey } from "./connectionStatus";

/** Скрывает статус по просьбе пользователя, пока на экране не должен появиться другой. */
export const useStatusDismissal = (shownKey: ConnectionStatusKey | null) => {
  const [dismissedKey, setDismissedKey] = useState<ConnectionStatusKey | null>(
    null
  );

  if (dismissedKey !== null && dismissedKey !== shownKey) {
    setDismissedKey(null);
  }

  return {
    isDismissed: shownKey !== null && dismissedKey === shownKey,
    dismiss: () => setDismissedKey(shownKey),
  };
};
