// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { allSettled, fork } from "effector";
import { Provider, useStoreMap } from "effector-react";
import { EditorView } from "@codemirror/view";
import {
  $bugsStore,
  $reportIdStore,
  patchBugSocketEvent,
  type BugClientEntity,
} from "@/entities/report";
import { updateBugFx } from "@/pages/Report/model-bug";
import { BugStatuses } from "@/shared/config";
import Bug from "./Bug";

vi.mock("./components/BugHeader/BugHeader", () => ({ default: () => null }));
vi.mock("./components/Comments/Comments", () => ({ default: () => null }));
vi.mock("./components/BugSteps/BugSteps", () => ({ default: () => null }));

const saved = {
  id: 1,
  clientId: 1,
  title: "t",
  receive: "- [ ] a",
  expect: "",
  status: BugStatuses.OPEN,
} as BugClientEntity;

const flush = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

const setup = async () => {
  const requests: {
    data: object;
    reply: () => void;
    fail: () => void;
  }[] = [];
  const scope = fork({
    values: [
      [$reportIdStore, "r"],
      [$bugsStore, { 1: saved }],
    ],
    handlers: [
      [
        updateBugFx,
        ({ data }: { data: object }) =>
          new Promise((resolve, reject) => {
            requests.push({
              data,
              reply: () => resolve({ ...saved, ...data }),
              fail: () => reject(new Error("fail")),
            });
          }),
      ],
    ],
  });
  const Owner = () => {
    const bug = useStoreMap($bugsStore, (bugs) => bugs[1]);
    return <Bug bug={bug} totalBugsCount={1} />;
  };
  const { container } = render(
    <Provider value={scope}>
      <Owner />
    </Provider>
  );
  await vi.waitFor(() =>
    expect(container.querySelector(".cm-content")).not.toBeNull()
  );
  const content = container.querySelector<HTMLElement>(".cm-content")!;
  const view = EditorView.findFromDOM(content)!;
  return {
    requests,
    scope,
    text: () => view.state.doc.toString(),
    toggle: async () => {
      const box = container.querySelector("input[type=checkbox]")!;
      fireEvent.mouseDown(box);
      fireEvent.click(box);
      await flush();
    },
    append: (insert: string) => {
      act(() => content.focus());
      act(() =>
        view.dispatch({ changes: { from: view.state.doc.length, insert } })
      );
    },
    blur: async () => {
      act(() => content.blur());
      await flush();
    },
    press: async (key: string, ctrlKey = false) => {
      fireEvent.keyDown(content, { key, code: key, ctrlKey });
      await flush();
    },
  };
};

describe("Bug: отметки в результате", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockReturnValue();
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("чужая отметка видна после лишнего переноса в конце", async () => {
    const { requests, scope, text, append, blur } = await setup();
    append("\n");
    await blur();

    requests[0].reply();
    await flush();

    await act(() =>
      allSettled(patchBugSocketEvent, {
        scope,
        params: { bugId: 1, patch: { receive: "- [x] a" } },
      })
    );

    expect(text()).toBe("- [x] a\n");
  });

  it("Esc не снимает отправленную отметку, когда за ней ждёт правка", async () => {
    const { requests, text, toggle, append, press } = await setup();
    await toggle();
    expect(requests[0].data).toEqual({ receive: "- [x] a" });
    append(" b");
    await press("Enter", true);

    await press("Escape");

    expect(text()).toBe("- [x] a");
  });

  it("ошибка сохранения не стирает набранный текст", async () => {
    const { requests, text, toggle, append, press } = await setup();
    await toggle();
    append(" b");
    await press("Enter", true);

    requests[0].fail();
    await flush();
    requests[1].fail();
    await flush();

    expect(text()).toBe("- [x] a b");
  });
});
