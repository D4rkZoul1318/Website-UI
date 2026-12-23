import { useEffect, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import gsap from 'gsap';

const SECONDS_PER_CARD = 6;
const FRAME = 1 / 30; // 30fps, for this row only; gsap.ticker.fps() would slow the whole site
const DRAG_THRESHOLD = 6;

export type CarouselItem = { key: string; href: string; content: ReactNode };

/** A row of links that keeps moving and loops. Drag or swipe it; keyboard focus holds it. */
export function StudyCarousel({ items, label }: { items: CarouselItem[]; label: string }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const size = useRef({ card: 0, loop: 0 });
  const focused = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number; from: number; moved: boolean } | null>(null);
  // Smooth scrolling reads a sideways swipe as a tap and sends a late click.
  // So after any swipe, clicks stay blocked until the next clean tap or key press.
  const blockClicks = useRef(false);

  const place = () => {
    const { loop } = size.current;
    if (loop > 0) offset.current = ((offset.current % loop) + loop) % loop;
    gsap.set(trackRef.current, { x: -offset.current, force3D: true });
  };

  useEffect(() => {
    const view = viewRef.current!;
    const [first, copy] = [0, items.length].map((i) => trackRef.current!.children[i] as HTMLElement);
    let step = 0;
    const measure = () => {
      // One full set of cards. The second set is a copy, so jumping back by this much is invisible.
      size.current = { card: first.offsetWidth, loop: copy.offsetLeft - first.offsetLeft };
      // The same whole number of screen pixels every frame: uneven steps read as stutter.
      const dpr = window.devicePixelRatio || 1;
      step = Math.max(1, Math.round((size.current.card / SECONDS_PER_CARD) * FRAME * dpr)) / dpr;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(view);
    measure();

    let due = 0;
    const tick = (time: number) => {
      if (time < due - 0.004) return;
      // Keep to the 30fps beat. After a hitch, start a new beat instead of rushing to catch up.
      due = time - due > FRAME / 2 ? time + FRAME : due + FRAME;
      if (focused.current || drag.current) return;
      offset.current += step;
      place();
    };
    // Only runs while the row is on screen.
    const visible = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick);
      due = gsap.ticker.time;
      if (entry.isIntersecting) gsap.ticker.add(tick);
    });
    visible.observe(view);
    return () => { resize.disconnect(); visible.disconnect(); gsap.ticker.remove(tick); };
  }, [items.length]);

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
