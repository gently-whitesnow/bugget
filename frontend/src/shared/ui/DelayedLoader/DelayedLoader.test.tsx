// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { DelayedLoader } from "./DelayedLoader";

afterEach(cleanup);

describe("DelayedLoader", () => {
  it("называет загрузку скринридеру в статусной области", () => {
    render(<DelayedLoader label="Загрузка репорта" />);

    expect(screen.getByRole("status").textContent).toBe("Загрузка репорта");
  });
});
