import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useLayout } from "@/shared/lib";
import {
  buildItemIdSet,
  glideToElement,
  parseHashNumbers,
} from "./hashScrollUtils";

const scrollOffset = 16;

type Options<T> = {
  /** Скролл произойдёт, только когда целевой id найден в этом списке. */
  items: T[];
  /** Возвращает undefined для элементов, к которым нельзя скроллить. */
  getId: (item: T) => number | undefined;
  /** Первая группа захвата должна содержать id: /^#bug-(\d+)$/. */
  hashPattern: RegExp;
  /** При смене ключа (например, reportId) скролл снова возможен. */
  resetKey?: string | number | null;
  /** Задержка в мс для стабилизации layout после рендера. */
  delay?: number;
};

/** Однократный скролл к элементу из хэша URL. До первого клика возвращает его id. */
export const useScrollToHash = <T>({
  items,
  getId,
  hashPattern,
  resetKey,
  delay = 100,
}: Options<T>) => {
  const location = useLocation();
  const { scrollContainerRef } = useLayout();
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const hasScrolledRef = useRef(false);
  const stopScrollRef = useRef<(() => void) | null>(null);
  const itemIdSet = useMemo(() => buildItemIdSet(items, getId), [getId, items]);

  useEffect(() => {
    hasScrolledRef.current = false;
  }, [resetKey]);

  useEffect(() => () => stopScrollRef.current?.(), []);

  useEffect(() => {
    if (highlightedId === null) return;

    const clearHighlight = () => setHighlightedId(null);
    document.addEventListener("click", clearHighlight, true);
    return () => document.removeEventListener("click", clearHighlight, true);
  }, [highlightedId]);

  useEffect(() => {
    const hash = location.hash;
    if (!hash || hasScrolledRef.current) return;

    const parsed = parseHashNumbers(hash, hashPattern);
    if (!parsed) return;

    const [targetId] = parsed;
    if (!itemIdSet.has(targetId)) return;

    const scrollToTarget = () => {
      const element = document.getElementById(hash.slice(1));
      const container = scrollContainerRef.current;
      if (!element || !container) return;

      hasScrolledRef.current = true;
      setHighlightedId(targetId);
      stopScrollRef.current?.();
      stopScrollRef.current = glideToElement(container, element, scrollOffset);
    };

    if (delay <= 0) {
      scrollToTarget();
      return;
    }

    const timeoutId = window.setTimeout(scrollToTarget, delay);
    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [delay, hashPattern, itemIdSet, location.hash, scrollContainerRef]);

  return highlightedId;
};
