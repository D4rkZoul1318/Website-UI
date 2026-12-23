import { isMotionPaused, onMotionPause, useMotionPaused } from '../../lib/motionPause';
import { useCallback, useEffect, useRef, useState } from 'react';

/** One place decides which clips on the page play: every clip on screen, up to
 * LIMIT, except the ones tapped to pause. Clips play whatever the device's
 * reduced motion setting says; the site owner asked for that. */
const LIMIT = 12;
const START = 0.1;

type Clip = { ratio: number; /** What the visitor chose for this clip. It beats the page-wide pause. */ choice?: 'play' | 'pause'; overlay: boolean };

const clips = new Map<HTMLVideoElement, Clip>();
const playing = new Set<HTMLVideoElement>();
let suspended = false; // a viewer is open over the page

const wants = (clip: Clip) => (clip.choice ? clip.choice === 'play' : clip.overlay || !isMotionPaused());

function settle() {
  const wanted = [...clips]
    .filter(([, clip]) => clip.ratio >= START && wants(clip) && (clip.overlay || !suspended))
    .sort((a, b) => b[1].ratio - a[1].ratio)
    .slice(0, LIMIT)
    .map(([video]) => video);
  for (const video of [...playing]) if (!wanted.includes(video)) { playing.delete(video); video.pause(); }
  for (const video of wanted) if (!playing.has(video)) {
    playing.add(video);
    // Rejects when pause() interrupts it, or when the browser blocks autoplay
    // (low power mode, for example). Then the next tap or key press starts it.
    video.play().catch((error: DOMException) => {
      playing.delete(video);
      if (error.name === 'NotAllowedError') retryOnInput();
    });
  }
}

// The page-wide button resets every clip's own choice.
onMotionPause(() => { clips.forEach((clip) => { clip.choice = undefined; }); settle(); });

const INPUTS = ['click', 'keydown'];
let waiting = false;
function retryOnInput() {
  if (waiting) return;
  waiting = true;
  const retry = () => {
    waiting = false;
    INPUTS.forEach((type) => document.removeEventListener(type, retry));
    settle();
  };
  INPUTS.forEach((type) => document.addEventListener(type, retry));
}

/** Holds every clip on the page still while something covers it. */
export function suspendMotion(next: boolean) {
  suspended = next;
  settle();
}

/** Plays a clip while it is on screen. Overlay clips ignore suspendMotion. */
export function watchClip(video: HTMLVideoElement, overlay = false) {
  const clip: Clip = { ratio: 0, overlay };
  clips.set(video, clip);
  const observer = new IntersectionObserver(
    ([entry]) => { clip.ratio = entry.intersectionRatio; settle(); },
    { threshold: [0, START, 0.5, 1] }
  );
  observer.observe(video);
  return () => {
    observer.disconnect();
    clips.delete(video);
    playing.delete(video);
    video.pause();
    settle();
  };
}

/** Attach to a video that plays by itself while it is on screen. */
export function usePlayInView(overlay = false) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [choice, setChoice] = useState<Clip['choice']>();
  const pagePaused = useMotionPaused();
  useEffect(() => setChoice(undefined), [pagePaused]);
  const held = choice ? choice === 'pause' : !overlay && pagePaused;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const load = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: '300px' });
    load.observe(video);
    const stop = watchClip(video, overlay);
    return () => { load.disconnect(); stop(); };
  }, [overlay]);

  const toggle = useCallback(() => {
    const clip = ref.current && clips.get(ref.current);
    if (!clip) return;
    // Autoplay was blocked, so this tap means play, not pause.
    if (wants(clip) && ref.current!.paused) { settle(); return; }
    clip.choice = wants(clip) ? 'pause' : 'play';
    setChoice(clip.choice);
    settle();
  }, []);

  return { ref, near, held, toggle };
}
