import { createReport, fetchReport, patchReport } from "./api";
import type {
  CreateReportResponse,
  PatchBugResponse,
  PatchReportRequest,
  PatchReportResponse,
  ReportResponse,
} from "./api";
import { usersApi } from "@/shared/api";
import type { UserResponse } from "@/shared/api/contracts";

import { ReportStatuses, BugStatuses, CreatorTypes } from "@/shared/config";
import {
  createEffect,
  createEvent,
  createStore,
  sample,
  combine,
} from "effector";
import type {
  CreateBugSocketResponse,
  PatchBugSocketResponse,
  PatchReportSocketResponse,
} from "@/shared/model";
import { notificationMessages, notifyErrorRequested } from "@/shared/model";
import type { BugClientEntity } from "./model/types";
import { bugFromSocket, bugStatusPatchFromSocket } from "./lib/fromSocket";

/**
 * Эффекты
 */
export const getReportFx = createEffect<string, ReportResponse>(async (id) => {
  return await fetchReport(id);
});

/** Участники созданного репорта: в ответе на создание их нет. */
export const fetchParticipantsFx = createEffect<string, string[]>(
  async (id) => (await fetchReport(id)).participantsUserIds
);

export const createReportFx = createEffect<string, CreateReportResponse>(
  async (title) => {
    try {
      return await createReport({ title });
    } catch (error) {
      notifyErrorRequested({
        title: "Не удалось создать репорт",
        message: notificationMessages.errorRetry,
        options: {
          dedupeKey: "report-create-failed",
        },
      });
      throw error;
    }
  }
);

export const patchReportFx = createEffect<
  { id: string; patchRequest: PatchReportRequest },
  PatchReportResponse
>(async ({ id, patchRequest }) => {
  try {
    return await patchReport(id, patchRequest);
  } catch (error) {
    notifyErrorRequested({
      title: "Не удалось обновить репорт",
      message: notificationMessages.errorRetry,
      options: {
        dedupeKey: "report-patch-failed",
      },
    });
    throw error;
  }
});

export const fetchUsersFx = createEffect<string[], UserResponse[]>(
  async (userIds) => {
    if (userIds.length === 0) return [];
    return await usersApi.fetchUsers(userIds);
  }
);

/**
 * События
 */
export const changeTitleEvent = createEvent<string>();
export const saveTitleEvent = createEvent<void>();
export const changeStatusEvent = createEvent<ReportStatuses>();
export const changeResponsibleUserIdEvent = createEvent<string | null>();
export const patchReportSocketEvent = createEvent<PatchReportSocketResponse>();
export const addParticipantSocketEvent = createEvent<string>();
export const updateResponsibleUserIdEvent = createEvent<string>();
export const updateCreatorUserIdEvent = createEvent<string>();
export const updateReportPathIdEvent = createEvent<string | null>();
export const updateIsExcludedFromAnalyticsEvent = createEvent<boolean>();
export const clearReport = createEvent<void>();

export const setBugsEvent = createEvent<{
  reportId: string;
  bugs: BugClientEntity[];
}>();
export const createBugFxDoneDataEvent = createEvent<
  BugClientEntity & { reportId: string; clientId: number }
>();
export const createBugSocketEvent = createEvent<{
  reportId: string;
  bug: CreateBugSocketResponse;
}>();
// Payload — ответ PATCH бага из контракта, а не его рукописная копия.
export const updateBugFxDoneDataEvent = createEvent<PatchBugResponse>();
export const patchBugSocketEvent = createEvent<{
  bugId: number;
  patch: PatchBugSocketResponse;
}>();
export const clearBugsEvent = createEvent<void>();

/**
 * Сторы
 */
export const $reportPathStore = createStore<string | null>(null)
  .on(updateReportPathIdEvent, (_, reportPath) => reportPath)
  .reset(clearReport);

// Ответы принимаем только по открытому адресу: репорт могли сменить, пока шёл запрос.
export const reportLoadedEvent = sample({
  clock: getReportFx.done,
  source: $reportPathStore,
  filter: (path, { params }) => params === path,
  fn: (_, { result }) => result,
});

const reportFailedEvent = sample({
  clock: getReportFx.fail,
  source: $reportPathStore,
  filter: (path, { params }) => params === path,
});

const participantsLoadedEvent = sample({
  clock: fetchParticipantsFx.done,
  source: $reportPathStore,
  filter: (path, { params }) => params === path,
  fn: (_, { result }) => result,
});

// источник данных для других сторов
export const $initialReportStore = createStore<ReportResponse | null>(null)
  .on(reportLoadedEvent, (_, report) => report)
  .on(createReportFx.doneData, (state, report) => ({
    ...state,
    id: report.id,
    title: report.title,
    status: report.status,
    responsibleUserId: report.responsibleUserId,
    pastResponsibleUserId: report.pastResponsibleUserId,
    creatorUserId: report.creatorUserId,
    creatorType: report.creatorType,
    creatorTeamId: report.creatorTeamId,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
    // Свежесозданный репорт: аналитика его учитывает, содержимого ещё нет.
    isExcludedFromAnalytics: false,
    participantsUserIds: [],
    links: [],
    bugs: [],
  }))
  .reset(clearReport);

// Ответ на загрузку репорта пришёл, пусть и ошибкой: до него показывать нечего.
export const $isReportSettledStore = createStore<boolean>(false)
  .on([reportLoadedEvent, reportFailedEvent], () => true)
  .reset(clearReport);

// Репорт создан на этой странице: его содержимое уже на экране.
export const $isReportCreatedHereStore = createStore<boolean>(false)
  .on(createReportFx.done, () => true)
  .reset(clearReport);

export const $titleStore = createStore<string>("")
  .on(reportLoadedEvent, (_, report) => report.title)
  // Название могли поправить, пока репорт создавался.
  .on(createReportFx.done, (state, { params, result }) =>
    state.trim() === params ? result.title : state
  )
  .on(patchReportSocketEvent, (state, report) => report.title ?? state)
  .on(changeTitleEvent, (_, title) => title)
  .reset(clearReport);

export const $statusStore = createStore<ReportStatuses>(ReportStatuses.BACKLOG)
  .on(reportLoadedEvent, (_, report) => report.status)
  .on(createReportFx.doneData, (_, report) => report.status)
  .on(patchReportFx.doneData, (state, report) => report.status ?? state)
  .on(patchReportSocketEvent, (state, report) => report.status ?? state)
  .reset(clearReport);

export const $responsibleUserIdStore = createStore<string>("")
  .on(reportLoadedEvent, (_, report) => report.responsibleUserId)
  .on(createReportFx.doneData, (_, report) => report.responsibleUserId)
  .on(
    patchReportSocketEvent,
    (state, report) => report.responsibleUserId ?? state
  )
  .reset(clearReport);

export const $creatorUserIdStore = createStore<string>("")
  .on(reportLoadedEvent, (_, report) => report.creatorUserId)
  .on(createReportFx.doneData, (_, report) => report.creatorUserId)
  .reset(clearReport);

export const $creatorTypeStore = createStore<CreatorTypes>(CreatorTypes.USER)
  .on(reportLoadedEvent, (_, report) => report.creatorType)
  .on(createReportFx.doneData, (_, report) => report.creatorType)
  .reset(clearReport);

export const $pastResponsibleUserIdStore = createStore<string>("")
  .on(reportLoadedEvent, (_, report) => report.pastResponsibleUserId)
  .on(createReportFx.doneData, (_, report) => report.pastResponsibleUserId)
  .on(
    patchReportFx.doneData,
    (state, report) => report.pastResponsibleUserId ?? state
  )
  .on(
    patchReportSocketEvent,
    (state, report) => report.pastResponsibleUserId ?? state
  )
  .reset(clearReport);

export const $updatedAtStore = createStore<string>(new Date().toISOString())
  .on(reportLoadedEvent, (_, report) => report.updatedAt)
  .on(createReportFx.doneData, (_, report) => report.updatedAt)
  .on(patchReportFx.doneData, (_, report) => report.updatedAt)
  .on(patchReportSocketEvent, (_, report) => report.updatedAt)
  .reset(clearReport);

export const $reportIdStore = createStore<string | null>(null)
  .on($initialReportStore, (_, report) => report?.id ?? null)
  .reset(clearReport);

export const $isExcludedFromAnalyticsStore = createStore<boolean>(false)
  .on(reportLoadedEvent, (_, report) => report.isExcludedFromAnalytics ?? false)
  .on(updateIsExcludedFromAnalyticsEvent, (_, value) => value)
  .reset(clearReport);

export const $participantsUserIdsStore = createStore<string[]>([])
  .on(reportLoadedEvent, (_, report) => report.participantsUserIds)
  .on(participantsLoadedEvent, (state, userIds) => [
    ...new Set([...userIds, ...state]),
  ])
  .on(addParticipantSocketEvent, (state, newParticipant) => {
    if (state.includes(newParticipant)) return state;
    return [...state, newParticipant];
  })
  .reset(clearReport);

// стор для хранения пользователей по ID
export const $usersStore = createStore<Record<string, UserResponse>>({}).on(
  fetchUsersFx.doneData,
  (state, users) => {
    const usersById = users.reduce(
      (acc, user) => {
        acc[user.id] = user;
        return acc;
      },
      {} as Record<string, UserResponse>
    );
    return { ...state, ...usersById };
  }
);

// получаем имя ответственного пользователя
export const $responsibleUserNameStore = combine(
  $responsibleUserIdStore,
  $usersStore,
  (responsibleUserId, users) => {
    if (!responsibleUserId) return "";
    return users[responsibleUserId]?.name || "";
  }
);

// получаем имя последнего ответственного пользователя
export const $lastResponsibleUserNameStore = combine(
  $pastResponsibleUserIdStore,
  $usersStore,
  (pastResponsibleUserId, users) => {
    if (!pastResponsibleUserId) return "";
    return users[pastResponsibleUserId]?.name || "";
  }
);

// получаем участников с именами
export const $participantsWithNamesStore = combine(
  $participantsUserIdsStore,
  $usersStore,
  (participantsIds, users) => {
    return participantsIds
      .map((id) => users[id])
      .filter(Boolean)
      .map((user) => ({
        id: user.id,
        name: user.name,
        imageUrl: user.imageUrl ?? null,
      }));
  }
);

// получаем все уникальные id пользователей для загрузки
export const $allUserIdsStore = combine(
  $responsibleUserIdStore,
  $creatorUserIdStore,
  $participantsUserIdsStore,
  $pastResponsibleUserIdStore,
  (
    responsibleUserId,
    creatorUserId,
    participantsIds,
    pastResponsibleUserId
  ) => {
    const allIds = [
      responsibleUserId,
      creatorUserId,
      ...participantsIds,
      pastResponsibleUserId,
    ].filter(Boolean);
    return [...new Set(allIds)];
  }
);

// Стор для всех багов по id
export const $bugsStore = createStore<Record<number, BugClientEntity>>({})
  .on(setBugsEvent, (state, { bugs }) => {
    const bugsById = bugs.reduce(
      (acc, bug) => {
        acc[bug.id] = bug;
        return acc;
      },
      {} as Record<number, BugClientEntity>
    );
    return { ...state, ...bugsById };
  })
  .on(createBugFxDoneDataEvent, (state, newBug) => ({
    ...state,
    [newBug.id]: {
      ...newBug,
      reportId: newBug.reportId,
      attachments: null,
      comments: null,
      clientId: newBug.clientId,
    } as BugClientEntity,
  }))
  .on(createBugSocketEvent, (state, { bug, reportId }) => {
    if (state[bug.id]) return state;

    // Payload realtime-события переводит в сущность стора явный адаптер:
    // все поля, включая `creatorType`, приходят с провода, а не из константы.
    return { ...state, [bug.id]: bugFromSocket(bug, reportId) };
  })
  .on(updateBugFxDoneDataEvent, (state, updatedBug) => {
    const existingBug = state[updatedBug.id];
    if (!existingBug) return state;

    return {
      ...state,
      [updatedBug.id]: {
        ...existingBug,
        title: updatedBug.title,
        receive: updatedBug.receive,
        expect: updatedBug.expect,
        status: updatedBug.status,
        updatedAt: updatedBug.updatedAt,
      },
    };
  })
  .on(patchBugSocketEvent, (state, { bugId, patch }) => {
    const existingBug = state[bugId];
    if (!existingBug) return state;

    return {
      ...state,
      [bugId]: {
        ...existingBug,
        title: patch.title ?? existingBug.title,
        receive: patch.receive ?? existingBug.receive,
        expect: patch.expect ?? existingBug.expect,
        status: bugStatusPatchFromSocket(patch.status, existingBug.status),
      },
    };
  })
  .reset(clearBugsEvent);

// Список id багов для каждого репорта
export const $reportBugIdsStore = createStore<Record<string, number[]>>({})
  .on(setBugsEvent, (state, { reportId, bugs }) => ({
    ...state,
    [reportId]: bugs.map((bug) => bug.id),
  }))
  .on(createBugFxDoneDataEvent, (state, newBug) => {
    const bugIds = state[newBug.reportId] || [];
    return {
      ...state,
      [newBug.reportId]: [...bugIds, newBug.id],
    };
  })
  .on(createBugSocketEvent, (state, { reportId, bug }) => {
    const bugIds = state[reportId] || [];
    if (bugIds.includes(bug.id)) return state;

    return {
      ...state,
      [reportId]: [...bugIds, bug.id],
    };
  })
  .reset(clearBugsEvent);

// Combined store из всех багов и id багов для каждого репорта
export const $bugsData = combine(
  $bugsStore,
  $reportBugIdsStore,
  (bugs, reportBugIds) => ({ bugs, reportBugIds })
);

// Стор для багов текущего репорта
export const $reportBugsStore = combine(
  $bugsData,
  $reportIdStore,
  (bugsData, reportId) => {
    if (!reportId) return [];

    const { bugs, reportBugIds } = bugsData;
    const bugIds = reportBugIds[reportId] || [];

    return bugIds
      .map((id: number) => bugs[id])
      .filter(Boolean)
      .map((bug) => ({
        ...bug,
        clientId: bug.clientId || bug.id,
      }));
  }
);

// Фильтр багов по статусу
export const setBugStatusFilterEvent = createEvent<BugStatuses | null>();
export const $bugStatusFilterStore = createStore<BugStatuses | null>(null).on(
  setBugStatusFilterEvent,
  (current, next) => (current === next ? null : next)
);

/**
 * Связи
 */
// загрузка открытого репорта
sample({
  clock: updateReportPathIdEvent,
  source: $reportIdStore,
  filter: (loadedId, pathId) => pathId !== null && pathId !== loadedId,
  fn: (_, pathId) => pathId as string,
  target: getReportFx,
});

// Созданный репорт уже в сторе и может меняться: ответ целиком затёр бы свежие правки.
sample({
  clock: updateReportPathIdEvent,
  source: $reportIdStore,
  filter: (loadedId, pathId) => pathId !== null && pathId === loadedId,
  fn: (_, pathId) => pathId as string,
  target: fetchParticipantsFx,
});

// загрузка пользователей после загрузки репорта
sample({
  clock: [reportLoadedEvent, createReportFx.doneData, participantsLoadedEvent],
  source: $allUserIdsStore,
  filter: (userIds) => userIds.length > 0,
  target: fetchUsersFx,
});

// загрузка пользователей при изменении списка участников через сокет
sample({
  clock: patchReportSocketEvent,
  source: $allUserIdsStore,
  filter: (userIds) => userIds.length > 0,
  target: fetchUsersFx,
});

// загрузка нового участника после получения его через сокет
sample({
  source: $usersStore,
  clock: addParticipantSocketEvent,
  filter: (users, newId) => !users[newId],
  fn: (_, newId) => [newId],
  target: fetchUsersFx,
});

// создание репорта
sample({
  clock: saveTitleEvent,
  source: {
    id: $reportIdStore,
    title: $titleStore,
  },
  filter: ({ id }) => id === null,
  fn: ({ title }) => title.trim(),
  target: createReportFx,
});

// изменение названия репорта
sample({
  clock: saveTitleEvent,
  source: {
    id: $reportIdStore,
    title: $titleStore,
  },
  filter: ({ id }) =>
    id !== null &&
    $initialReportStore.getState()?.title !== $titleStore.getState(),
  fn: ({ id, title }) => ({
    id: id!,
    patchRequest: { title },
  }),
  target: patchReportFx,
});

sample({
  clock: changeStatusEvent,
  source: $reportIdStore,
  filter: (id): id is string => id !== null,
  fn: (id, status) => ({
    id: id!,
    patchRequest: { status },
  }),
  target: patchReportFx,
});

sample({
  clock: changeStatusEvent,
  target: $statusStore,
});

sample({
  clock: changeResponsibleUserIdEvent,
  source: $reportIdStore,
  filter: (id): id is string => id !== null,
  fn: (id, responsibleUserId) => ({
    id: id!,
    patchRequest: { responsibleUserId },
  }),
  target: patchReportFx,
});

sample({
  clock: changeResponsibleUserIdEvent,
  fn: (responsibleUserId) => responsibleUserId ?? "",
  target: $responsibleUserIdStore,
});
