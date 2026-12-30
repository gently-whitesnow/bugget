import { MouseEvent, useEffect, useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Check, Trash2, Link as LinkIcon } from "lucide-react";

import { useUnit } from "effector-react";
import { BugStatuses, CreatorTypes } from "@/shared/config";
import { AutoResizeTextarea } from "@/shared/ui";
import { BugClientEntity } from "@/entities/report";
import { $authUserStore } from "@/entities/user";
import { $usersStore } from "@/entities/report";
import {
  removeNewBugEvent,
  updateNewBugTitleEvent,
} from "@/pages/Report/model-create-bug";
import { getBugAnchorHref, useCopyAnchorLink } from "../../../../../../lib";

import BugStatusSelect from "./components/BugStatusSelect/BugStatusSelect";

type Props = {
  bug: BugClientEntity;
  onStatusChange?: (status: BugStatuses) => void;
  onTitleChange?: (title: string) => void;
  isFirstBug?: boolean;
};

const titlePlaceholder = "Название бага";

const BugHeader = ({
  bug,
  onStatusChange,
  onTitleChange,
  isFirstBug = false,
}: Props) => {
  const currentUser = useUnit($authUserStore);
  const users = useUnit($usersStore);
  const [removeLocalBug, updateLocalBugTitle] = useUnit([
    removeNewBugEvent,
    updateNewBugTitleEvent,
  ]);
  const isAgentBug = bug.creatorType === CreatorTypes.AGENT;
  const isAuthorCurrentUser = Boolean(
    currentUser?.id && bug.creatorUserId === currentUser.id
  );
  const authorName = users[bug.creatorUserId]?.name;
  // Баг от агента подписывается «агентом» без имени владельца токена (kaiten 237718).
  const authorFragment = isAgentBug
    ? " агентом"
    : isAuthorCurrentUser
      ? " вами"
      : authorName
        ? ` пользователем ${authorName}`
        : "";

  const displayTitle = bug.title ?? `Баг #${bug.id}`;
  const [localTitle, setLocalTitle] = useState(displayTitle);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync localTitle when bug.title changes from a WebSocket patch event
  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setLocalTitle(displayTitle);
    }
  }, [displayTitle]);

  const handleDeleteLocalBug = () => {
    removeLocalBug({ clientId: bug.clientId });
  };

  const handleTitleSave = (nextTitle: string) => {
    const trimmed = nextTitle.trim();
    if (!trimmed) {
      setLocalTitle(displayTitle);
      return;
    }

    setLocalTitle(trimmed);

    if (bug.isLocalOnly) {
      updateLocalBugTitle({ clientId: bug.clientId, title: trimmed });
    } else if (onTitleChange) {
      onTitleChange(trimmed);
    }
  };

  const titleTextClassName = "col-start-1 row-start-1 text-lg font-bold";
  const inputClassName = `${titleTextClassName} w-0 min-w-full min-h-[28px] bg-transparent border-none outline-none focus:outline-none focus:ring-0`;

  const { copyLink, isCopied } = useCopyAnchorLink({
    anchorHref: getBugAnchorHref(bug.id),
    errorLogLabel: "Не удалось скопировать ссылку на баг",
  });

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Клик с клавишей-модификатором оставляем браузеру: новая вкладка, окно.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    // Без этого страница прыгает к началу карточки.
    event.preventDefault();
    void copyLink();
  };

  const copyLinkLabel = isCopied
    ? "Ссылка скопирована"
    : "Скопировать ссылку на баг";

  return (
    <div className="bug-card-actions mb-1">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex min-w-0 flex-1 items-start">
          {/* Поле само по тексту не сужается: ширину задаёт невидимая копия названия,
              чтобы ссылка стояла сразу за ним. Запас справа — под каретку. */}
          <div className="grid min-w-0">
            <span
              aria-hidden="true"
              className={`${titleTextClassName} invisible h-0 pe-0.5 whitespace-pre-wrap wrap-anywhere`}
            >
              {localTitle || titlePlaceholder}
            </span>
            <AutoResizeTextarea
              ref={inputRef}
              value={localTitle}
              onChange={setLocalTitle}
              onBlur={handleTitleSave}
              onSave={handleTitleSave}
              maxLength={128}
              rollbackValue={displayTitle}
              className={inputClassName}
              placeholder={titlePlaceholder}
            />
          </div>
          {!bug.isLocalOnly && (
            <a
              href={getBugAnchorHref(bug.id)}
              onClick={handleLinkClick}
              className="icon-action"
              title={copyLinkLabel}
              aria-label={copyLinkLabel}
            >
              <span className="copied-swap" data-copied={isCopied}>
                <span>
                  <LinkIcon className="w-4 h-4" />
                </span>
                <Check className="w-4 h-4 text-success-ink" />
              </span>
            </a>
          )}
        </div>

        {!bug.isLocalOnly &&
          onStatusChange &&
          bug.status === BugStatuses.FIXED && (
            // На узкой странице бейдж уходит под название, иначе названию не остаётся места
            <div className="order-last flex w-full items-center @xl/app-layout:order-none @xl/app-layout:h-8 @xl/app-layout:w-auto">
              <span className="badge badge-warning">ожидает проверки</span>
            </div>
          )}

        <div className="flex min-h-8 items-center gap-2">
          {bug.isLocalOnly
            ? !isFirstBug && (
                <button
                  onClick={handleDeleteLocalBug}
                  className="btn btn-ghost btn-sm text-error hover:bg-error/10"
                  title="Удалить локальный баг"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )
            : onStatusChange && (
                <BugStatusSelect
                  status={bug.status}
                  onChange={onStatusChange}
                />
              )}
        </div>
      </div>

      {/* Держит место под строку «Создан…», чтобы карточка не росла при сохранении. */}
      {bug.isLocalOnly && (
        <div className="invisible mt-0.5 text-xs" aria-hidden="true">
          Создан
        </div>
      )}

      {!bug.isLocalOnly && bug.createdAt && (
        <div className="mt-0.5 flex items-center gap-2">
          <div className="text-xs text-base-content/55">
            Создан{" "}
            {formatDistanceToNow(new Date(bug.createdAt), {
              addSuffix: true,
              locale: ru,
            })}
            <span>{authorFragment}</span>
          </div>
          {isAgentBug ? <span className="badge">агент</span> : null}
        </div>
      )}
    </div>
  );
};

export default BugHeader;
