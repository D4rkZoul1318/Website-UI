import { useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

const TAP_SLOP = 6;

/** Smooth scrolling can read a swipe as a tap and send a late click. Spread
 * these handlers on a container to block clicks after any swipe, until the
 * next clean tap or key press. */
export function useSwipeGuard() {
  const start = useRef<{ x: number; y: number } | null>(null);
  const blocked = useRef(false);
  const moved = (e: PointerEvent) =>
    Boolean(start.current) && Math.hypot(e.clientX - start.current!.x, e.clientY - start.current!.y) >= TAP_SLOP;

  return {
    onPointerDownCapture: (e: PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; },
    onPointerMoveCapture: (e: PointerEvent) => { if (moved(e)) blocked.current = true; },
    onPointerUpCapture: (e: PointerEvent) => { blocked.current = moved(e); start.current = null; },
    onPointerCancelCapture: () => { blocked.current = true; start.current = null; },
    onKeyDownCapture: () => { blocked.current = false; },
    onClickCapture: (e: MouseEvent) => {
      if (!blocked.current) return;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}
