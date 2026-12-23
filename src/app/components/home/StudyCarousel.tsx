import { useEffect, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import gsap from 'gsap';

const SECONDS_PER_CARD = 6;
const HOVER_RATE = 0.25; // slow enough to click, but still moving
const FRAME = 1 / 30; // 30fps, for this row only; gsap.ticker.fps() would slow the whole site
const DRAG_THRESHOLD = 6;

export type CarouselItem = { key: string; href: string; content: ReactNode };

/** A row of links that keeps moving and loops. Drag or swipe it; hover slows it, keyboard focus holds it. */
export function StudyCarousel({ items, label }: { items: CarouselItem[]; label: string }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const rate = useRef({ value: 1 });
  const focused = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number; from: number; moved: boolean } | null>(null);
  // Smooth scrolling reads a sideways swipe as a tap and sends a late click.
  // So after any swipe, clicks stay blocked until the next clean tap or key press.
  const blockClicks = useRef(false);

  // One full set of cards. The second set is a copy, so jumping back by this much is invisible.
  const place = () => {
    const track = trackRef.current;
    const copy = track?.children[items.length] as HTMLElement | undefined;
    if (!track || !copy) return;
    const loop = copy.offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
    if (loop > 0) offset.current = ((offset.current % loop) + loop) % loop;
    gsap.set(track, { x: -offset.current, force3D: true });
  };

  useEffect(() => {
    let last = 0;
    let due = 0;
    const tick = (time: number) => {
      if (time < due - 0.002) return;
      const elapsed = time - last;
      last = time;
      due = Math.max(due + FRAME, time); // keep to the 30fps grid; never queue up missed frames
      if (focused.current || drag.current) return;
      const card = trackRef.current?.children[0] as HTMLElement | undefined;
      if (!card) return;
      offset.current += (card.offsetWidth / SECONDS_PER_CARD) * rate.current.value * Math.min(elapsed, 0.25);
      place();
    };
    // Only runs while the row is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick);
      last = due = gsap.ticker.time;
      if (entry.isIntersecting) gsap.ticker.add(tick);
    });
    observer.observe(viewRef.current!);
    const speed = rate.current;
    return () => { observer.disconnect(); gsap.ticker.remove(tick); gsap.killTweensOf(speed); };
  }, []);

  const setRate = (value: number) => gsap.to(rate.current, { value, duration: 0.4, overwrite: true });

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: offset.current, moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(e.clientY - d.y) >= DRAG_THRESHOLD) blockClicks.current = true;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      blockClicks.current = true;
      viewRef.current!.setPointerCapture(e.pointerId);
    }
    offset.current = d.from - dx;
    place();
  };
  const endDrag = () => { drag.current = null; };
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
    setRate(1);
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
    const card = e.target.closest('li');
    if (card && trackRef.current) {
      offset.current = card.offsetLeft - (trackRef.current.children[0] as HTMLElement).offsetLeft;
      place();
    }
  };

  return (
    <div className="vf-carousel" role="group" aria-label={label}>
      <div
        ref={viewRef}
        className="vf-carousel-view"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setRate(HOVER_RATE); }}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
        onKeyDown={() => { blockClicks.current = false; }}
        onFocus={onFocus}
        onBlur={() => { focused.current = false; }}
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
