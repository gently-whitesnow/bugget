import { RefObject, useLayoutEffect, useRef } from "react";

const morphMs = 200;
const morphEasing = "cubic-bezier(0, 0, 0.2, 1)";

type UseStatusMorphParams = {
  chipRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  messageRef: RefObject<HTMLElement | null>;
  message: string | undefined;
  isVisible: boolean;
};

/** Плавно меняет размер видимого чипа, когда один статус сменяется другим. */
export const useStatusMorph = ({
  chipRef,
  contentRef,
  messageRef,
  message,
  isVisible,
}: UseStatusMorphParams) => {
  const animationsRef = useRef<Animation[]>([]);
  const previousRef = useRef<{ size: DOMRect; isVisible: boolean } | null>(
    null
  );

  useLayoutEffect(() => {
    const chip = chipRef.current;
    const content = contentRef.current;
    if (!chip || !content) {
      return;
    }

    const isMorphing = animationsRef.current.some(
      ({ playState }) => playState === "running"
    );
    const previous = previousRef.current;
    const from = isMorphing ? chip.getBoundingClientRect() : previous?.size;
    animationsRef.current.forEach((animation) => animation.cancel());
    animationsRef.current = [];

    const to = chip.getBoundingClientRect();
    previousRef.current = { size: to, isVisible };

    // CSS-правило для prefers-reduced-motion на Web Animations не действует.
    const isMotionReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!from || !previous?.isVisible || !isVisible || isMotionReduced) {
      return;
    }

    const options = { duration: morphMs, easing: morphEasing };
    // Содержимое сразу получает конечную ширину, иначе текст переносится на ходу.
    const contentWidth = `${content.getBoundingClientRect().width}px`;
    const contentFrame = { width: contentWidth, minWidth: contentWidth };

    animationsRef.current = [
      chip.animate(
        [
          { width: `${from.width}px`, height: `${from.height}px` },
          { width: `${to.width}px`, height: `${to.height}px` },
        ],
        options
      ),
      content.animate([contentFrame, contentFrame], options),
    ];
    const messageAnimation = messageRef.current?.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      options
    );
    if (messageAnimation) {
      animationsRef.current.push(messageAnimation);
    }
  }, [chipRef, contentRef, messageRef, message, isVisible]);
};
