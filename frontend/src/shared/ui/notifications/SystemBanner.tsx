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
  $reconnectStuck,
  $socketConnectionStatus,
} from "@/shared/model/socket";
import { useNotifications } from "@/shared/model";
import { headerHeight } from "@/shared/config";
import { ConnectionStatusKey, getConnectionStatus } from "./connectionStatus";
import { useDisplayedConnectionStatus } from "./useDisplayedConnectionStatus";
import { useNetworkStatus } from "./useNetworkStatus";
import { useStatusMorph } from "./useStatusMorph";
import "./SystemBanner.css";

type StatusAppearance = {
  Icon: LucideIcon;
  toneClassName: string;
  iconClassName?: string;
};

const appearanceByKey: Record<ConnectionStatusKey, StatusAppearance> = {
  offline: { Icon: WifiOff, toneClassName: "bg-warning text-warning-content" },
  websocket: {
    Icon: LoaderCircle,
    toneClassName: "bg-warning text-warning-content",
    iconClassName: "animate-spin",
  },
  "websocket-stuck": {
    Icon: TriangleAlert,
    toneClassName: "bg-error text-error-content",
  },
  degraded: {
    Icon: TriangleAlert,
    toneClassName: "bg-warning text-warning-content",
  },
  restored: {
    Icon: CircleCheck,
    toneClassName: "bg-success text-success-content",
  },
};

export const SystemBanner = () => {
  const isOnline = useNetworkStatus();
  const [socketConnectionStatus, reconnectStuck] = useUnit([
    $socketConnectionStatus,
    $reconnectStuck,
  ]);
  const { degradedModeMessage } = useNotifications();
  const { status, isVisible } = useDisplayedConnectionStatus(
    getConnectionStatus({
      isOnline,
      socketConnectionStatus,
      reconnectStuck,
      degradedModeMessage,
    })
  );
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
      className="pointer-events-none fixed inset-x-0 z-[210] flex justify-center px-4"
      style={{ top: `calc(${headerHeight} + 0.5rem)` }}
      role="status"
    >
      <div
        ref={chipRef}
        className="system-status pointer-events-auto flex max-w-full overflow-hidden rounded-[14px] border border-base-content/15 bg-base-100 py-1.5 pl-2 pr-3 text-sm text-base-content shadow-xl"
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
              className={`flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${appearance.toneClassName}`}
            >
              <appearance.Icon
                className={`size-3 ${appearance.iconClassName ?? ""}`}
                strokeWidth={2.5}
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
                className="btn btn-xs"
                onClick={() => window.location.reload()}
              >
                Обновить страницу
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
