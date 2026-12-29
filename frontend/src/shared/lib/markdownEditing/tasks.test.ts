import { describe, expect, it } from "vitest";
import {
  differOnlyInTasks,
  findTaskOffset,
  toggleTaskAt,
  toSourceOffset,
} from "./tasks";

describe("toggleTaskAt", () => {
  it("меняет ровно один символ", () => {
    expect(toggleTaskAt("- [ ] a  \r\n\r\n- [x] b\t", 2)).toBe(
      "- [x] a  \r\n\r\n- [x] b\t"
    );
    expect(toggleTaskAt("- [X] a", 2)).toBe("- [ ] a");
  });

  it("не трогает текст, где отметки на этом месте нет", () => {
    for (const text of ["", "новый текст", "- [ссылка](x)"]) {
      expect(toggleTaskAt(text, 2)).toBeNull();
    }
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
