import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { focusTravel } from '../lib/scrollToHash';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const smootherRef = useRef<InstanceType<typeof ScrollSmoother> | null>(null);
  const location = useLocation();

  useLayoutEffect(() => {
    // Runs for everyone, whatever the device's reduced motion setting says; the
    // site owner asked for that. The same goes for every other animation here.
    const id = requestAnimationFrame(() => {
      smootherRef.current = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: 1.65, // a wheel flick settles in about a second
        effects: true,
        onFocusIn: () => !focusTravel.active,
        smoothTouch: 0, // phones and tablets keep their own native scroll
      });
    });

    // ScrollSmoother measures total scroll height once at creation time and
    // never re-measures on its own. Web fonts swapping in (fallback ->
    // Bricolage Grotesque) and images/video loading both reflow content
    // height afterward, leaving a stale, oversized scroll distance with
    // dead space past the real end of the page unless we force a refresh.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    const content = document.getElementById('smooth-content');
    const resizeObserver = content
      ? new ResizeObserver(() => refresh())
      : null;
    if (content) resizeObserver!.observe(content);

    // The smoother sometimes leaves a newly focused element off screen, so check again.
    let recheck = 0;
    const onFocus = (e: FocusEvent) => {
      clearTimeout(recheck);
      const el = e.target as HTMLElement;
      if (focusTravel.active || !content?.contains(el)) return;
      recheck = window.setTimeout(() => {
        const { top, bottom } = el.getBoundingClientRect();
        if (document.activeElement === el && (bottom < 64 || top > window.innerHeight)) smootherRef.current?.scrollTo(el, false, 'center center');
      }, 150);
    };
    document.addEventListener('focusin', onFocus);

    return () => {
      clearTimeout(recheck);
      document.removeEventListener('focusin', onFocus);
      cancelAnimationFrame(id);
      window.removeEventListener('load', refresh);
      resizeObserver?.disconnect();
      smootherRef.current?.kill();
      smootherRef.current = null;
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, [location.pathname]);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">{children}</div>
    </div>
  );
}
