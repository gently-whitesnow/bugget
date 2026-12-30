// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import type { BugStep } from "@/entities/report";
import {
  $bugStepsStore,
  patchBugStepSocketEvent,
  setBugStepsEvent,
} from "./model-bug-step";

const time = "2026-07-30T10:00:00Z";
const step = {
  id: 5,
  bugId: 7,
  text: "Открыть страницу",
  stepNumber: 1,
  creatorUserId: "u-1",
  createdAt: time,
  updatedAt: time,
};

describe("правка шага другим пользователем", () => {
  it("меняет текст и не теряет вложения: событие приходит без них", () => {
    const attachments = [
      { id: 3, fileName: "a.png" },
    ] as BugStep["attachments"];
    setBugStepsEvent([{ bugId: 7, steps: [{ ...step, attachments }] }]);

    patchBugStepSocketEvent({
      bugId: 7,
      step: { ...step, text: "Открыть заново", attachments: null },
    });

    const [patched] = $bugStepsStore.getState()[7];
    expect(patched.text).toBe("Открыть заново");
    expect(patched.attachments).toEqual(attachments);
  });
});
