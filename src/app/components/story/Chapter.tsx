import { useRef, useState, type ReactNode } from 'react';
import { Reveal } from '../camera/Reveal';
import { PieceMedia, type StoryPiece } from './Piece';
import { Viewer } from './Viewer';
import { Icon } from '../Icon';

interface ChapterProps {
  title: string;
  children: ReactNode;
  /** The large clip. Leave out when `stage` is given. */
  piece?: StoryPiece;
  /** Something other than a clip on the stage. */
  stage?: ReactNode;
  /** Every version, oldest first. The large one is left out of the row below. */
  versions?: StoryPiece[];
  /** Names the row of versions when the usual heading doesn't fit. */
  versionsTitle?: string;
  /** Puts the stage on the left on wide screens. */
  flipped?: boolean;
}

/** One idea and one large clip, with the other versions side by side underneath. */
export function Chapter({ title, children, piece, stage, versions = [], versionsTitle, flipped }: ChapterProps) {
  const [open, setOpen] = useState<number | null>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const others = versions.filter((v) => v !== piece);
  // A single version sits beside its own note, in the same two halves as the chapter.
  const lone = others.length === 1 ? others[0] : null;

  const move = (direction: number) => {
    const row = rowRef.current!;
    row.scrollBy({ left: direction * row.clientWidth, behavior: 'smooth' });
  };

  return (
    <>
      <div className={`story-chapter${flipped ? ' is-flipped' : ''}`}>
        <Reveal className="story-chapter-copy">
          <h2>{title}</h2>
          {children}
        </Reveal>
        <div className="story-stage">
          {stage}
          {piece && (
            <button type="button" className="story-phone" onClick={() => setOpen(versions.indexOf(piece))} aria-label={`Open ${piece.title}`}>
              <PieceMedia piece={piece} />
            </button>
          )}
        </div>
      </div>

      {others.length > 0 && <div className={`story-versions${lone ? ' is-lone' : ''}${lone && flipped ? ' is-flipped' : ''}`}>
        <div className="story-versions-head">
          <h3>{versionsTitle ?? (piece ? 'Other versions' : 'Versions')}</h3>
          {lone && <p><b>{lone.title}.</b> {lone.note}</p>}
          {others.length > 3 && (
            <div className="story-versions-nav">
              <button type="button" className="btn btn--icon" onClick={() => move(-1)} aria-label="Earlier versions"><Icon name="arrow-left" /></button>
              <button type="button" className="btn btn--icon" onClick={() => move(1)} aria-label="Later versions"><Icon name="arrow-right" /></button>
            </div>
          )}
        </div>
        <ul ref={rowRef}>
          {others.map((version) => (
            <li key={version.id}>
              <button type="button" onClick={() => setOpen(versions.indexOf(version))} aria-label={`Open ${version.title}`}>
                <span className="story-cell"><span className={`story-thumb${version.height / version.width < 2 ? ' is-short' : ''}`}><PieceMedia piece={version} /></span></span>
                {!lone && <span className="story-name">{version.title}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>}

      {open !== null && <Viewer pieces={versions} index={open} label={title} onMove={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
