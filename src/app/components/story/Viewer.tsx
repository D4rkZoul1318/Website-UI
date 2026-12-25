import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLockPage } from '../camera/useLockPage';
import type { StoryPiece } from './Piece';
import { suspendMotion } from './playback';
import { TapClip } from './TapClip';
import { Icon } from '../Icon';

interface ViewerProps {
  pieces: StoryPiece[];
  index: number;
  label: string;
  onMove: (index: number) => void;
  onClose: () => void;
}

/** One piece at full size, with the rest of its set a key press away. */
export function Viewer({ pieces, index, label, onMove, onClose }: ViewerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const piece = pieces[index];
  const step = (by: number) => onMove((index + by + pieces.length) % pieces.length);
  const keys = useRef({ step, onClose });
  keys.current = { step, onClose };

  useLockPage();

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    suspendMotion(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') keys.current.onClose();
      else if (e.key === 'ArrowRight') keys.current.step(1);
      else if (e.key === 'ArrowLeft') keys.current.step(-1);
      else if (e.key === ' ' && document.activeElement === panelRef.current) {
        e.preventDefault();
        panelRef.current!.querySelector<HTMLElement>('.tap-clip')?.click();
      }
      else if (e.key === 'Tab') {
        const stops = [...panelRef.current!.querySelectorAll<HTMLElement>('button')];
        const first = stops[0], last = stops[stops.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      suspendMotion(false);
      opener?.focus({ preventScroll: true });
    };
  }, []);

  const tall = piece.height / piece.width > 2.4;

  return createPortal(
    <div className="camera-theme story-viewer" onClick={onClose}>
      <div
        ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${label}: ${piece.title}`}
        className="story-viewer-panel" onClick={(e) => e.stopPropagation()}
      >
        <div className={`story-viewer-stage${tall ? ' is-tall' : ''}`} key={piece.id}>
          {piece.kind === 'clip' ? (
            <TapClip overlay src={piece.src} poster={piece.poster} width={piece.width} height={piece.height} label={piece.title} />
          ) : (
            <img src={piece.src} alt={piece.note ? `${piece.title}. ${piece.note}` : piece.title} width={piece.width} height={piece.height} />
          )}
        </div>
        <div className="story-viewer-bar">
          <div className="story-viewer-text" aria-live="polite">
            <p className="story-viewer-title">{piece.title}</p>
            {piece.note && <p>{piece.note}</p>}
          </div>
          <div className="story-viewer-controls">
            {pieces.length > 1 && (
              <>
                <span className="story-count">{index + 1} of {pieces.length}</span>
                <button type="button" className="btn btn--icon" onClick={() => step(-1)} aria-label="Previous"><Icon name="arrow-left" /></button>
                <button type="button" className="btn btn--icon" onClick={() => step(1)} aria-label="Next"><Icon name="arrow-right" /></button>
              </>
            )}
            <button type="button" className="btn" onClick={onClose}><Icon name="close" />Close</button>
          </div>
        </div>
      </div>
    </div>,
    document.getElementById('fixed-ui-root')!
  );
}
