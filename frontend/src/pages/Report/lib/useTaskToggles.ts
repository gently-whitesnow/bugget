import { useMemo } from "react";
import { useStoreMap, useUnit } from "effector-react";

import { $authUserStore } from "@/entities/user";
import type { TaskToggle } from "@/shared/lib/markdownEditing";
import type { TaskQueue } from "../model-task-queue";

/**
 * Текст с учётом ещё не сохранённых изменений и колбек переключения.
 * `target` — `null`, если запись сейчас нельзя править; объект должен быть стабильным.
 */
export const useTaskToggles = <Target, Params>(
  {
    $pending,
    toggleTask,
    getRecordId,
    applyPending,
  }: TaskQueue<Target, Params>,
  text: string,
  target: Target | null
) => {
  const toggle = useUnit(toggleTask);
  const currentUser = useUnit($authUserStore);
  const queue = useStoreMap({
    store: $pending,
    keys: [target ? getRecordId(target) : null],
    fn: (state, [id]) => (id === null ? null : (state[id] ?? null)),
  });

  const displayText = useMemo(
    () => (target && queue ? applyPending(text, target, queue) : text),
    [text, queue, target, applyPending]
  );

  const isKnownUser = Boolean(currentUser?.id);
  const onToggleTask = useMemo(
    () =>
      target && isKnownUser
        ? (next: TaskToggle) => toggle({ target, toggle: next })
        : undefined,
    [target, isKnownUser, toggle]
  );

  return { displayText, onToggleTask };
};
