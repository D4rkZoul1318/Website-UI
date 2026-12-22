import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { AnimationItem } from 'lottie-web';
import { Reveal } from './camera/Reveal';
import { useLockPage } from './camera/useLockPage';

const SRC = '/lottie/cozy-road-santa.json';
const FPS = 60;
const TOTAL = 1440;
const LOOP_START = 720; // 0-720 is the intro and plays once
const STILL_FRAME = 570; // Santa mid-ride, same frame as the grid tile
const SPEEDS = [0.25, 0.5, 1];

const seconds = (frame: number) => (frame / FPS).toFixed(2);

export function MotionBench({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const frameRef = useRef(0);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useLockPage();

  // Focus goes into the panel, and back to the tile on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);

  // Written straight to the DOM: this runs every frame while playing.
  const show = useCallback((frame: number) => {
    frameRef.current = frame;
    animRef.current?.goToAndStop(frame, true);
    const scrub = scrubRef.current;
    if (scrub) {
      scrub.value = String(frame);
      scrub.style.setProperty('--played', String(frame / TOTAL));
      scrub.setAttribute('aria-valuetext', `${seconds(frame)} of ${seconds(TOTAL)} seconds`);
    }
    if (timeRef.current) timeRef.current.textContent = seconds(frame);
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    setStatus('loading');
    (async () => {
      const [{ default: lottie }, response] = await Promise.all([
        import('lottie-web/build/player/lottie_light'),
        fetch(SRC, { signal: abort.signal }),
      ]);
      if (!response.ok) throw new Error(`${SRC}: ${response.status}`);
      const animationData = await response.json();
      if (abort.signal.aborted) return;
      const anim = lottie.loadAnimation({
        container: stageRef.current!, renderer: 'svg', loop: false, autoplay: false, animationData,
      });
      animRef.current = anim;
      const ready = () => {
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        show(reduced ? STILL_FRAME : 0);
        setPlaying(!reduced);
        setStatus('ready');
      };
      if (anim.isLoaded) ready();
      else anim.addEventListener('DOMLoaded', ready);
    })().catch(() => { if (!abort.signal.aborted) setStatus('error'); });
    return () => {
      abort.abort();
      animRef.current?.destroy();
      animRef.current = null;
    };
  }, [attempt, show]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      // Capped, so returning to a background tab doesn't skip ahead.
      const elapsed = Math.min(Math.max(now - last, 0), 100);
      last = now;
      let frame = frameRef.current + (elapsed / 1000) * FPS * speed;
      if (frame >= TOTAL) frame = LOOP_START + (frame - TOTAL);
      show(frame);
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, show]);

  // On document, so Escape still works after a click on something unfocusable.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      const panel = panelRef.current;
      if (e.key !== 'Tab' || !panel) return;
      const stops = Array.from(panel.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)'));
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (!panel.contains(at) || (e.shiftKey ? at === first || at === panel : at === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const ready = status === 'ready';

  return createPortal(
    <div className="explore-live-overlay bench-overlay" onClick={onClose}>
      <Reveal
        ref={panelRef}
        variant="scale"
        className="live-tile bench"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bench-title"
        tabIndex={-1}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <div className="bench-stage">
          <div ref={stageRef} className="bench-anim" role="img" aria-label="Santa rides a red motorbike down a snowy, tree-shaped road." />
          {status === 'loading' && <p className="bench-note" role="status">Loading animation…</p>}
          {status === 'error' && (
            <div className="bench-note" role="alert">
              <p>The animation didn’t load.</p>
              <button type="button" className="bench-btn" onClick={() => { panelRef.current?.focus(); setAttempt((n) => n + 1); }}>Try again</button>
            </div>
          )}
        </div>

        <div className="bench-controls">
          <div className="bench-scrub">
            <input
              ref={scrubRef}
              type="range"
              min={0}
              max={TOTAL}
              step="any"
              defaultValue={0}
              disabled={!ready}
              aria-label="Scrub the animation"
              onPointerDown={() => setPlaying(false)}
              onInput={(e) => {
                setPlaying(false);
                // The last frame is TOTAL - 1; TOTAL itself renders empty.
                show(Math.min(Number(e.currentTarget.value), TOTAL - 1));
              }}
              onKeyDown={(e) => {
                const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -FPS, PageUp: FPS }[e.key];
                if (!step) return;
                e.preventDefault();
                setPlaying(false);
                show(Math.min(Math.max(Math.round(frameRef.current) + step, 0), TOTAL - 1));
              }}
            />
            <div className="bench-parts" aria-hidden="true"><span>Intro</span><span>Loop</span></div>
          </div>
          <div className="bench-row">
            <button type="button" className="bench-btn bench-play" disabled={!ready} onClick={() => setPlaying((p) => !p)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <span className="bench-time"><span ref={timeRef}>0.00</span> / {seconds(TOTAL)} s</span>
            <div className="bench-speeds" role="group" aria-label="Playback speed">
              {SPEEDS.map((s) => (
                <button key={s} type="button" className="bench-btn" aria-pressed={s === speed} disabled={!ready} onClick={() => setSpeed(s)}>
                  {s}x
                </button>
              ))}
            </div>
          </div>
          <p className="bench-about">
            Santa skipped the reindeer and took a bike. Made for the home screen of the ride app bob.
            <small>3D assets: Kenney, Quaternius and OpenGameArt (CC0).</small>
          </p>
        </div>

        <div className="live-unit__bar">
          <span id="bench-title">Cozy road</span>
          <button onClick={onClose} type="button" aria-label="Close Cozy road">✕ Close</button>
        </div>
      </Reveal>
    </div>,
    document.getElementById('fixed-ui-root')!
  );
}
