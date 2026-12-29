const isTaskAt = (text: string, offset: number): boolean => {
  const mark = /\[[ \txX]\](?=\s)/y;
  mark.lastIndex = offset;
  return mark.test(text);
};

/** Смещение отметки в пункте списка, который начинается в `itemOffset`. */
export const findTaskOffset = (
  text: string,
  itemOffset: number
): number | null => {
  // Между маркером и отметкой бывают перенос строки и `>` цитаты.
  const lead = /(?:[-*+]|\d{1,9}[.)])[\s>]+/y;
  lead.lastIndex = itemOffset;
  if (!lead.test(text)) return null;
  return isTaskAt(text, lead.lastIndex) ? lead.lastIndex : null;
};

/** Переключает пункт задачи; `offset` — смещение символа `[`. Меняется один символ. */
export const toggleTaskAt = (text: string, offset: number): string | null => {
  if (!isTaskAt(text, offset)) return null;
  const isChecked = text[offset + 1].toLowerCase() === "x";
  return `${text.slice(0, offset + 1)}${isChecked ? " " : "x"}${text.slice(offset + 2)}`;
};

export const differOnlyInTasks = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (i === 0 || !isTaskAt(a, i - 1) || !isTaskAt(b, i - 1)) return false;
  }
  return true;
};

export const normalizeLineBreaks = (text: string) =>
  text.replace(/\r\n?/g, "\n");

/** Переводит смещение в тексте с `\n` в смещение в исходнике, где бывает CRLF. */
export const toSourceOffset = (source: string, offset: number): number => {
  let shift = 0;
  for (const { index } of source.matchAll(/\r\n/g)) {
    if (index - shift >= offset) break;
    shift += 1;
  }
  return offset + shift;
};
