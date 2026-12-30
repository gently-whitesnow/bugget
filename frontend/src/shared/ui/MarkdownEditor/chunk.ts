import { lazyWithPreload } from "@/shared/lib/react/lazyWithPreload";

// CodeMirror — около 97 КБ gzip: отдельный чанк, чтобы не держать запуск приложения.
export const MarkdownEditor = lazyWithPreload(() => import("./MarkdownEditor"));

export const preloadMarkdownEditor = MarkdownEditor.preload;
