import { SocketConnectionStatus } from "@/shared/model/socket";

export type ConnectionStatusKey =
  | "offline"
  | "websocket"
  | "websocket-stuck"
  | "degraded"
  | "restored";

export type ConnectionStatus = {
  key: ConnectionStatusKey;
  message: string;
  shouldShowReloadButton?: boolean;
};

export const restoredStatus: ConnectionStatus = {
  key: "restored",
  message: "Соединение восстановлено",
};

type GetConnectionStatusParams = {
  isOnline: boolean;
  socketConnectionStatus: SocketConnectionStatus;
  reconnectStuck: boolean;
  degradedModeMessage: string | null;
};

export const getConnectionStatus = ({
  isOnline,
  socketConnectionStatus,
  reconnectStuck,
  degradedModeMessage,
}: GetConnectionStatusParams): ConnectionStatus | null => {
  if (!isOnline) {
    return {
      key: "offline",
      message: "Нет интернета. Попробуем переподключиться…",
    };
  }

  if (reconnectStuck) {
    return {
      key: "websocket-stuck",
      message:
        "Не удаётся восстановить соединение — данные могут быть неактуальны.",
      shouldShowReloadButton: true,
    };
  }

  if (socketConnectionStatus === SocketConnectionStatus.DISCONNECTED) {
    return {
      key: "websocket",
      message: "Соединение потеряно. Переподключаемся…",
    };
  }

  if (degradedModeMessage) {
    return {
      key: "degraded",
      message: degradedModeMessage,
    };
  }

  return null;
};
