// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import {
  $participantsUserIdsStore,
  $reportIdStore,
  addParticipantSocketEvent,
  changeTitleEvent,
  createReportFx,
  fetchParticipantsFx,
  fetchUsersFx,
  getReportFx,
  preloadMarkdownFx,
  saveTitleEvent,
} from "@/entities/report";
import { BugStatuses } from "@/shared/config";
import { connectionRestored } from "@/shared/model";
import { createBugFx } from "./model-bug";
import { searchExternalFx } from "./model";
import "./relations";
import { $combinedBugsStore } from "./relations-create-bug";
import ReportPage from "./ui/Report";

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", Observer);
vi.stubGlobal("ResizeObserver", Observer);
vi.stubGlobal("matchMedia", () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
}));

const time = "2026-01-01T00:00:00Z";
const report = (id: string) =>
  ({
    id,
    title: `Репорт ${id}`,
    status: 0,
    responsibleUserId: "u",
    pastResponsibleUserId: "u",
    creatorUserId: "u",
    creatorType: 0,
    createdAt: time,
    updatedAt: time,
    participantsUserIds: ["u"],
    links: [],
    bugs: [],
  }) as never;

type Answer = { ok: () => void; fail: () => void };
let answers: Record<string, Answer> = {};
let answerParticipants: (ids: string[]) => void = () => {};

const createPages = (path: string) =>
  createMemoryRouter(
    [
      {
        path: "/reports",
        children: [
          { index: true, element: <ReportPage /> },
          { path: ":reportId", element: <ReportPage /> },
        ],
      },
      { path: "/search", element: <i>поиск</i> },
    ],
    { initialEntries: [path] }
  );

let pages: ReturnType<typeof createPages>;

const wait = (ms = 30) =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });

const open = async (path: string) => {
  pages = createPages(path);
  const view = render(<RouterProvider router={pages} />);
  await wait();
  return {
    title: () => view.container.querySelector("textarea")?.value ?? null,
  };
};

const moveTo = async (path: string) => {
  await act(async () => pages.navigate(path));
  await wait();
};

const createReport = async () => {
  await act(async () => {
    changeTitleEvent("Репорт N");
    saveTitleEvent();
  });
  await wait();
};

beforeEach(() => {
  answers = {};
  getReportFx.use(
    (id: string) =>
      new Promise((resolve, reject) => {
        answers[id] = {
          ok: () => resolve(report(id)),
          fail: () => reject(new Error("нет ответа")),
        };
      })
  );
  createReportFx.use(async () => report("N"));
  fetchUsersFx.use(async () => []);
  fetchParticipantsFx.use(
    () =>
      new Promise((resolve) => {
        answerParticipants = resolve;
      })
  );
  preloadMarkdownFx.use(async () => undefined);
  searchExternalFx.use(async () => ({ items: [], total: "0" }) as never);
});

afterEach(cleanup);

describe("созданный репорт", () => {
  it("не прячется под индикатор, пока едут чанки", async () => {
    preloadMarkdownFx.use(() => new Promise(() => {}));
    const page = await open("/reports");
    await createReport();

    expect(page.title()).toBe("Репорт N");
  });

  it("не запрашивается целиком: ответ затёр бы свежие правки", async () => {
    createBugFx.use(
      async ({ reportId, clientId }) =>
        ({
          id: 77,
          title: "Баг #1",
          receive: "текст",
          expect: "",
          status: BugStatuses.OPEN,
          creatorUserId: "u",
          creatorType: 0,
          createdAt: time,
          updatedAt: time,
          reportId,
          clientId,
        }) as never
    );
    const page = await open("/reports");
    await createReport();
    await act(async () => {
      changeTitleEvent("Исправлено");
      await createBugFx({ reportId: "N", data: {} as never, clientId: 5 });
      answerParticipants(["u"]);
    });

    expect(answers.N).toBeUndefined();
    expect(page.title()).toBe("Исправлено");
    expect($combinedBugsStore.getState().map((bug) => bug.id)).toContain(77);
  });

  it("получает участников, не теряя добавленных до ответа", async () => {
    await open("/reports");
    await createReport();
    await act(async () => {
      addParticipantSocketEvent("v");
      answerParticipants(["u"]);
    });

    expect($participantsUserIdsStore.getState()).toEqual(["u", "v"]);
  });

  it("после обрыва связи перезапрашивается целиком", async () => {
    await open("/reports");
    await createReport();
    await act(async () => connectionRestored());

    expect(answers.N).toBeDefined();
  });
});

describe("смена репорта до ответа", () => {
  it("ошибка прошлого не снимает индикатор с текущего", async () => {
    const page = await open("/reports/A");
    await moveTo("/search");
    await moveTo("/reports/B");
    await act(async () => answers.A.fail());
    await wait();

    expect(page.title()).toBeNull();
  });

  it.each([
    ["раньше", ["A", "B"]],
    ["позже", ["B", "A"]],
  ])("ответ прошлого пришёл %s: открыт текущий", async (_, order) => {
    const page = await open("/reports/A");
    await moveTo("/search");
    await moveTo("/reports/B");
    for (const id of order) await act(async () => answers[id].ok());
    await wait();

    expect(page.title()).toBe("Репорт B");
    expect($reportIdStore.getState()).toBe("B");
  });
});
