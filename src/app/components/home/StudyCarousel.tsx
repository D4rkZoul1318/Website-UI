import { isMotionPaused, onMotionPause } from '../../lib/motionPause';
import { useEffect, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

const MS_PER_CARD = 6000;
const DRAG_THRESHOLD = 6;

export type CarouselItem = { key: string; href: string; content: ReactNode };

/** A row of links that keeps moving and loops. Drag or swipe it; keyboard focus holds it. */
export function StudyCarousel({ items, label }: { items: CarouselItem[]; label: string }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const slides = useRef<Animation[]>([]);
  const count = items.length * 2;
  const focused = useRef(false);
  const onScreen = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number; from: number; moved: boolean } | null>(null);
  // Smooth scrolling reads a sideways swipe as a tap and sends a late click.
  // So after any swipe, clicks stay blocked until the next clean tap or key press.
  const blockClicks = useRef(false);

  const cardWidth = () => (trackRef.current!.children[0] as HTMLElement).offsetWidth;
  const offset = () => (Number(slides.current[0]?.currentTime ?? 0) / MS_PER_CARD) * cardWidth();
  const moveTo = (px: number) => {
    const at = (((px / cardWidth()) % count) + count) % count;
    slides.current.forEach((a) => { a.currentTime = at * MS_PER_CARD; });
  };
  const resume = () => {
    const run = onScreen.current && !isMotionPaused() && !focused.current && !drag.current?.moved;
    slides.current.forEach((a) => { if (run) a.play(); else a.pause(); });
  };

  useEffect(() => {
    // Browser animations, not a per-frame script: they keep their pace while the page is busy.
    // Each card slides out on the left, then returns on the right while it is out of view,
    // so nothing on screen is ever swapped and the clips never jump. Percentages are of the card's own width.
    slides.current = Array.from(trackRef.current!.children, (card, i) => card.animate(
      [
        { transform: 'translate3d(0, 0, 0)', offset: 0 },
        { transform: `translate3d(${-(i + 1) * 100}%, 0, 0)`, offset: (i + 1) / count },
        { transform: `translate3d(${(count - i - 1) * 100}%, 0, 0)`, offset: (i + 1) / count },
        { transform: 'translate3d(0, 0, 0)', offset: 1 },
      ],
      { duration: count * MS_PER_CARD, iterations: Infinity },
    ));
    resume();
    const visible = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      resume();
    });
    visible.observe(viewRef.current!);
    const stopListening = onMotionPause(resume);
    return () => { stopListening(); visible.disconnect(); slides.current.forEach((a) => a.cancel()); slides.current = []; };
  }, [count]);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: offset(), moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(e.clientY - d.y) >= DRAG_THRESHOLD) blockClicks.current = true;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      // The row kept moving until now, so start the drag from where it is.
      d.from = offset();
      d.x = e.clientX;
      blockClicks.current = true;
      viewRef.current!.setPointerCapture(e.pointerId);
      resume();
    }
    moveTo(d.from - (e.clientX - d.x));
  };
  const endDrag = () => {
    drag.current = null;
    resume();
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    if (d && !d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG_THRESHOLD) blockClicks.current = false;
    endDrag();
  };
  const onPointerCancel = () => {
    blockClicks.current = true;
    endDrag();
  };
  const onPointerLeave = () => {
    if (!drag.current?.moved) endDrag();
  };

  const onClickCapture = (e: MouseEvent) => {
    if (!blockClicks.current) return;
    e.preventDefault();
    e.stopPropagation();
  };

  // Keyboard: hold still and bring the focused card to the start of the row.
  const onFocus = (e: FocusEvent) => {
    if (!e.target.matches(':focus-visible')) return;
    focused.current = true;
    resume();
    const card = e.target.closest('li');
    if (card && trackRef.current) {
      moveTo(Array.from(trackRef.current.children).indexOf(card) * cardWidth());
    }
  };

  return (
    <div className="vf-carousel" role="group" aria-label={label}>
      <div
        ref={viewRef}
        className="vf-carousel-view"
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
        onKeyDown={() => { blockClicks.current = false; }}
        onFocus={onFocus}
        onBlur={() => { focused.current = false; resume(); }}
      >
        <ul ref={trackRef} className="vf-studies">
          {[false, true].map((copy) => items.map((item) => (
            <li key={`${item.key}-${copy}`} aria-hidden={copy || undefined}>
              <a href={item.href} className="vf-study" draggable={false} tabIndex={copy ? -1 : undefined}>{item.content}</a>
            </li>
          )))}
        </ul>
      </div>
    </div>
  );
}
