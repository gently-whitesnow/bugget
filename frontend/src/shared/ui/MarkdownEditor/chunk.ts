import { lazyWithPreload } from "@/shared/lib/react/lazyWithPreload";

// CodeMirror — около 97 КБ gzip: грузим его только там, где правят текст.
export const MarkdownEditor = lazyWithPreload(() => import("./MarkdownEditor"));

export const preloadMarkdownEditor = MarkdownEditor.preload;
