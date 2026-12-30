import { lazyWithPreload } from "@/shared/lib/react/lazyWithPreload";

// react-markdown с плагинами — около 37 КБ gzip: отдельный чанк, чтобы не держать
// запуск приложения.
export const MarkdownText = lazyWithPreload(() => import("./MarkdownText"));

export const preloadMarkdownText = MarkdownText.preload;
