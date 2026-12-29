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
import { createTaskToggle } from "@/shared/lib/markdownEditing";
import { notifyErrorRequested } from "@/shared/model";
import { resultTaskQueue, updateBugDataEvent, updateBugFx } from "./model-bug";
import {
  $bugStepsStore,
  patchBugStepEvent,
  patchBugStepFx,
  stepTaskQueue,
} from "./model-bug-step";
import {
  $commentsByBugId,
  commentTaskQueue,
  deleteCommentEvent,
  deleteCommentFx,
  updateCommentEvent,
  updateCommentFx,
} from "./model-comment";

const source = "- [ ] a\n- [ ] b\n- [ ] c";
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
  const bug = { id: 1, receive: source, expect: source, title: "t" };
  const server = createServer({ ...bug });
  const scope = fork({
    values: [[$bugsStore, { 1: bug }]],
    handlers: [
      [updateBugFx, ({ data }: { data: object }) => server.save({ ...data })],
    ],
  });
  return {
    ...server,
    scope,
    toggle: (offset: number, field: "receive" | "expect" = "receive") =>
      run(scope, resultTaskQueue.toggleTask, {
        target: { ...ids, field },
        toggle: createTaskToggle(source, offset)!,
      }),
    edit: (data: BugFormData) =>
      run(scope, updateBugDataEvent, { ...ids, data }),
  };
};

const setupStep = () => {
  const step = { id: 7, bugId: 1, text: source };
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
    toggle: (offset: number) =>
      run(scope, stepTaskQueue.toggleTask, {
        target: { ...ids, stepId: 7 },
        toggle: createTaskToggle(source, offset)!,
      }),
    edit: (text: string) =>
      run(scope, patchBugStepEvent, { ...ids, stepId: 7, text }),
  };
};

const setupComment = () => {
  const comment = { id: 5, bugId: 1, text: source };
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
    toggle: (offset: number) =>
      run(scope, commentTaskQueue.toggleTask, {
        target: { ...ids, commentId: 5 },
        toggle: createTaskToggle(source, offset)!,
      }),
    edit: (text: string) =>
      run(scope, updateCommentEvent, { ...ids, commentId: 5, text }),
  };
};

const edited = "- [x] a\n- [x] b\n- [ ] c\n\nдописали";

beforeEach(() => {
  vi.spyOn(console, "error").mockReturnValue();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("обычная правка ждёт сохранения отметки", () => {
  it.each([
    [
      "результат",
      () => {
        const api = setupBug();
        return {
          ...api,
          edit: (receive: string) => api.edit({ receive }),
          read: () => api.scope.getState($bugsStore)[1].receive,
          sent: (index: number) => api.calls[index].fields.receive,
        };
      },
    ],
    [
      "шаг",
      () => {
        const api = setupStep();
        return {
          ...api,
          read: () => api.scope.getState($bugStepsStore)[1][0].text,
          sent: (index: number) => api.calls[index].fields.text,
        };
      },
    ],
    [
      "комментарий",
      () => {
        const api = setupComment();
        return {
          ...api,
          read: () => api.scope.getState($commentsByBugId)[1][0].text,
          sent: (index: number) => api.calls[index].fields.text,
        };
      },
    ],
  ])("%s: последним уходит последний текст", async (_, setup) => {
    const { calls, toggle, edit, read, sent } = setup();

    await toggle(2);
    // Вторая отметка ждёт очереди и уже видна в тексте, который правят.
    await toggle(10);
    await edit("промежуточный текст");
    await edit(edited);
    expect(calls).toHaveLength(1);

    await calls[0].reply();
    expect(calls).toHaveLength(2);
    expect(sent(1)).toBe(edited);
    await calls[1].reply();
    expect(calls).toHaveLength(2);
    expect(read()).toBe(edited);
  });

  it("ответ на отметку не возвращает на экран старый текст", async () => {
    const { calls, scope, toggle, edit } = setupComment();
    const shown = () =>
      commentTaskQueue.applyPending(
        scope.getState($commentsByBugId)[1][0].text,
        { ...ids, commentId: 5 },
        scope.getState(commentTaskQueue.$pending)[5]
      );
    await toggle(2);
    await edit(edited);
    expect(shown()).toBe(edited);

    await calls[0].reply();
    expect(shown()).toBe(edited);

    await calls[1].fail();
    expect(shown()).toBe("- [x] a\n- [ ] b\n- [ ] c");
  });

  it("ошибка отметки не останавливает правку", async () => {
    const { calls, toggle, edit } = setupComment();
    await toggle(2);
    await edit(edited);

    await calls[0].fail();

    expect(calls[1].fields.text).toBe(edited);
  });

  it("ошибка правки видна, а следующая отметка сохраняется", async () => {
    const notified = vi.fn();
    const unwatch = notifyErrorRequested.watch(notified);
    const { calls, toggle, edit } = setupStep();
    await toggle(2);
    await edit(`${source}\nдописали`);
    await calls[0].reply();
    await toggle(18);

    await calls[1].fail();

    expect(notified).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Не удалось обновить шаг" })
    );
    expect(calls[2].fields.text).toBe("- [x] a\n- [ ] b\n- [x] c");
    unwatch();
  });

  it("правки разных полей бага уходят отдельно и не теряются", async () => {
    const { calls, record, toggle, edit } = setupBug();
    await toggle(2);
    await toggle(10, "expect");
    await edit({ title: "новый" });
    await edit({ receive: "старый факт" });
    await edit({ title: "новее" });
    await edit({ receive: "факт" });

    for (let index = 0; index < calls.length; index++) {
      await calls[index].reply();
    }

    expect(calls.map(({ fields }) => fields)).toEqual([
      { receive: "- [x] a\n- [ ] b\n- [ ] c" },
      { expect: "- [ ] a\n- [x] b\n- [ ] c" },
      { title: "новее" },
      { receive: "факт" },
    ]);
    expect(record).toMatchObject({
      title: "новее",
      receive: "факт",
      expect: "- [ ] a\n- [x] b\n- [ ] c",
    });
  });
});

describe("уход со страницы", () => {
  it("досылает ожидающие отметки, когда багов в сторе уже нет", async () => {
    const { calls, record, scope, toggle } = setupBug();
    await toggle(2);
    await toggle(10);
    await toggle(18, "expect");
    await run(scope, clearBugsEvent, undefined);

    for (let index = 0; index < calls.length; index++) {
      await calls[index].reply();
    }

    expect(record).toMatchObject({
      receive: "- [x] a\n- [x] b\n- [ ] c",
      expect: "- [ ] a\n- [ ] b\n- [x] c",
    });
  });

  it("после ошибки берёт сохранённый текст, а не отправленный", async () => {
    const { calls, scope, toggle } = setupBug();
    await toggle(2);
    await toggle(10);
    await run(scope, clearBugsEvent, undefined);

    await calls[0].fail();

    expect(calls[1].fields.receive).toBe("- [ ] a\n- [x] b\n- [ ] c");
  });

  it("досылает ожидающую правку", async () => {
    const { calls, scope, toggle, edit } = setupBug();
    await toggle(2);
    await edit({ receive: edited });
    await run(scope, clearBugsEvent, undefined);

    await calls[0].reply();

    expect(calls[1].fields).toEqual({ receive: edited });
  });
});

describe("удаление комментария", () => {
  it("удалённый комментарий не досылается", async () => {
    const { calls, deletion, remove, toggle } = setupComment();
    await toggle(2);
    await toggle(10);
    await remove();
    await deletion.calls[0].reply();

    await calls[0].reply();

    expect(calls).toHaveLength(1);
  });

  it.each(["до", "после"])(
    "неудачное удаление не теряет ожидающую правку: сохранение ответило %s него",
    async (order) => {
      const { calls, deletion, remove, toggle, edit } = setupComment();
      await toggle(2);
      await edit(edited);
      await remove();

      if (order === "до") await calls[0].reply();
      await deletion.calls[0].fail();
      if (order === "после") await calls[0].reply();

      expect(calls.map(({ fields }) => fields.text)).toEqual([
        "- [x] a\n- [ ] b\n- [ ] c",
        edited,
      ]);
    }
  );

  it("неудачное удаление не теряет ожидающую отметку", async () => {
    const { calls, deletion, remove, toggle } = setupComment();
    await toggle(2);
    await toggle(10);
    await remove();
    await deletion.calls[0].fail();

    await calls[0].reply();

    expect(calls[1].fields.text).toBe("- [x] a\n- [x] b\n- [ ] c");
  });
});

describe("пункт не найден: текст изменился, пока отметка ждала", () => {
  const missed = expect.objectContaining({
    title: "Не удалось сохранить отметку",
  });
  let unwatch = () => {};
  const notified = vi.fn();
  beforeEach(() => {
    notified.mockClear();
    unwatch = notifyErrorRequested.watch(notified);
  });
  afterEach(() => unwatch());

  it("одно уведомление на пачку, текст не тронут", async () => {
    const { calls, toggle } = setupComment();
    await toggle(2);
    await toggle(10);
    await toggle(18);
    // Ответ на первое сохранение приносит текст, сдвинутый другим участником.
    calls[0].fields.text = `новая строка\n${source}`;

    await calls[0].reply();

    expect(calls).toHaveLength(1);
    expect(notified).toHaveBeenCalledTimes(1);
    expect(notified).toHaveBeenCalledWith(missed);
  });

  it("найденные пункты пачки сохраняются, о пропавших — уведомление", async () => {
    const { calls, toggle } = setupComment();
    await toggle(2);
    await toggle(10);
    await toggle(18);
    calls[0].fields.text = "- [x] a\n- [ ] b\n- вставили\n- [ ] c";

    await calls[0].reply();

    expect(calls[1].fields.text).toBe("- [x] a\n- [x] b\n- вставили\n- [ ] c");
    expect(notified).toHaveBeenCalledTimes(1);
    expect(notified).toHaveBeenCalledWith(missed);
  });

  it("молчит, если пункт уже в нужном состоянии", async () => {
    const { calls, toggle } = setupComment();
    await toggle(2);
    await toggle(10);
    calls[0].fields.text = "- [x] a\n- [x] b\n- [ ] c";

    await calls[0].reply();

    expect(calls).toHaveLength(1);
    expect(notified).not.toHaveBeenCalled();
  });

  it("молчит, если отметку заменила правка самого пользователя", async () => {
    const { calls, toggle, edit } = setupComment();
    await toggle(2);
    await toggle(10);
    await edit("совсем другой текст");

    await calls[0].reply();
    await calls[1].reply();

    expect(calls).toHaveLength(2);
    expect(notified).not.toHaveBeenCalled();
  });
});
