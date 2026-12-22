import { useEffect } from 'react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Locks the page behind an open overlay. Otherwise dragging inside it (e.g.
 * tilting the holographic card, or scrubbing, on a touch device) also pans
 * the page underneath via ScrollSmoother's touch normalization.
 * Pausing the smoother alone isn't enough: ScrollTrigger.normalizeScroll
 * keeps its own document-level touch listener running and racing with the
 * overlay's own listener for the same gesture. Fully killing the normalizer
 * removes that competing listener for as long as the overlay is open, then
 * restores it with the same options SmoothScroll created it with.
 * With reduced motion there is no smoother, so native scrolling is locked. */
export function useLockPage() {
  useEffect(() => {
    const smoother = ScrollSmoother.get();
    if (!smoother) {
      const root = document.documentElement;
      const previous = root.style.overflow;
      root.style.overflow = 'hidden';
      return () => { root.style.overflow = previous; };
    }
    smoother.paused(true);
    ScrollTrigger.normalizeScroll(false);
    return () => {
      smoother.paused(false);
      ScrollTrigger.normalizeScroll({ allowNestedScroll: true });
    };
  }, []);
}
