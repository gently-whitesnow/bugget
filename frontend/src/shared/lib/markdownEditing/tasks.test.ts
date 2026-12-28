import { describe, expect, it } from "vitest";
import {
  applyTaskToggles,
  createTaskToggle,
  differOnlyInTasks,
  findTaskOffset,
  toSourceOffset,
} from "./tasks";

const toggle = (text: string, offset: number) => {
  const created = createTaskToggle(text, offset);
  return created ? applyTaskToggles(text, [created]) : null;
};

describe("applyTaskToggles", () => {
  it("меняет ровно один символ", () => {
    expect(toggle("- [ ] a  \r\n\r\n- [x] b\t", 2)).toBe(
      "- [x] a  \r\n\r\n- [x] b\t"
    );
    expect(toggle("- [X] a", 2)).toBe("- [ ] a");
  });

  it("не теряет переключения разных пунктов", () => {
    const text = "- [ ] a\n- [ ] b";
    const toggles = [createTaskToggle(text, 2)!, createTaskToggle(text, 10)!];

    expect(applyTaskToggles(text, toggles)).toBe("- [x] a\n- [x] b");
  });

  it("не трогает текст, где пункта на прежнем месте уже нет", () => {
    const created = createTaskToggle("- [ ] a", 2)!;

    for (const changed of ["", "новый текст", "- [ ] b", "1. [ ] a"]) {
      expect(applyTaskToggles(changed, [created])).toBe(changed);
    }
  });

  it("не снимает отметку, которую уже поставил другой", () => {
    const created = createTaskToggle("- [ ] a", 2)!;

    expect(applyTaskToggles("- [x] a", [created])).toBe("- [x] a");
  });
});

describe("findTaskOffset", () => {
  it.each([
    ["- [ ] a", 2],
    ["* [x] a", 2],
    ["+ [X] a", 2],
    ["12. [ ] a", 4],
    ["1) [ ] a", 3],
    ["-\n  [ ] a", 4],
    ["- [ссылка](x) [ ] a", null],
    ["- `[ ] a`", null],
    ["- [x]: b", null],
  ])("%j", (text, offset) => {
    expect(findTaskOffset(text, 0)).toBe(offset);
  });
});

describe("differOnlyInTasks", () => {
  it("отличает отметки от правки текста", () => {
    expect(differOnlyInTasks("- [ ] a", "- [x] a")).toBe(true);
    expect(differOnlyInTasks("- [ ] a", "- [ ] b")).toBe(false);
    expect(differOnlyInTasks("- [ ] a", "- [ ] aa")).toBe(false);
  });
});

describe("toSourceOffset", () => {
  it("учитывает CRLF перед смещением", () => {
    const source = "a\r\nb\r\nc";

    expect(source[toSourceOffset(source, 0)]).toBe("a");
    expect(source[toSourceOffset(source, 2)]).toBe("b");
    expect(source[toSourceOffset(source, 4)]).toBe("c");
  });
});
