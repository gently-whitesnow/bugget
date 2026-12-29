import { Paperclip } from "lucide-react";

type Props = {
  disabled?: boolean;
  onClick: () => void;
};

const AttachFileButton = ({ disabled, onClick }: Props) => {
  return (
    // Отрицательный отступ: область нажатия шире иконки, но ряд не раздвигает.
    <button
      className="icon-action -m-1.5 self-center"
      disabled={disabled}
      onClick={onClick}
      title="Прикрепить файл"
    >
      <Paperclip className="w-4 h-4" />
    </button>
  );
};

export default AttachFileButton;
