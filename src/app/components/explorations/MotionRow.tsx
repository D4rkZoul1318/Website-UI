import { useEffect, useRef, useState } from 'react';
import { MOTION_IDEAS } from '../../data/motionIdeas';
import type { MotionIdea } from '../../data/motionIdeas';
import { usePlayInView } from '../story/playback';

function MotionTile({ idea, onOpen }: { idea: MotionIdea; onOpen: () => void }) {
  const { ref, near } = usePlayInView();
  return (
    <li>
      <button type="button" className="xp-card" onClick={onOpen}>
        <span className="xp-screen" style={{ aspectRatio: idea.ratio }}>
          <video
            ref={ref} src={near ? `/motion/tiles/${idea.slug}.mp4#t=${idea.start}` : undefined}
            poster={`/motion/tiles/${idea.slug}.webp`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
          />
        </span>
        <span className="xp-title">{idea.title}</span>
        <span className="xp-note">{idea.caption}</span>
      </button>
    </li>
  );
}

/** One row that scrolls sideways: swipe on touch, arrows or trackpad elsewhere. */
export function MotionRow({ onOpen }: { onOpen: (idea: MotionIdea) => void }) {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current!;
    const measure = () => {
      const start = el.scrollLeft < 8;
      const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setEnds((was) => (was.start === start && was.end === end ? was : { start, end }));
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', measure); ro.disconnect(); };
  }, []);

  const step = (direction: number) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.current!.scrollBy({ left: direction * row.current!.clientWidth * 0.8, behavior: calm ? 'instant' : 'smooth' });
  };

  return (
    <>
      <div className="xp-arrows">
        <button type="button" aria-label="Previous animations" aria-disabled={ends.start} onClick={() => step(-1)}>←</button>
        <button type="button" aria-label="More animations" aria-disabled={ends.end} onClick={() => step(1)}>→</button>
      </div>
      <ul ref={row} className="xp-motion">
        {MOTION_IDEAS.map((idea) => <MotionTile key={idea.slug} idea={idea} onOpen={() => onOpen(idea)} />)}
      </ul>
    </>
  );
}
