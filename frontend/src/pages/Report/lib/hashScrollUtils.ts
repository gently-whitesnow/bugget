export const buildItemIdSet = <T>(
  items: T[],
  getId: (item: T) => number | undefined
): Set<number> => {
  const ids = new Set<number>();

  for (const item of items) {
    const id = getId(item);
    if (typeof id === "number") {
      ids.add(id);
    }
  }

  return ids;
};

const minScrollMs = 400;
const maxScrollMs = 900;
/** Дальше этого числа экранов страница сначала переносится ближе к цели. */
const maxAnimatedScreens = 1.25;
const userScrollEvents = ["wheel", "touchstart", "pointerdown", "keydown"];

/**
 * Мягко прокручивает контейнер к элементу: встроенная smooth-прокрутка на
 * длинном пути слишком резкая. Возвращает функцию остановки.
 */
export const glideToElement = (
  container: HTMLElement,
  element: HTMLElement,
  offset: number
): (() => void) => {
  const getTargetTop = () => {
    const top =
      element.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop -
      offset;
    const maxTop = container.scrollHeight - container.clientHeight;
    return Math.min(Math.max(0, top), maxTop);
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    container.scrollTop = getTargetTop();
    return () => {};
  }

  const maxDistance = container.clientHeight * maxAnimatedScreens;
  const fullDistance = getTargetTop() - container.scrollTop;
  if (Math.abs(fullDistance) > maxDistance) {
    container.scrollTop += fullDistance - Math.sign(fullDistance) * maxDistance;
  }

  const startTop = container.scrollTop;
  const duration = Math.min(
    Math.max(Math.abs(getTargetTop() - startTop), minScrollMs),
    maxScrollMs
  );
  let startTime: number | undefined;
  let frameId = 0;

  const stop = () => {
    cancelAnimationFrame(frameId);
    userScrollEvents.forEach((name) => window.removeEventListener(name, stop));
  };

  const step = (now: number) => {
    startTime ??= now;
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = (1 - Math.cos(Math.PI * progress)) / 2;
    // Цель пересчитывается каждый кадр: по пути прячется шапка, и всё сдвигается.
    container.scrollTop = startTop + (getTargetTop() - startTop) * eased;

    if (progress < 1) {
      frameId = requestAnimationFrame(step);
    } else {
      stop();
    }
  };

  userScrollEvents.forEach((name) =>
    window.addEventListener(name, stop, { passive: true })
  );
  frameId = requestAnimationFrame(step);

  return stop;
};

export const parseHashNumbers = (
  hash: string,
  hashPattern: RegExp
): number[] | null => {
  const match = hash.match(hashPattern);
  if (!match) return null;

  const numbers = match.slice(1).map((value) => Number(value));
  if (numbers.some((value) => !Number.isFinite(value))) {
    return null;
  }

  return numbers;
};
