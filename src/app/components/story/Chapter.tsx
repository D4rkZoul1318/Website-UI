import { useState, type ReactNode } from 'react';
import { Reveal } from '../camera/Reveal';
import { PieceMedia, type StoryPiece } from './Piece';
import { Viewer } from './Viewer';

interface ChapterProps {
  title: string;
  children: ReactNode;
  /** The one clip on show. Leave out when `stage` is given. */
  piece?: StoryPiece;
  /** Something other than a clip on the stage. */
  stage?: ReactNode;
  /** Every version, oldest first. Kept behind a button. */
  versions: StoryPiece[];
}

/** One idea, one thing to look at. The other versions open on request. */
export function Chapter({ title, children, piece, stage, versions }: ChapterProps) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="story-chapter">
      <Reveal className="story-chapter-copy">
        <h2>{title}</h2>
        {children}
        <button type="button" className="story-button" onClick={() => setOpen(0)}>See all {versions.length} versions</button>
      </Reveal>
      <div className="story-stage">
        {stage}
        {piece && (
          <button type="button" className="story-phone" onClick={() => setOpen(versions.indexOf(piece))} aria-label={`Open ${piece.title}`}>
            <PieceMedia piece={piece} />
          </button>
        )}
      </div>
      {open !== null && <Viewer pieces={versions} index={open} label={title} onMove={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
