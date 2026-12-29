import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";

/** Одна поверхность вместо «исходник или вид»: разметка читается прямо в тексте. */
const markdownHighlight = HighlightStyle.define([
  { tag: tags.heading1, fontSize: "1.125rem", fontWeight: "600" },
  { tag: tags.heading2, fontSize: "1rem", fontWeight: "600" },
  {
    tag: [tags.heading3, tags.heading4, tags.heading5, tags.heading6],
    fontWeight: "600",
  },
  { tag: tags.strong, fontWeight: "600" },
  { tag: tags.emphasis, fontStyle: "italic" },
  { tag: tags.strikethrough, textDecoration: "line-through" },
  {
    tag: tags.link,
    color: "var(--color-info)",
    textDecoration: "underline",
  },
  { tag: tags.url, color: "var(--color-info)" },
  {
    tag: [tags.monospace, tags.contentSeparator],
    background: "var(--color-base-200)",
    borderRadius: "0.25rem",
  },
  {
    tag: tags.quote,
    color: "color-mix(in oklab, var(--color-base-content) 72%, transparent)",
  },
  {
    tag: [tags.processingInstruction, tags.meta],
    color: "color-mix(in oklab, var(--color-base-content) 45%, transparent)",
  },
]);

const fieldLook = EditorView.theme({
  // Высота на всю коробку: иначе клик ниже последней строки не ставит фокус.
  "&": {
    height: "100%",
    backgroundColor: "transparent",
    color: "inherit",
    fontSize: "inherit",
    fontFamily: "inherit",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-content": {
    padding: "0",
    minHeight: "100%",
    fontFamily: "inherit",
    caretColor: "var(--color-base-content)",
  },
  ".cm-line": { padding: "0" },
  // Воздух между блоками — padding, а не margin: CodeMirror считает высоту строки по
  // её client rect, и внешний отступ он не видит. С margin клик попадает мимо строки.
  ".cm-line.cm-md-heading": { paddingTop: "0.75em" },
  ".cm-line.cm-md-heading:first-child": { paddingTop: "0" },
  // Строка 24px: зоны нажатия чекбоксов в соседних пунктах не накладываются. Чекбокс стоит
  // на 1px ниже середины строки, отсюда разные отступы. Вылезшая вниз зона дала бы полю
  // полосу прокрутки, поэтому остаток на других шрифтах обрезаем.
  ".cm-line.cm-md-task": { paddingBlock: "1px 3px", overflowY: "clip" },
  ".cm-line.cm-md-quote": {
    borderLeft:
      "2px solid color-mix(in oklab, var(--color-base-content) 20%, transparent)",
    paddingLeft: "0.75em",
    color: "color-mix(in oklab, var(--color-base-content) 72%, transparent)",
  },
  ".cm-content .cm-md-link": { cursor: "pointer" },
  ".cm-scroller": {
    fontFamily: "inherit",
    lineHeight: "1.25rem",
    alignItems: "stretch",
  },
  ".cm-placeholder": {
    color: "color-mix(in oklab, var(--color-base-content) 40%, transparent)",
  },
});

export const markdownLook = [syntaxHighlighting(markdownHighlight), fieldLook];
