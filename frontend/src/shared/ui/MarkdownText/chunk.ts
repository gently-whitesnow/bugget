import { lazyWithPreload } from "@/shared/lib/react/lazyWithPreload";

// react-markdown с плагинами — около 37 KB gzip: грузим, только когда текст показывают.
export const MarkdownText = lazyWithPreload(() => import("./MarkdownText"));

export const preloadMarkdownText = MarkdownText.preload;
