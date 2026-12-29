/**
 * Переключение пункта задачи в исходном тексте. `line` — остаток строки после отметки:
 * по нему видно, что под тем же смещением всё ещё тот самый пункт.
 */
export type TaskToggle = {
  /** Смещение символа `[`. */
  offset: number;
  checked: boolean;
  line: string;
};

const readTask = (text: string, offset: number) => {
  const mark = /\[([ \txX])\](?=\s)([^\r\n]*)/y;
  mark.lastIndex = offset;
  const match = mark.exec(text);
  if (!match) return null;
  return { checked: match[1].toLowerCase() === "x", line: match[2] };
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
  return readTask(text, lead.lastIndex) ? lead.lastIndex : null;
};

export const createTaskToggle = (
  text: string,
  offset: number
): TaskToggle | null => {
  const task = readTask(text, offset);
  return task && { offset, checked: !task.checked, line: task.line };
};

export const hasTask = (text: string, { offset, line }: TaskToggle): boolean =>
  readTask(text, offset)?.line === line;

/** Меняет по одному символу на пункт; пункт, которого на месте уже нет, пропускает. */
export const applyTaskToggles = (
  text: string,
  toggles: readonly TaskToggle[]
): string =>
  toggles.reduce((current, { offset, checked, line }) => {
    const task = readTask(current, offset);
    if (!task || task.line !== line || task.checked === checked) return current;
    return `${current.slice(0, offset + 1)}${checked ? "x" : " "}${current.slice(offset + 2)}`;
  }, text);

export const differOnlyInTasks = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (i === 0 || !readTask(a, i - 1) || !readTask(b, i - 1)) return false;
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
