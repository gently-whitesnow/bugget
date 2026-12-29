// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EditorView } from "@codemirror/view";
import MarkdownEditor from "./MarkdownEditor";

const setup = (value: string) => {
  const onToggleTask = vi.fn<(text: string) => void>();
  const onBlur = vi.fn();
  const onFocus = vi.fn();
  const element = (next: string, canToggle = true) => (
    <MarkdownEditor
      value={next}
      onToggleTask={canToggle ? onToggleTask : undefined}
      onBlur={onBlur}
      onFocus={onFocus}
    />
  );
  const { container, rerender } = render(element(value));
  const content = container.querySelector<HTMLElement>(".cm-content")!;
  return {
    onToggleTask,
    onBlur,
    onFocus,
    content,
    setValue: (next: string, canToggle?: boolean) =>
      rerender(element(next, canToggle)),
    type: () =>
      fireEvent.keyDown(content, { key: "b", code: "KeyB", ctrlKey: true }),
  };
};

const boxes = () => screen.queryAllByRole<HTMLInputElement>("checkbox");
const click = (box: HTMLInputElement) => {
  fireEvent.mouseDown(box);
  fireEvent.click(box);
};

describe("MarkdownEditor: переключение задач", () => {
  afterEach(() => {
    cleanup();
  });

  it("отдаёт переключение владельцу и не открывает правку", () => {
    const source = "x\r\n- [ ] a\r\n- [ ] b";
    const { onToggleTask, onFocus, onBlur } = setup(source);

    click(boxes()[1]);

    expect(onToggleTask).toHaveBeenCalledTimes(1);
    expect(onToggleTask).toHaveBeenCalledWith("x\r\n- [ ] a\r\n- [x] b");
    expect(onFocus).not.toHaveBeenCalled();
    expect(onBlur).not.toHaveBeenCalled();
    // Пока владелец не принял отметку, галочки нет.
    expect(boxes()[1].checked).toBe(false);
  });

  it("сохраняет фокус на чекбоксе, когда приходит новый текст", () => {
    const { setValue } = setup("- [ ] a\n- [ ] b");
    const box = boxes()[1];
    click(box);

    setValue("- [ ] a\n- [x] b");

    expect(boxes()[1]).toBe(box);
    expect(box.checked).toBe(true);
    expect(document.activeElement).toBe(box);
  });

  it("во время правки меняет черновик, а не сохранённый текст", () => {
    const { content, onToggleTask, onBlur } = setup("- [ ] a");
    content.focus();

    click(boxes()[0]);

    expect(document.activeElement).toBe(content);
    expect(onToggleTask).not.toHaveBeenCalled();
    fireEvent.blur(content);
    expect(onBlur).toHaveBeenLastCalledWith("- [x] a");
  });

  it("несохранённый черновик записывает вместе с отметкой", () => {
    const { type, onToggleTask, onBlur } = setup("текст\n- [ ] a");
    type();

    click(boxes()[0]);

    expect(onToggleTask).not.toHaveBeenCalled();
    expect(onBlur).toHaveBeenLastCalledWith(expect.stringContaining("**"));
    expect(onBlur).toHaveBeenLastCalledWith(expect.stringContaining("[x]"));
  });

  it("откат отметки не стирает черновик", () => {
    const { type, setValue, content } = setup("текст\n- [ ] a");
    setValue("текст\n- [x] a");
    type();
    const draft = content.textContent;

    setValue("текст\n- [ ] a");

    expect(content.textContent).toBe(draft);
    expect(boxes()[0].checked).toBe(true);
  });

  it.each([
    ["в конце", "- [ ] a", "- [x] a", "", "\n", "- [x] a\n"],
    ["в начале", "- [ ] a", "- [x] a", "\n\n", "", "\n\n- [x] a"],
    ["с CRLF", "x\r\n- [ ] a", "x\r\n- [x] a", "\n", " ", "\nx\n- [x] a "],
  ])(
    "лишние пробелы %s не мешают чужой отметке",
    (_, saved, next, before, after, expected) => {
      const { content, setValue } = setup(saved);
      const view = EditorView.findFromDOM(content)!;
      view.dispatch({
        changes: [
          { from: 0, insert: before },
          { from: view.state.doc.length, insert: after },
        ],
      });
      const box = boxes()[0];

      setValue(next);

      expect(view.state.doc.toString()).toBe(expected);
      expect(boxes()[0]).toBe(box);
    }
  );

  it("включает чекбоксы, когда запись становится доступной", () => {
    const { setValue } = setup("- [ ] **важный** пункт");
    expect(boxes()[0].getAttribute("aria-label")).toBe("важный пункт");

    setValue("- [ ] **важный** пункт", false);
    expect(boxes()[0].disabled).toBe(true);

    setValue("- [ ] **важный** пункт", true);
    expect(boxes()[0].disabled).toBe(false);
  });

  it("без владельца отметка в правке меняет черновик", async () => {
    const { setValue, content, onToggleTask, onBlur } = setup("x\n- [ ] a");
    setValue("x\n- [ ] a", false);
    content.focus();
    // О фокусе CodeMirror узнаёт с задержкой.
    await vi.waitFor(() => expect(boxes()[0].disabled).toBe(false));

    click(boxes()[0]);
    expect(boxes()[0].checked).toBe(true);
    expect(onToggleTask).not.toHaveBeenCalled();

    content.blur();
    expect(onBlur).toHaveBeenLastCalledWith("x\n- [x] a");
  });
});
