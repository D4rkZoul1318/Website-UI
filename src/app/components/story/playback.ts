import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

/** One place decides which clips on the page may play: the most visible ones,
 * never more than LIMIT, and none while motion is paused. */
const LIMIT = 6;
const START = 0.5;
const STOP = 0.25;

const ratios = new Map<HTMLVideoElement, number>();
const playing = new Set<HTMLVideoElement>();
const listeners = new Set<() => void>();
let paused = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let suspended = false; // a viewer is open over the page

function settle() {
  const wanted = paused || suspended
    ? []
    : [...ratios]
        .filter(([video, ratio]) => ratio >= (playing.has(video) ? STOP : START))
        .sort((a, b) => b[1] - a[1])
        .slice(0, LIMIT)
        .map(([video]) => video);
  for (const video of [...playing]) if (!wanted.includes(video)) { playing.delete(video); video.pause(); }
  for (const video of wanted) if (!playing.has(video)) {
    playing.add(video);
    // Rejects when pause() interrupts it or autoplay is refused; the poster stays.
    video.play().catch(() => playing.delete(video));
  }
}

export function setMotionPaused(next: boolean) {
  paused = next;
  settle();
  listeners.forEach((notify) => notify());
}

export function suspendMotion(next: boolean) {
  suspended = next;
  settle();
}

export function useMotionPaused() {
  return useSyncExternalStore(
    (notify) => { listeners.add(notify); return () => listeners.delete(notify); },
    () => paused
  );
}

/** Attach to a video that should play by itself while it is on screen. */
export function usePlayInView() {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const load = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: '300px' });
    const play = new IntersectionObserver(([entry]) => { ratios.set(video, entry.intersectionRatio); settle(); }, { threshold: [0, STOP, START, 0.75, 1] });
    load.observe(video);
    play.observe(video);
    return () => {
      load.disconnect();
      play.disconnect();
      ratios.delete(video);
      playing.delete(video);
      settle();
    };
  }, []);
  return { ref, near };
}
