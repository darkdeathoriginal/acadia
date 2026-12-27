import { TouchEvent, useRef } from "react";

const MIN_DISTANCE = 60;

/** Touch handlers for moving between tabs: +1 for the next one, -1 for the previous. */
export default function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      // Ignore anything closer to a scroll than a swipe
      if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.8)
        return;
      onSwipe(dx < 0 ? 1 : -1);
    },
  };
}
