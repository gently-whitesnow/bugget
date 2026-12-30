import { memo, Suspense, type ComponentProps } from "react";
import { MarkdownText } from "./chunk";

type Props = ComponentProps<typeof MarkdownText>;

const LazyMarkdownText = ({ text, className = "", ...props }: Props) => (
  <Suspense
    fallback={
      // Пока чанк грузится, текст виден как есть: без пустого места и прыжка вёрстки.
      <div className={`whitespace-pre-wrap ${className}`.trim()}>{text}</div>
    }
  >
    <MarkdownText text={text} className={className} {...props} />
  </Suspense>
);

export default memo(LazyMarkdownText);
