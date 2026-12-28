import { useMemo } from "react";
import { useStoreMap, useUnit } from "effector-react";

import { $authUserStore } from "@/entities/user";
import {
  applyTaskToggles,
  type TaskToggle,
} from "@/shared/lib/markdownEditing";
import type { TaskQueue } from "../model-task-queue";

/**
 * Текст с учётом ещё не сохранённых отметок и колбек переключения.
 * `target` — `null`, если запись сейчас нельзя править; объект должен быть стабильным.
 */
export const useTaskToggles = <Target>(
  { $toggles, toggleTask, getRecordId, isSameText }: TaskQueue<Target>,
  text: string,
  target: Target | null
) => {
  const toggle = useUnit(toggleTask);
  const currentUser = useUnit($authUserStore);
  const queue = useStoreMap({
    store: $toggles,
    keys: [target ? getRecordId(target) : null],
    fn: (state, [id]) => (id === null ? null : (state[id] ?? null)),
  });

  const displayText = useMemo(() => {
    if (!target || !queue) return text;
    return applyTaskToggles(
      text,
      queue
        .filter((item) => isSameText(item.target, target))
        .map((item) => item.toggle)
    );
  }, [text, queue, target, isSameText]);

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
