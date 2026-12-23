import { useEffect } from 'react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Locks the page behind an open overlay. Pausing the smoother holds the wheel
 * and keyboard. Touch devices, and anyone with reduced motion, scroll natively,
 * so there the document itself is locked. */
export function useLockPage() {
  useEffect(() => {
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);
    const root = document.documentElement;
    const previous = root.style.overflow;
    const native = !smoother || Boolean(ScrollTrigger.isTouch);
    if (native) root.style.overflow = 'hidden';
    return () => {
      if (native) root.style.overflow = previous;
      smoother?.paused(false);
    };
  }, []);
}
