import { useState } from 'react';
import { PieceMedia, type StoryPiece } from './Piece';
import { Viewer } from './Viewer';

/** A piece shown large. Opens the viewer, like the ones in a strip. */
export function Lead({ piece, caption }: { piece: StoryPiece; caption?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className="story-lead">
      <button type="button" onClick={() => setOpen(true)} aria-label={`Open ${piece.title}`}>
        <PieceMedia piece={piece} />
      </button>
      {caption && (
        <figcaption>
          <span className="story-name">{piece.title}</span>
          {piece.note && <span className="story-note">{piece.note}</span>}
        </figcaption>
      )}
      {open && <Viewer pieces={[piece]} index={0} label="Fast Mode" onMove={() => {}} onClose={() => setOpen(false)} />}
    </figure>
  );
}
