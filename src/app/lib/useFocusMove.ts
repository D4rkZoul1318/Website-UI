import { useEffect, useRef, type RefObject } from 'react';

/** When a step replaces the button that was just pressed, keyboard focus is lost.
 * This moves it to `selector` in the new step, and leaves focus alone if the
 * visitor is somewhere else on the page. */
export function useFocusMove(root: RefObject<HTMLElement | null>, step: unknown, selector: string) {
  const last = useRef(step);
  useEffect(() => {
    if (last.current === step) return;
    last.current = step;
    const active = document.activeElement;
    if (active !== document.body && !root.current?.contains(active)) return;
    const next = root.current?.querySelector<HTMLElement>(selector);
    if (!next) return;
    if (next.tabIndex < 0) next.tabIndex = -1;
    next.focus({ preventScroll: true });
  }, [root, step, selector]);
}
