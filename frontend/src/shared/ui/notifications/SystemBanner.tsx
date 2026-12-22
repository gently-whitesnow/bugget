import { useRef } from "react";
import { useUnit } from "effector-react";
import {
  CircleCheck,
  LoaderCircle,
  LucideIcon,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import {
  $isOnline,
  $reconnectStuck,
  $socketConnectionStatus,
} from "@/shared/model/socket";
import { useNotifications } from "@/shared/model";
import { headerHeight } from "@/shared/config";
import { CloseButton } from "./components/CloseButton";
import { ConnectionStatusKey, getConnectionStatus } from "./connectionStatus";
import { useDisplayedConnectionStatus } from "./useDisplayedConnectionStatus";
import { useStatusDismissal } from "./useStatusDismissal";
import { useStatusMorph } from "./useStatusMorph";
import "./SystemBanner.css";

type StatusAppearance = {
  Icon: LucideIcon;
  toneClassName: string;
  iconClassName?: string;
};

const appearanceByKey: Record<ConnectionStatusKey, StatusAppearance> = {
  offline: { Icon: WifiOff, toneClassName: "text-warning-ink" },
  websocket: {
    Icon: LoaderCircle,
    toneClassName: "text-warning-ink",
    iconClassName: "animate-spin",
  },
  "websocket-stuck": {
    Icon: TriangleAlert,
    toneClassName: "text-error",
  },
  degraded: {
    Icon: TriangleAlert,
    toneClassName: "text-warning-ink",
  },
  restored: {
    Icon: CircleCheck,
    toneClassName: "text-success-ink",
  },
};

export const SystemBanner = () => {
  const [isOnline, socketConnectionStatus, reconnectStuck] = useUnit([
    $isOnline,
    $socketConnectionStatus,
    $reconnectStuck,
  ]);
  const { degradedModeMessage } = useNotifications();
  const { status, isVisible: isShown } = useDisplayedConnectionStatus(
    getConnectionStatus({
      isOnline,
      socketConnectionStatus,
      reconnectStuck,
      degradedModeMessage,
    })
  );
  const { isDismissed, dismiss } = useStatusDismissal(
    isShown && status ? status.key : null
  );
  const isVisible = isShown && !isDismissed;
  const appearance = status ? appearanceByKey[status.key] : null;
  const chipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  useStatusMorph({
    chipRef,
    contentRef,
    messageRef,
    message: status?.message,
    isVisible,
  });

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[190] flex justify-center px-4"
      style={{ top: `calc(${headerHeight} + 0.5rem)` }}
      role="status"
    >
      <div
        ref={chipRef}
        className="system-status pointer-events-auto flex max-w-full overflow-hidden rounded-[14px] border border-base-content/15 bg-base-100 py-1.5 pl-2.5 pr-3 text-sm text-base-content shadow-xl"
        data-visible={isVisible}
        aria-hidden={!isVisible}
        inert={!isVisible}
      >
        <div
          ref={contentRef}
          className="flex items-start gap-2 sm:items-center"
        >
          {appearance && (
            <span
              className={`flex h-5 shrink-0 items-center transition-colors duration-200 ${appearance.toneClassName}`}
            >
              <appearance.Icon
                className={`size-4 ${appearance.iconClassName ?? ""}`}
                aria-hidden
              />
            </span>
          )}
          <div
            ref={messageRef}
            className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3"
          >
            <span>{status?.message}</span>
            {status?.shouldShowReloadButton && (
              <button
                type="button"
                className="btn sm:btn-xs"
                onClick={() => window.location.reload()}
              >
                Обновить страницу
              </button>
            )}
          </div>
          {status && status.key !== "restored" && (
            <CloseButton label="Скрыть сообщение" onClick={dismiss} />
          )}
        </div>
      </div>
    </div>
  );
};
