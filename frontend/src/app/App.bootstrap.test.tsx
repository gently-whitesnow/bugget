// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { fetchBootstrapFx, joinWorkspaceFx } from "@/shared/model";
import App from "./App";

// jsdom не знает matchMedia, а плашка соединения спрашивает о prefers-reduced-motion.
vi.stubGlobal("matchMedia", () => ({ matches: false }));

afterEach(cleanup);

describe("старт приложения", () => {
  it("до ответа bootstrap не вступает в workspace и показывает только загрузку", async () => {
    const joinWorkspace = vi.fn(async (id: string | number) => id);
    joinWorkspaceFx.use(joinWorkspace);
    fetchBootstrapFx.use(() => new Promise(() => {}));

    const { container } = render(<App />);
    await Promise.resolve();

    expect(joinWorkspace).not.toHaveBeenCalled();
    expect(container.querySelector(".loading-spinner")).not.toBeNull();
  });
});
