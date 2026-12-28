import { createContext, memo, useContext, type ComponentProps } from "react";
import ReactMarkdown, {
  type Components,
  type ExtraProps,
} from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import {
  createTaskToggle,
  type TaskToggle,
} from "@/shared/lib/markdownEditing";
import { rehypeTaskOffsets } from "./rehypeTaskOffsets";
import "./MarkdownText.css";

type Props = {
  text: string;
  className?: string;
  /** Без колбека чекбоксы задач только показывают состояние. */
  onToggleTask?: (toggle: TaskToggle) => void;
};

// Через контекст, а не замыкание в `components`: новый тип компонента перемонтировал бы
// чекбокс, и фокус после переключения терялся бы.
const ToggleContext = createContext<((offset: number) => void) | null>(null);

const linkClassName =
  "break-all text-info underline underline-offset-2 transition-colors hover:text-primary";

// remark-breaks: одиночный перенос строки остаётся переносом, как в старых текстах.
const remarkPlugins = [remarkGfm, remarkBreaks];
const rehypePlugins = [rehypeTaskOffsets];

const TaskCheckbox = ({
  checked,
  node,
  "aria-label": ariaLabel,
}: ComponentProps<"input"> & ExtraProps) => {
  const toggleAt = useContext(ToggleContext);
  const offset = node?.properties.dataTaskOffset;

  if (!toggleAt || typeof offset !== "number") {
    return (
      <input
        type="checkbox"
        checked={checked}
        disabled
        aria-label={ariaLabel}
        className="checkbox checkbox-xs checkbox-readonly"
      />
    );
  }

  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={() => toggleAt(offset)}
      aria-label={ariaLabel}
      className="checkbox checkbox-xs checkbox-inline"
    />
  );
};

const components: Components = {
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClassName}
    >
      {children}
    </a>
  ),
  // Внешние картинки не грузим: адрес из текста репорта показываем ссылкой.
  img: ({ src, alt }) =>
    typeof src === "string" ? (
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        {alt || src}
      </a>
    ) : null,
  input: (props) =>
    props.type === "checkbox" ? <TaskCheckbox {...props} /> : null,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/** Отрисовка markdown из полей репорта. Сырой HTML не исполняется, опасные URL вырезаются. */
const MarkdownText = ({ text, className = "", onToggleTask }: Props) => {
  const toggleAt = onToggleTask
    ? (offset: number) => {
        const toggle = createTaskToggle(text, offset);
        if (toggle) onToggleTask(toggle);
      }
    : null;

  return (
    <ToggleContext.Provider value={toggleAt}>
      <div className={`markdown-text ${className}`.trim()}>
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={components}
        >
          {text}
        </ReactMarkdown>
      </div>
    </ToggleContext.Provider>
  );
};

// Разбор markdown чистый по тексту, а перерисовки родителя частые: без memo он
// пересчитывается на каждое нажатие в соседнем поле.
export default memo(MarkdownText);
