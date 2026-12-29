import { X } from "lucide-react";

type Props = {
  label: string;
  onClick: () => void;
};

export const CloseButton = ({ label, onClick }: Props) => (
  <button
    className="-my-0.5 -mr-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-base-content/60 transition-colors hover:bg-base-content/10 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-base-content/45"
    type="button"
    onClick={onClick}
    aria-label={label}
  >
    <X className="size-4" aria-hidden />
  </button>
);
