// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import {
  addParticipantSocketEvent,
  clearReport,
  fetchUsersFx,
} from "@/entities/report";
import Content from "./Content";

const renderContent = () =>
  render(
    <Content
      responsibleUserName=""
      responsibleUserId={null}
      participantsWithNames={[]}
      shouldShowResponsibleLinkButton={false}
      isCopied={false}
      onResponsibleUserChange={() => {}}
      onCopyResponsibleLink={() => {}}
      excludeReportId={null}
      isExcludedFromAnalytics={false}
      onIsExcludedChange={() => {}}
    />
  );

beforeEach(() => {
  clearReport();
});

afterEach(cleanup);

describe("участники в сайдбаре", () => {
  it("держит место участника, пока едет имя, а без имени показывает аватар", async () => {
    let fail = () => {};
    fetchUsersFx.use(
      () =>
        new Promise((_, reject) => {
          fail = () => reject(new Error("имена не загрузились"));
        })
    );
    const { container } = renderContent();
    await act(async () => addParticipantSocketEvent("u"));

    const avatar = () => screen.queryByLabelText(/Имя не загрузилось/);
    expect(container.querySelector(".skeleton")).not.toBeNull();
    expect(avatar()).toBeNull();

    await act(async () => fail());
    expect(avatar()).not.toBeNull();
  });

  it("без участников показывает подпись", () => {
    renderContent();

    expect(screen.queryByText("Нет участников")).not.toBeNull();
  });
});
