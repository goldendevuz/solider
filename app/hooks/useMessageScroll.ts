import { useStickToBottom } from "use-stick-to-bottom";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { STICKY_BOTTOM_ESCAPE_EVENT } from "@/lib/utils/scroll-events";

export const CHAT_TIMELINE_ANCHOR_OFFSET = 16;
const TOUCH_SCROLL_INTENT_THRESHOLD_PX = 4;
// use-stick-to-bottom re-locks to the bottom whenever its ResizeObserver sees
// the content shrink while we're within its "near bottom" threshold (e.g. a
// transient connection-status banner mounting/unmounting during realtime
// reconnects). That can silently undo a scroll-up the user just made. Treat
// any re-lock within this window of a manual upward gesture as unwanted and
// re-escape immediately, so a resize blip can never fight the user's own input.
const RECENT_MANUAL_ESCAPE_GUARD_MS = 1500;

export function getMessageScrollTarget({
  defaultTargetScrollTop,
  anchorMessageId,
  scrollElement,
  contentElement,
}: {
  defaultTargetScrollTop: number;
  anchorMessageId: string | null;
  scrollElement: HTMLElement;
  contentElement: HTMLElement;
}): number {
  if (!anchorMessageId) return defaultTargetScrollTop;

  const escapedAnchorMessageId =
    typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(anchorMessageId)
      : anchorMessageId.replace(/["\\]/g, "\\$&");
  const anchorElement = contentElement.querySelector<HTMLElement>(
    `[data-timeline-message-id="${escapedAnchorMessageId}"]`,
  );
  const hasAnchoredEndSpace =
    scrollElement.dataset.timelineAnchoredEndSpace === "true";

  if (!anchorElement || !hasAnchoredEndSpace) {
    return defaultTargetScrollTop;
  }

  const scrollRect = scrollElement.getBoundingClientRect();
  const anchorRect = anchorElement.getBoundingClientRect();
  return Math.max(
    0,
    scrollElement.scrollTop +
      anchorRect.top -
      scrollRect.top -
      CHAT_TIMELINE_ANCHOR_OFFSET,
  );
}

export const useMessageScroll = (anchorMessageId: string | null = null) => {
  // use-stick-to-bottom retains the target callback created on mount, so the
  // callback must read the current turn rather than close over its first ID.
  const anchorMessageIdRef = useRef(anchorMessageId);
  useLayoutEffect(() => {
    anchorMessageIdRef.current = anchorMessageId;
  }, [anchorMessageId]);

  const stickToBottom = useStickToBottom({
    resize: "smooth",
    initial: "instant",
    targetScrollTop: (defaultTargetScrollTop, elements) =>
      getMessageScrollTarget({
        defaultTargetScrollTop,
        anchorMessageId: anchorMessageIdRef.current,
        ...elements,
      }),
  });
  const stickyScrollRef = stickToBottom.scrollRef;
  const stopStickyScroll = stickToBottom.stopScroll;
  const isAtBottom = stickToBottom.isAtBottom;

  const scrollToBottom = useCallback(
    (options?: {
      force?: boolean;
      instant?: boolean;
    }): boolean | Promise<boolean> => {
      if (options?.instant) {
        const scrollContainer = stickToBottom.scrollRef.current;
        if (scrollContainer) {
          // The scroll container's scrollTop is intentionally mutated
          // directly here for an instant jump; react-hooks/immutability
          // flags this pre-existing pattern as a false positive.
          // eslint-disable-next-line react-hooks/immutability
          scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }
        return true;
      }

      return stickToBottom.scrollToBottom({
        animation: "smooth",
        preserveScrollPosition: !options?.force,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stickToBottom.scrollToBottom, stickToBottom.scrollRef],
  );

  const recentManualEscapeUntilRef = useRef(0);
  const markRecentManualEscape = useCallback(() => {
    recentManualEscapeUntilRef.current =
      Date.now() + RECENT_MANUAL_ESCAPE_GUARD_MS;
    stopStickyScroll();
  }, [stopStickyScroll]);

  // If use-stick-to-bottom re-engages isAtBottom shortly after the user
  // manually scrolled away, that's its resize-driven re-lock overriding the
  // user's gesture (see constant above), not a fresh arrival at the bottom.
  // Escape again immediately rather than letting it stick.
  useLayoutEffect(() => {
    if (isAtBottom && Date.now() < recentManualEscapeUntilRef.current) {
      stopStickyScroll();
    }
    // stopStickyScroll is a stable function from use-stick-to-bottom, not a
    // render-time `.current` read, so react-hooks/refs' warning below is a
    // false positive.
    // eslint-disable-next-line react-hooks/refs
  }, [isAtBottom, stopStickyScroll]);

  useEffect(() => {
    const scrollContainer = stickyScrollRef.current;
    let touchStart:
      { clientX: number; clientY: number; scrollTop: number } | undefined;
    const handleWheel = (event: WheelEvent) => {
      if (!scrollContainer || event.deltaY >= 0) return;
      if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) return;
      markRecentManualEscape();
    };
    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;

      touchStart = {
        clientX: touch.clientX,
        clientY: touch.clientY,
        scrollTop: scrollContainer?.scrollTop ?? 0,
      };
    };
    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!scrollContainer || !touchStart || !touch) return;
      if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) return;

      const horizontalDelta = Math.abs(touch.clientX - touchStart.clientX);
      const verticalDelta = touch.clientY - touchStart.clientY;
      const hasUpwardScrollIntent =
        verticalDelta > TOUCH_SCROLL_INTENT_THRESHOLD_PX &&
        verticalDelta > horizontalDelta;
      const hasMovedTowardHistory =
        scrollContainer.scrollTop < touchStart.scrollTop;

      if (hasUpwardScrollIntent || hasMovedTowardHistory) {
        // use-stick-to-bottom has an explicit wheel escape, but touch scrolling
        // can otherwise race its ResizeObserver animation on iOS. Escape as
        // soon as the gesture moves toward history so Safari owns the scroll.
        markRecentManualEscape();
        touchStart = undefined;
      }
    };
    const clearTouchStart = () => {
      touchStart = undefined;
    };
    window.addEventListener(STICKY_BOTTOM_ESCAPE_EVENT, stopStickyScroll);

    scrollContainer?.addEventListener(
      STICKY_BOTTOM_ESCAPE_EVENT,
      stopStickyScroll,
    );
    scrollContainer?.addEventListener("wheel", handleWheel, {
      passive: true,
    });
    scrollContainer?.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    scrollContainer?.addEventListener("touchmove", handleTouchMove, {
      passive: true,
    });
    scrollContainer?.addEventListener("touchend", clearTouchStart, {
      passive: true,
    });
    scrollContainer?.addEventListener("touchcancel", clearTouchStart, {
      passive: true,
    });

    return () => {
      window.removeEventListener(STICKY_BOTTOM_ESCAPE_EVENT, stopStickyScroll);
      scrollContainer?.removeEventListener(
        STICKY_BOTTOM_ESCAPE_EVENT,
        stopStickyScroll,
      );
      scrollContainer?.removeEventListener("wheel", handleWheel);
      scrollContainer?.removeEventListener("touchstart", handleTouchStart);
      scrollContainer?.removeEventListener("touchmove", handleTouchMove);
      scrollContainer?.removeEventListener("touchend", clearTouchStart);
      scrollContainer?.removeEventListener("touchcancel", clearTouchStart);
    };
    // stickyScrollRef/stopStickyScroll are the scroll-container ref and a
    // stable function from use-stick-to-bottom; neither is a render-time
    // `.current` read, so react-hooks/refs' warning below is a false
    // positive.
    // eslint-disable-next-line react-hooks/refs
  }, [stickyScrollRef, stopStickyScroll, markRecentManualEscape]);

  // This hook's whole purpose is to vend the scroll/content ref objects for
  // callers to attach via ref={...}; that's not a render-time read of
  // `.current`, so react-hooks/refs' warning on this statement and each
  // line below is a false positive.
  // eslint-disable-next-line react-hooks/refs
  return {
    // eslint-disable-next-line react-hooks/refs
    scrollRef: stickToBottom.scrollRef,
    // eslint-disable-next-line react-hooks/refs
    contentRef: stickToBottom.contentRef,
    // eslint-disable-next-line react-hooks/refs
    isAtBottom,
    scrollToBottom,
  };
};
