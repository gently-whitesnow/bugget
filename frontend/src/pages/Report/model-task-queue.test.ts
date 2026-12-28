// @vitest-environment jsdom
import { allSettled, fork, type Scope } from "effector";
import { describe, expect, it, vi } from "vitest";
import { $bugsStore, type BugStep, type Comment } from "@/entities/report";
import {
  applyTaskToggles,
  createTaskToggle,
} from "@/shared/lib/markdownEditing";
import { notifyErrorRequested } from "@/shared/model";
import { resultTaskQueue, updateBugFx } from "./model-bug";
import {
  $bugStepsStore,
  patchBugStepFx,
  stepTaskQueue,
} from "./model-bug-step";
import {
  $commentsByBugId,
  commentTaskQueue,
  updateCommentFx,
} from "./model-comment";

const comment = {
  reportId: "r",
  bugId: 1,
  commentId: 5,
};
const source = "- [ ] a\n- [ ] b\n- [ ] c";
const offsets = [2, 10, 18];

const deferred = () => {
  const calls: {
    params: { text: string };
    reply: () => void;
    fail: () => void;
  }[] = [];
  const handler = vi.fn(
    (params: { text: string }) =>
      new Promise((resolve, reject) => {
        calls.push({
          params,
          reply: () => resolve({ id: 5, bugId: 1, text: params.text }),
          fail: () => reject(new Error("fail")),
        });
      })
  );
  return { calls, handler };
};

const flush = () => new Promise((resolve) => setTimeout(resolve));

const setup = (text = source) => {
  const api = deferred();
  const scope = fork({
    values: [[$commentsByBugId, { 1: [{ id: 5, bugId: 1, text } as Comment] }]],
    handlers: [[updateCommentFx, api.handler]],
  });
  const click = (offset: number, seen = shown(scope)) => {
    void allSettled(commentTaskQueue.toggleTask, {
      scope,
      params: { target: comment, toggle: createTaskToggle(seen, offset)! },
    });
  };
  return { ...api, scope, click };
};

const stored = (scope: Scope) => scope.getState($commentsByBugId)[1][0].text;
const shown = (scope: Scope) =>
  applyTaskToggles(
    stored(scope),
    (scope.getState(commentTaskQueue.$toggles)[5] ?? []).map(
      ({ toggle }) => toggle
    )
  );

describe("переключение задач", () => {
  it("копит быстрые клики и не теряет ни одного", async () => {
    const { scope, click, calls } = setup();

    click(offsets[0]);
    await flush();
    click(offsets[1]);
    click(offsets[2]);
    await flush();

    expect(shown(scope)).toBe("- [x] a\n- [x] b\n- [x] c");
    expect(calls.map(({ params }) => params.text)).toEqual([
      "- [x] a\n- [ ] b\n- [ ] c",
    ]);

    calls[0].reply();
    await flush();
    expect(calls).toHaveLength(2);
    expect(calls[1].params.text).toBe("- [x] a\n- [x] b\n- [x] c");

    calls[1].reply();
    await flush();
    expect(stored(scope)).toBe("- [x] a\n- [x] b\n- [x] c");
    expect(scope.getState(commentTaskQueue.$toggles)[5]).toEqual([]);
  });

  it("при ошибке откатывает отметку, а следующую сохраняет", async () => {
    const consoleError = vi.spyOn(console, "error").mockReturnValue();
    const { scope, click, calls } = setup();
    click(offsets[0]);
    await flush();
    click(offsets[1]);

    calls[0].fail();
    await flush();

    expect(shown(scope)).toBe("- [ ] a\n- [x] b\n- [ ] c");
    expect(calls[1].params.text).toBe("- [ ] a\n- [x] b\n- [ ] c");
    consoleError.mockRestore();
  });

  it("ждёт обычную правку и ложится на её текст", async () => {
    const { scope, click, calls } = setup();
    const edited = `${source}\n\nдописали`;
    void allSettled(updateCommentFx, {
      scope,
      params: { reportId: "r", bugId: 1, commentId: 5, text: edited },
    });
    click(offsets[1]);
    await flush();
    expect(calls).toHaveLength(1);

    calls[0].reply();
    await flush();

    expect(calls[1].params.text).toBe("- [ ] a\n- [x] b\n- [ ] c\n\nдописали");
  });

  it("ничего не отправляет, если пункта в тексте уже нет", async () => {
    const { scope, click, calls } = setup("текст заменили");

    click(offsets[0], source);
    await flush();

    expect(calls).toHaveLength(0);
    expect(scope.getState(commentTaskQueue.$toggles)[5]).toEqual([]);
  });

  it("сохраняет оба результата бага по очереди, каждый своим полем", async () => {
    const updateBug = vi.fn(async ({ data }) => ({
      id: 1,
      receive: "- [ ] факт",
      expect: "- [ ] план",
      ...data,
    }));
    const scope = fork({
      values: [
        [
          $bugsStore,
          { 1: { id: 1, receive: "- [ ] факт", expect: "- [ ] план" } },
        ],
      ],
      handlers: [[updateBugFx, updateBug]],
    });
    const target = { reportId: "r", bugId: 1 };

    await Promise.all([
      allSettled(resultTaskQueue.toggleTask, {
        scope,
        params: {
          target: { ...target, field: "receive" as const },
          toggle: createTaskToggle("- [ ] факт", 2)!,
        },
      }),
      allSettled(resultTaskQueue.toggleTask, {
        scope,
        params: {
          target: { ...target, field: "expect" as const },
          toggle: createTaskToggle("- [ ] план", 2)!,
        },
      }),
    ]);

    expect(updateBug.mock.calls.map(([{ data }]) => data)).toEqual([
      { receive: "- [x] факт" },
      { expect: "- [x] план" },
    ]);
  });

  it("сообщает, что шаг не сохранился", async () => {
    const notified = vi.fn();
    const unwatch = notifyErrorRequested.watch(notified);
    const scope = fork({
      values: [
        [$bugStepsStore, { 1: [{ id: 7, text: "- [ ] a" } as BugStep] }],
      ],
      handlers: [[patchBugStepFx, () => Promise.reject(new Error("fail"))]],
    });

    await allSettled(stepTaskQueue.toggleTask, {
      scope,
      params: {
        target: { reportId: "r", bugId: 1, stepId: 7 },
        toggle: createTaskToggle("- [ ] a", 2)!,
      },
    });

    expect(notified).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Не удалось обновить шаг" })
    );
    expect(scope.getState(stepTaskQueue.$toggles)[7]).toEqual([]);
    unwatch();
  });
});
