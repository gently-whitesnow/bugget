import { sample } from "effector";

import {
  $isConnected,
  $isOnline,
  $isRecoveryInProgress,
  $recoveryId,
  $revivalAttempts,
  $wasDisconnected,
  appWokeUp,
  browserWentOffline,
  browserWentOnline,
  connectionClosed,
  connectionReconnecting,
  connectionRecoveryStarted,
  connectionRestored,
  connectionStarted,
  initSocketFx,
  longSleepDetected,
  networkStatusChecked,
  reconnectStuckDetected,
  restartSocketFx,
  waitForReconnectStuckFx,
  waitBeforeRevivalFx,
} from "./model";
import { nextReconnectDelay } from "./retryPolicy";

// Соединение закрылось окончательно — поднимаем заново с растущей паузой,
// иначе вкладка живёт с мёртвым сокетом до перезагрузки.
sample({
  clock: connectionClosed,
  source: { attempts: $revivalAttempts, isOnline: $isOnline },
  filter: ({ isOnline }) => isOnline,
  fn: ({ attempts }) => nextReconnectDelay(attempts),
  target: waitBeforeRevivalFx,
});

sample({
  clock: waitBeforeRevivalFx.done,
  source: { isOnline: $isOnline, isConnected: $isConnected },
  filter: ({ isOnline, isConnected }) => isOnline && !isConnected,
  fn: () => undefined,
  target: initSocketFx,
});

// Возврат на вкладку или сети: пробуем сразу — в фоне браузер душит
// setTimeout, и попытка может быть отложена на минуту.
sample({
  clock: appWokeUp,
  source: { isOnline: $isOnline, isConnected: $isConnected },
  filter: ({ isOnline, isConnected }) => isOnline && !isConnected,
  target: restartSocketFx,
});

sample({
  clock: networkStatusChecked,
  source: $isOnline,
  filter: (wasOnline, isOnline) => !wasOnline && isOnline,
  fn: () => undefined,
  target: browserWentOnline,
});

sample({
  clock: networkStatusChecked,
  source: $isOnline,
  filter: (wasOnline, isOnline) => wasOnline && !isOnline,
  fn: () => undefined,
  target: browserWentOffline,
});

// Возврат сети означает, что предыдущий WebSocket больше нельзя считать живым.
sample({
  clock: browserWentOnline,
  source: $isOnline,
  filter: Boolean,
  target: restartSocketFx,
});

// После долгого сна состояние HubConnection может ошибочно остаться Connected.
sample({
  clock: longSleepDetected,
  source: $isOnline,
  filter: Boolean,
  target: restartSocketFx,
});

sample({
  clock: connectionReconnecting,
  target: connectionRecoveryStarted,
});

sample({
  clock: connectionClosed,
  source: $isRecoveryInProgress,
  filter: (isRecoveryInProgress) => !isRecoveryInProgress,
  target: connectionRecoveryStarted,
});

// Время без сети не говорит о зависшем соединении: с её возвратом ждём заново.
sample({
  clock: browserWentOnline,
  source: $isRecoveryInProgress,
  filter: Boolean,
  fn: () => undefined,
  target: connectionRecoveryStarted,
});

sample({
  clock: connectionRecoveryStarted,
  source: $recoveryId,
  target: waitForReconnectStuckFx,
});

sample({
  clock: waitForReconnectStuckFx.doneData,
  source: {
    recoveryId: $recoveryId,
    isRecoveryInProgress: $isRecoveryInProgress,
  },
  filter: ({ recoveryId, isRecoveryInProgress }, completedRecoveryId) =>
    isRecoveryInProgress && recoveryId === completedRecoveryId,
  target: reconnectStuckDetected,
});

// Флаг сбрасываем по connectionRestored, а не connectionStarted — иначе
// чтение и сброс стора шли бы от одного клока с неопределённым порядком.
sample({
  clock: connectionStarted,
  source: $wasDisconnected,
  filter: Boolean,
  fn: () => undefined,
  target: connectionRestored,
});
