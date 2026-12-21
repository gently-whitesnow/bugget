import { reportStatusMap, ReportStatuses } from "@/shared/config";
import { DropdownOption } from "@/shared/ui";
import { X } from "lucide-react";
import type { MouseEventHandler } from "react";

type StatusFilterOption = {
  value: ReportStatuses;
  badgeClassName: string;
};

type Props = {
  option: DropdownOption<ReportStatuses>;
  onRemove: MouseEventHandler<HTMLButtonElement>;
  statusOptions: StatusFilterOption[];
};

const StatusDropdownToken = ({ option, onRemove, statusOptions }: Props) => {
  const statusMeta = reportStatusMap[option.value];
  const styleOption = statusOptions.find((item) => item.value === option.value);
  const Icon = statusMeta.icon;

  return (
    <span className={`badge badge-lg ${styleOption?.badgeClassName ?? ""}`}>
      <Icon aria-hidden="true" />
      <span className="min-w-0 truncate">{statusMeta.title}</span>
      <button
        type="button"
        onMouseDown={onRemove}
        onClick={onRemove}
        aria-label={`Убрать статус ${statusMeta.title}`}
        className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-base-content/60 transition-colors hover:bg-base-content/10 hover:text-base-content"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  );
};

export default StatusDropdownToken;
