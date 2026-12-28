// @vitest-environment jsdom
import { useCallback, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  applyTaskToggles,
  type TaskToggle,
} from "@/shared/lib/markdownEditing";
import MarkdownText from "./MarkdownText";

const setup = (initial: string) => {
  const current = { text: initial };
  const Owner = () => {
    const [text, setText] = useState(initial);
    current.text = text;
    const handleToggle = useCallback(
      (toggle: TaskToggle) =>
        setText((prev) => applyTaskToggles(prev, [toggle])),
      []
    );
    return <MarkdownText text={text} onToggleTask={handleToggle} />;
  };
  render(<Owner />);
  return current;
};

const boxes = () => screen.queryAllByRole<HTMLInputElement>("checkbox");

describe("MarkdownText: переключение задач", () => {
  afterEach(() => {
    cleanup();
  });

  it.each([
    ["маркеры * и +", "* [ ] a\n\n+ [ ] b", 1, "* [ ] a\n\n+ [x] b"],
    ["[X]", "- [X] a", 0, "- [ ] a"],
    ["нумерованный", "1. [ ] a\n2) [ ] b", 0, "1. [x] a\n2) [ ] b"],
    [
      "вложенный",
      "- [ ] a\n  - [ ] b\n    1. [ ] c\n- [ ] d",
      2,
      "- [ ] a\n  - [ ] b\n    1. [x] c\n- [ ] d",
    ],
    ["задача во вложенном без отметки", "- a\n  - [ ] b", 0, "- a\n  - [x] b"],
    ["список в списке одной строкой", "- - [ ] a", 0, "- - [x] a"],
    ["цитата", "> - [ ] a\n> - [ ] b", 1, "> - [ ] a\n> - [x] b"],
    ["цитата в пункте", "- [ ] a\n  > - [ ] b", 1, "- [ ] a\n  > - [x] b"],
    [
      "после блока кода",
      "```\n- [ ] код\n```\n\n    - [ ] код\n\n- [ ] a",
      0,
      "```\n- [ ] код\n```\n\n    - [ ] код\n\n- [x] a",
    ],
    ["код внутри пункта", "- `[ ]` a\n- [ ] b", 0, "- `[ ]` a\n- [x] b"],
    [
      "CRLF",
      "x\r\n\r\n- [ ] a\r\n- [ ] b\r\n",
      1,
      "x\r\n\r\n- [ ] a\r\n- [x] b\r\n",
    ],
    [
      "несколько абзацев в пункте",
      "- [ ] a\n\n  ещё [ ] абзац\n\n- [ ] b",
      1,
      "- [ ] a\n\n  ещё [ ] абзац\n\n- [x] b",
    ],
    ["эмодзи и табы", "😀\n\n-\t[ ]\ta", 0, "😀\n\n-\t[x]\ta"],
  ])("%s", (_, source, index, expected) => {
    const current = setup(source);

    expect(boxes()[index].disabled).toBe(false);
    fireEvent.click(boxes()[index]);

    expect(current.text).toBe(expected);
  });

  it("называет чекбокс текстом пункта, без вложенного списка", () => {
    setup("- [ ] **важный** пункт\n  - [ ] вложенный");

    expect(boxes().map((box) => box.getAttribute("aria-label"))).toEqual([
      "важный пункт",
      "вложенный",
    ]);
  });

  it("не пересоздаёт чекбокс, поэтому фокус остаётся на нём", () => {
    setup("- [ ] a\n- [ ] b");
    const box = boxes()[1];
    box.focus();

    fireEvent.click(box);

    expect(boxes()[1]).toBe(box);
    expect(document.activeElement).toBe(box);
    expect(box.checked).toBe(true);
  });

  it("без колбека чекбоксы неактивны", () => {
    render(<MarkdownText text="- [ ] a" />);

    expect(boxes()[0].disabled).toBe(true);
  });
});
