import { useEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

const SPEED = 16; // px per second
const DRAG_THRESHOLD = 6;
// Smooth scrolling reads a sideways swipe as a tap and sends a late click, so clicks stay blocked this long after a drag.
const CLICK_BLOCK_MS = 400;

export type CarouselItem = { key: string; href: string; content: ReactNode };

/** A row of links that keeps moving and loops. Drag or swipe it, or pause it. Starts paused for reduced motion. */
export function StudyCarousel({ items, label }: { items: CarouselItem[]; label: string }) {
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const held = useRef({ hover: false, focus: false });
  const drag = useRef<{ id: number; x: number; from: number; moved: boolean } | null>(null);
  const lastDragAt = useRef(-Infinity);

  // One full set of cards. The second set is a copy, so jumping back by this much is invisible.
  const place = () => {
    const track = trackRef.current;
    const copy = track?.children[items.length] as HTMLElement | undefined;
    if (!track || !copy) return;
    const loop = copy.offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
    if (loop > 0) offset.current = ((offset.current % loop) + loop) % loop;
    track.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
  };

  useEffect(() => {
    if (paused) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (!held.current.hover && !held.current.focus && !drag.current) {
        offset.current += SPEED * seconds;
        place();
      }
      frame = requestAnimationFrame(tick);
    };
    // Only runs while the row is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(viewRef.current!);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [paused]);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, from: offset.current, moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      viewRef.current!.setPointerCapture(e.pointerId);
    }
    lastDragAt.current = performance.now();
    offset.current = d.from - dx;
    place();
  };
  const endDrag = () => {
    if (drag.current?.moved) lastDragAt.current = performance.now();
    drag.current = null;
  };
  const onPointerLeave = () => {
    held.current.hover = false;
    if (!drag.current?.moved) endDrag();
  };

  const onClickCapture = (e: MouseEvent) => {
    if (performance.now() - lastDragAt.current > CLICK_BLOCK_MS) return;
    e.preventDefault();
    e.stopPropagation();
  };

  // Keyboard: hold still and bring the focused card to the start of the row.
  const onFocus = (e: FocusEvent) => {
    if (!e.target.matches(':focus-visible')) return;
    held.current.focus = true;
    const card = e.target.closest('li');
    if (card && trackRef.current) {
      offset.current = card.offsetLeft - (trackRef.current.children[0] as HTMLElement).offsetLeft;
      place();
    }
  };

  return (
    <div className="vf-carousel" role="group" aria-label={label}>
      <button type="button" className="btn vf-carousel-toggle" onClick={() => setPaused((p) => !p)}>
        {paused ? 'Play' : 'Pause'}<span className="sr-only"> moving case studies</span>
      </button>
      <div
        ref={viewRef}
        className="vf-carousel-view"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') held.current.hover = true; }}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onFocus={onFocus}
        onBlur={() => { held.current.focus = false; }}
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
