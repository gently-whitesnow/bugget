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
const maxScrollMs = 1200;
/** Долгий кадр при загрузке не должен превращаться в скачок. */
const maxFrameMs = 34;
/** Дальше этого числа экранов страница сначала переносится ближе к цели. */
const maxAnimatedScreens = 2.5;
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

  let top = container.scrollTop;
  const duration = Math.min(
    Math.max(Math.abs(getTargetTop() - top), minScrollMs),
    maxScrollMs
  );
  let elapsed = 0;
  let eased = 0;
  let previousTime: number | undefined;
  let frameId = 0;

  const stop = () => {
    cancelAnimationFrame(frameId);
    userScrollEvents.forEach((name) => window.removeEventListener(name, stop));
  };

  const step = (now: number) => {
    elapsed += Math.min(now - (previousTime ?? now), maxFrameMs);
    previousTime = now;

    const progress = Math.min(elapsed / duration, 1);
    const nextEased = (1 - Math.cos(Math.PI * progress)) / 2;
    // Доля оставшегося пути, а не всего: по пути прячется шапка, и сдвиг цели
    // расходится на оставшиеся кадры без запинки.
    const share = progress < 1 ? (nextEased - eased) / (1 - eased) : 1;
    top += (getTargetTop() - top) * share;
    eased = nextEased;
    container.scrollTop = top;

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
