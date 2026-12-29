// @vitest-environment jsdom
import { allSettled, fork, type EventCallable, type Scope } from "effector";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  $bugsStore,
  clearBugsEvent,
  type BugFormData,
  type BugStep,
  type Comment,
} from "@/entities/report";
import { notifyErrorRequested } from "@/shared/model";
import { bugSaveQueue, updateBugDataEvent, updateBugFx } from "./model-bug";
import {
  $bugStepsStore,
  patchBugStepEvent,
  patchBugStepFx,
  stepSaveQueue,
} from "./model-bug-step";
import {
  $commentsByBugId,
  commentSaveQueue,
  deleteCommentEvent,
  deleteCommentFx,
  updateCommentEvent,
  updateCommentFx,
} from "./model-comment";

const ids = { reportId: "r", bugId: 1 };
const flush = () => new Promise((resolve) => setTimeout(resolve));

/** Сервер, который отвечает по команде и помнит, что записано. */
const createServer = (record: Record<string, unknown>) => {
  const calls: {
    fields: Record<string, unknown>;
    reply: () => Promise<unknown>;
    fail: () => Promise<unknown>;
  }[] = [];
  const save = (fields: Record<string, unknown>) =>
    new Promise((resolve, reject) => {
      calls.push({
        fields,
        reply: () => {
          Object.assign(record, fields);
          resolve({ ...record });
          return flush();
        },
        fail: () => {
          reject(new Error("fail"));
          return flush();
        },
      });
    });
  return { calls, record, save };
};

const run = <T>(scope: Scope, unit: EventCallable<T>, params: T) => {
  void allSettled(unit as EventCallable<unknown>, { scope, params });
  return flush();
};

const setupBug = () => {
  const bug = { id: 1, receive: "факт", expect: "план", title: "t" };
  const server = createServer({ ...bug });
  const scope = fork({
    values: [[$bugsStore, { 1: bug }]],
    handlers: [
      [updateBugFx, ({ data }: { data: object }) => server.save({ ...data })],
    ],
  });
  const edit = (data: BugFormData) =>
    run(scope, updateBugDataEvent, { ...ids, data });
  return {
    ...server,
    scope,
    edit,
    write: (receive: string) => edit({ receive }),
    sent: () => server.calls.map(({ fields }) => fields.receive),
    shown: () =>
      bugSaveQueue.readText(
        scope.getState(bugSaveQueue.$queue)[1],
        "receive",
        scope.getState($bugsStore)[1].receive ?? ""
      ),
  };
};

const setupStep = () => {
  const step = { id: 7, bugId: 1, text: "шаг" };
  const server = createServer({ ...step });
  const scope = fork({
    values: [[$bugStepsStore, { 1: [step as BugStep] }]],
    handlers: [
      [
        patchBugStepFx,
        ({ payload }: { payload: object }) => server.save({ ...payload }),
      ],
    ],
  });
  return {
    ...server,
    scope,
    write: (text: string) =>
      run(scope, patchBugStepEvent, { ...ids, stepId: 7, text }),
    sent: () => server.calls.map(({ fields }) => fields.text),
    shown: () =>
      stepSaveQueue.readText(
        scope.getState(stepSaveQueue.$queue)[7],
        "text",
        scope.getState($bugStepsStore)[1][0].text
      ),
  };
};

const setupComment = () => {
  const comment = { id: 5, bugId: 1, text: "комментарий" };
  const server = createServer({ ...comment });
  const deletion = createServer({});
  const scope = fork({
    values: [[$commentsByBugId, { 1: [comment as Comment] }]],
    handlers: [
      [updateCommentFx, ({ text }: { text: string }) => server.save({ text })],
      [deleteCommentFx, () => deletion.save({})],
    ],
  });
  return {
    ...server,
    scope,
    deletion,
    remove: () => run(scope, deleteCommentEvent, { ...ids, commentId: 5 }),
    write: (text: string) =>
      run(scope, updateCommentEvent, { ...ids, commentId: 5, text }),
    sent: () => server.calls.map(({ fields }) => fields.text),
    shown: () =>
      commentSaveQueue.readText(
        scope.getState(commentSaveQueue.$queue)[5],
        "text",
        scope.getState($commentsByBugId)[1][0].text
      ),
  };
};

beforeEach(() => {
  vi.spyOn(console, "error").mockReturnValue();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("очередь сохранений", () => {
  it.each([
    ["результат", setupBug],
    ["шаг", setupStep],
    ["комментарий", setupComment],
  ])(
    "%s: запросы идут по одному, последним уходит последний текст",
    async (_, setup) => {
      const { calls, write, sent, shown } = setup();

      await write("1");
      await write("2");
      await write("3");
      expect(sent()).toEqual(["1"]);
      expect(shown()).toBe("3");

      await calls[0].reply();
      expect(sent()).toEqual(["1", "3"]);
      // Ответ на первый запрос не возвращает на экран старый текст.
      expect(shown()).toBe("3");

      await calls[1].reply();
      expect(sent()).toEqual(["1", "3"]);
      expect(shown()).toBe("3");
    }
  );

  it("ошибка откатывает текст и сообщается", async () => {
    const notified = vi.fn();
    const unwatch = notifyErrorRequested.watch(notified);
    const { calls, write, shown } = setupStep();
    await write("новый");

    await calls[0].fail();

    expect(shown()).toBe("шаг");
    expect(notified).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Не удалось обновить шаг" })
    );
    unwatch();
  });

  it("ошибка не останавливает следующее сохранение", async () => {
    const { calls, write, sent } = setupComment();
    await write("1");
    await write("2");

    await calls[0].fail();

    expect(sent()).toEqual(["1", "2"]);
  });

  it("правки разных полей бага уходят отдельно и не теряются", async () => {
    const { calls, record, edit } = setupBug();
    await edit({ receive: "1" });
    await edit({ expect: "план 2" });
    await edit({ title: "новый" });
    await edit({ receive: "2" });
    await edit({ title: "новее" });

    for (let index = 0; index < calls.length; index++) {
      await calls[index].reply();
    }

    expect(calls.map(({ fields }) => fields)).toEqual([
      { receive: "1" },
      { expect: "план 2" },
      { receive: "2" },
      { title: "новее" },
    ]);
    expect(record).toMatchObject({
      receive: "2",
      expect: "план 2",
      title: "новее",
    });
  });

  it("досылает ожидающее после ухода со страницы", async () => {
    const { calls, scope, write, sent } = setupBug();
    await write("1");
    await write("2");
    await run(scope, clearBugsEvent, undefined);

    await calls[0].reply();

    expect(sent()).toEqual(["1", "2"]);
  });
});

describe("удаление комментария", () => {
  it("по удалённому комментарию ожидающее не досылается", async () => {
    const { calls, deletion, remove, write, sent } = setupComment();
    await write("1");
    await write("2");
    await remove();
    await deletion.calls[0].reply();

    await calls[0].reply();

    expect(sent()).toEqual(["1"]);
  });

  it("неудачное удаление не теряет ожидающее", async () => {
    const { calls, deletion, remove, write, sent } = setupComment();
    await write("1");
    await write("2");
    await remove();
    await deletion.calls[0].fail();

    await calls[0].reply();

    expect(sent()).toEqual(["1", "2"]);
  });
});
