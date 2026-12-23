import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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

/** A carousel: swipe on touch, side arrows elsewhere. The arrows loop at the ends. */
export function MotionRow({ onOpen }: { onOpen: (idea: MotionIdea) => void }) {
  const row = useRef<HTMLUListElement>(null);

  const step = (direction: 1 | -1) => {
    const el = row.current!;
    const last = el.scrollWidth - el.clientWidth;
    const atEnd = direction === 1 ? el.scrollLeft > last - 8 : el.scrollLeft < 8;
    const next = el.scrollLeft + direction * el.clientWidth * 0.7;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: atEnd ? (direction === 1 ? 0 : last) : next, behavior: calm ? 'instant' : 'smooth' });
  };

  return (
    <div className="xp-carousel" role="group" aria-label="Animations">
      <button type="button" className="xp-arrow" aria-label="Previous animations" onClick={() => step(-1)}><ChevronLeft size={22} aria-hidden="true" /></button>
      <ul ref={row} className="xp-motion">
        {MOTION_IDEAS.map((idea) => <MotionTile key={idea.slug} idea={idea} onOpen={() => onOpen(idea)} />)}
      </ul>
      <button type="button" className="xp-arrow xp-arrow--next" aria-label="Next animations" onClick={() => step(1)}><ChevronRight size={22} aria-hidden="true" /></button>
    </div>
  );
}
