import type { ExtraProps } from "react-markdown";
import { findTaskOffset } from "@/shared/lib/markdownEditing";

type Element = NonNullable<ExtraProps["node"]>;
type Child = Element["children"][number];
type Parent = { children: { type: string }[] };

const blockTags = new Set(["p", "ul", "ol", "pre", "blockquote", "table"]);

const isElement = (node: { type: string }): node is Element =>
  node.type === "element";

const textOf = (node: Child): string => {
  if (node.type === "text") return node.value;
  return isElement(node) ? node.children.map(textOf).join("") : "";
};

/** Подпись — строка самого пункта, без вложенных списков и следующих абзацев. */
const labelOf = (line: Element): string => {
  const end = line.children.findIndex(
    (child) => isElement(child) && blockTags.has(child.tagName)
  );
  return line.children
    .slice(0, end === -1 ? undefined : end)
    .map(textOf)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
};

const annotate = (item: Element, source: string) => {
  // В «рыхлом» списке (с пустыми строками) чекбокс лежит внутри абзаца.
  const paragraph = item.children.filter(isElement)[0];
  const line = paragraph?.tagName === "p" ? paragraph : item;
  const box = line.children.filter(isElement)[0];
  const itemOffset = item.position?.start.offset;
  if (box?.tagName !== "input" || itemOffset === undefined) return;

  box.properties.ariaLabel = labelOf(line) || "Пункт задачи";
  box.properties.dataTaskOffset = findTaskOffset(source, itemOffset);
};

/**
 * У чекбокса, который рисует remark-gfm, позиции в исходнике нет — она есть у пункта
 * списка. Плагин находит отметку от начала пункта и передаёт смещение чекбоксу.
 */
export const rehypeTaskOffsets =
  () =>
  (tree: Parent, file: { value: unknown }): void => {
    const source = String(file.value);
    const visit = (parent: Parent) => {
      for (const node of parent.children) {
        if (!isElement(node)) continue;
        if (node.tagName === "li") annotate(node, source);
        visit(node);
      }
    };
    visit(tree);
  };
