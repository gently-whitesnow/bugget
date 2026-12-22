import { FocusEvent, MouseEvent, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  Info,
  LucideIcon,
  TriangleAlert,
} from "lucide-react";
import {
  Notification,
  NotificationAction,
  NotificationType,
} from "@/shared/model";
import { CloseButton } from "./CloseButton";
import "./ToastNotificationItem.css";

type Props = {
  notification: Notification;
  isClosing: boolean;
  onPause: () => void;
  onResume: () => void;
  onClose: () => void;
};

const getActionKindClass = (kind: NotificationAction["kind"]) => {
  switch (kind) {
    case "primary":
      return "btn-primary";
    case "outline":
      return "";
    case "ghost":
    default:
      return "btn-ghost";
  }
};

const appearanceByType: Record<
  NotificationType,
  { Icon: LucideIcon; toneClassName: string }
> = {
  success: { Icon: CircleCheck, toneClassName: "text-success-ink" },
  error: { Icon: CircleAlert, toneClassName: "text-error" },
  warning: { Icon: TriangleAlert, toneClassName: "text-warning-ink" },
  info: { Icon: Info, toneClassName: "text-info-ink" },
};

export const ToastNotificationItem = ({
  notification,
  isClosing,
  onPause,
  onResume,
  onClose,
}: Props) => {
  const [isEntering, setIsEntering] = useState(true);
  const hasCountBadge = (notification.count ?? 1) > 1;
  // Клик мышью тоже оставляет фокус на кнопке, но держать уведомление он не должен.
  const handleMouseLeave = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    if (!currentTarget.querySelector(":focus-visible")) onResume();
  };

  const handleFocus = ({ target }: FocusEvent<HTMLElement>) => {
    if (target.matches(":focus-visible")) onPause();
  };

  const handleBlur = ({
    currentTarget,
    relatedTarget,
  }: FocusEvent<HTMLElement>) => {
    const isFocusInside = currentTarget.contains(relatedTarget);
    if (!isFocusInside && !currentTarget.matches(":hover")) onResume();
  };

  const { Icon, toneClassName } = appearanceByType[notification.type];

  return (
    <div
      className="toast-item"
      data-closing={isClosing}
      onMouseEnter={onPause}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <div className="min-h-0">
        <div
          className="toast-item-card pointer-events-auto mt-2 flex items-start gap-2 rounded-[14px] border border-base-content/15 bg-base-100 p-3 text-sm text-base-content shadow-xl"
          data-entering={isEntering}
          onAnimationEnd={() => setIsEntering(false)}
          role={notification.type === "error" ? "alert" : "status"}
        >
          <span className={`flex h-5 shrink-0 items-center ${toneClassName}`}>
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 wrap-anywhere">
            <div className="flex items-center gap-2">
              <span className="font-medium">{notification.title}</span>
              {hasCountBadge && (
                <span className="badge badge-count">×{notification.count}</span>
              )}
            </div>
            {notification.message && (
              <div className="mt-0.5 text-base-content/70">
                {notification.message}
              </div>
            )}
            {notification.actions && notification.actions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {notification.actions.map((action, index) => (
                  <button
                    key={`${notification.id}-${action.label}-${index}`}
                    className={`btn sm:btn-xs ${getActionKindClass(action.kind)}`}
                    type="button"
                    onClick={action.onClick}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <CloseButton label="Закрыть уведомление" onClick={onClose} />
        </div>
      </div>
    </div>
  );
};
