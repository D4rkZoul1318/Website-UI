import { useRef, useState } from 'react';
import { PieceMedia, type StoryPiece } from './Piece';
import { Viewer } from './Viewer';

/** Every version side by side, in the order it was made. Each opens larger.
    With `columns` they share the full width as a grid instead of scrolling. */
export function Strip({ pieces, label, columns }: { pieces: StoryPiece[]; label: string; columns?: 2 | 3 | 4 | 6 }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const move = (direction: number) => {
    const list = listRef.current!;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior });
  };

  return (
    <div className={`story-strip${columns ? ` is-grid is-${columns}-up` : ''}`}>
      <ul ref={listRef}>
        {pieces.map((piece, i) => (
          <li key={piece.id} className={piece.width > piece.height ? 'is-wide' : undefined}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${piece.title}, ${i + 1} of ${pieces.length}`}>
              <span className={`story-thumb${piece.height / piece.width < 2 ? ' is-short' : ''}`}><PieceMedia piece={piece} /></span>
              <span className="story-name">{piece.title}{piece.final && !piece.title.startsWith('Final') && <em> Final</em>}</span>
              {piece.note && <span className="story-note">{piece.note}</span>}
            </button>
          </li>
        ))}
      </ul>
      {!columns && pieces.length > 3 && (
        <div className="story-strip-nav">
          <span className="story-count">{pieces.length} {label}</span>
          <button type="button" className="story-button is-icon" onClick={() => move(-1)} aria-label={`Scroll back through ${label}`}>←</button>
          <button type="button" className="story-button is-icon" onClick={() => move(1)} aria-label={`Scroll on through ${label}`}>→</button>
        </div>
      )}
      {open !== null && <Viewer pieces={pieces} index={open} label={label} onMove={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
