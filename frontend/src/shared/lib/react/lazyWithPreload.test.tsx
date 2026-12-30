// @vitest-environment jsdom
import { Suspense } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { lazyWithPreload } from "./lazyWithPreload";

const Text = ({ text }: { text: string }) => <b>{text}</b>;
const load = async () => ({ default: Text });

afterEach(cleanup);

describe("lazyWithPreload", () => {
  it("после подгрузки рисует компонент сразу, без заглушки", async () => {
    const LazyText = lazyWithPreload(load);
    await LazyText.preload();

    render(
      <Suspense fallback="заглушка">
        <LazyText text="готово" />
      </Suspense>
    );

    expect(screen.getByText("готово")).toBeDefined();
    expect(screen.queryByText("заглушка")).toBeNull();
  });

  it("без подгрузки ведёт себя как обычный lazy", async () => {
    const LazyText = lazyWithPreload(load);

    render(
      <Suspense fallback="заглушка">
        <LazyText text="готово" />
      </Suspense>
    );

    expect(screen.getByText("заглушка")).toBeDefined();
    expect(await screen.findByText("готово")).toBeDefined();
  });
});
