import { useEffect, useLayoutEffect, useRef } from 'react';
import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { gsap } from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MOTION_IDEAS } from '../../data/motionIdeas';
import type { MotionIdea } from '../../data/motionIdeas';
import { usePlayInView } from '../story/playback';

const COUNT = MOTION_IDEAS.length;
const GAP = 24;
const DRAG_THRESHOLD = 6;
/** Opacity of the cards on either side of the ones in focus. */
const FADED = 0.35;

const inFocus = () => (matchMedia('(min-width: 700px)').matches ? 3 : 1);
const wrap = gsap.utils.wrap(-COUNT / 2, COUNT / 2);

function MotionTile({ idea }: { idea: MotionIdea }) {
  const { ref, near } = usePlayInView();
  return (
    <>
      <span className="xp-stage">
        <video
          ref={ref} className={idea.ratio > 1 ? 'is-wide' : undefined} style={{ aspectRatio: idea.ratio }}
          src={near ? `/motion/tiles/${idea.slug}.mp4#t=${idea.start}` : undefined}
          poster={`/motion/tiles/${idea.slug}.webp`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
        />
      </span>
      <span className="xp-title">{idea.title}</span>
      <span className="xp-note">{idea.caption}</span>
    </>
  );
}

/** An endless carousel with three cards in focus, or one on phones. Every card
 * exists once: it moves to the other end of the row while out of view, so clips
 * never jump and screen readers hear each idea once. */
export function MotionRow({ onOpen }: { onOpen: (idea: MotionIdea) => void }) {
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  /** Index of the card in the middle. Fractional while moving, and unbounded. */
  const at = useRef({ value: 0 });
  const target = useRef(0);
  const drag = useRef<{ id: number; x: number; from: number; moved: boolean; lastX: number; lastT: number; speed: number } | null>(null);

  const draw = () => {
    const edge = (inFocus() - 1) / 2;
    Array.from(list.current!.children).forEach((node, i) => {
      const card = node as HTMLElement;
      const away = wrap(i - at.current.value);
      const outside = gsap.utils.clamp(0, 1, Math.abs(away) - edge);
      card.style.transform = `translate3d(calc(${away * 100}% + ${away * GAP}px), 0, 0)`;
      card.style.opacity = String(1 - outside * (1 - FADED));
      card.dataset.focus = String(outside < 0.5);
    });
  };

  const goTo = (value: number) => {
    target.current = value;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(at.current, { value, duration: calm ? 0 : 0.6, ease: 'power3.out', overwrite: true, onUpdate: draw, onComplete: draw });
  };
  const step = (direction: 1 | -1) => goTo(Math.round(target.current) + direction * inFocus());
  /** Brings card i into focus by the shortest way round. */
  const reveal = (i: number) => {
    const away = wrap(i - target.current);
    const edge = (inFocus() - 1) / 2;
    if (Math.abs(away) > edge) goTo(target.current + away - Math.sign(away) * edge);
  };

  useLayoutEffect(() => {
    // The first ideas start in focus, whichever width the page opens at.
    at.current.value = target.current = (inFocus() - 1) / 2;
    draw();
    const wide = matchMedia('(min-width: 700px)');
    wide.addEventListener('change', draw);
    const position = at.current;
    return () => { wide.removeEventListener('change', draw); gsap.killTweensOf(position); };
  }, []);

  const cardStep = () => (list.current!.children[0] as HTMLElement).offsetWidth + GAP;

  // Sideways trackpad scrolling moves the row, then settles on a card.
  useEffect(() => {
    const el = view.current!;
    let settle = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      gsap.killTweensOf(at.current);
      at.current.value = target.current = at.current.value + e.deltaX / cardStep();
      draw();
      clearTimeout(settle);
      settle = window.setTimeout(() => goTo(Math.round(at.current.value)), 140);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => { clearTimeout(settle); el.removeEventListener('wheel', onWheel); };
  }, []);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, from: at.current.value, moved: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < DRAG_THRESHOLD) return;
      d.moved = true;
      gsap.killTweensOf(at.current);
      d.from = at.current.value;
      view.current!.setPointerCapture(e.pointerId);
    }
    const elapsed = e.timeStamp - d.lastT;
    if (elapsed > 0) d.speed = (e.clientX - d.lastX) / elapsed;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    at.current.value = d.from - (e.clientX - d.x) / cardStep();
    draw();
  };
  const endDrag = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    // A flick carries on for a moment; a held drag settles where it is.
    const flick = e.timeStamp - d.lastT < 80 ? (d.speed * 160) / cardStep() : 0;
    goTo(Math.round(at.current.value - gsap.utils.clamp(-inFocus(), inFocus(), flick)));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const cards = Array.from(list.current!.querySelectorAll('button'));
    const next = cards.indexOf(e.target as HTMLButtonElement) + (e.key === 'ArrowRight' ? 1 : -1);
    cards[(next + COUNT) % COUNT].focus({ preventScroll: true });
  };
  const onFocus = (e: FocusEvent, i: number) => { if (e.target.matches(':focus-visible')) reveal(i); };

  // A faded card comes into focus first. Keyboards and screen readers (detail 0)
  // open a card straight away.
  const onClick = (e: MouseEvent, idea: MotionIdea, i: number) => {
    const card = e.currentTarget.parentElement as HTMLElement;
    if (e.detail === 0 || card.dataset.focus === 'true') onOpen(idea);
    else reveal(i);
  };

  return (
    <div className="xp-carousel" role="group" aria-roledescription="carousel" aria-label="Animations">
      <button type="button" className="xp-arrow" aria-label="Previous animations" onClick={() => step(-1)}><ChevronLeft size={22} aria-hidden="true" /></button>
      <div
        ref={view} className="xp-view"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
      >
        <ul ref={list} className="xp-motion" onKeyDown={onKeyDown}>
          {MOTION_IDEAS.map((idea, i) => (
            <li key={idea.slug}>
              <button type="button" className="xp-card" onClick={(e) => onClick(e, idea, i)} onFocus={(e) => onFocus(e, i)}>
                <MotionTile idea={idea} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="xp-arrow xp-arrow--next" aria-label="Next animations" onClick={() => step(1)}><ChevronRight size={22} aria-hidden="true" /></button>
    </div>
  );
}
