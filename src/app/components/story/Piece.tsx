import { useState } from 'react';
import { MediaFallback } from '../camera/MediaFallback';
import { setMotionPaused, useMotionPaused, usePlayInView } from './playback';

export type StoryPiece = {
  id: string;
  title: string;
  note?: string;
  kind: 'still' | 'clip';
  src: string;
  poster?: string;
  width: number;
  height: number;
  final?: boolean;
};

export function PieceMedia({ piece }: { piece: StoryPiece }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={piece.title} ratio={`${piece.width}/${piece.height}`} />;
  if (piece.kind === 'clip') return <InViewClip piece={piece} onError={() => setFailed(true)} />;
  return <img src={piece.src} alt="" width={piece.width} height={piece.height} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

function InViewClip({ piece, onError }: { piece: StoryPiece; onError: () => void }) {
  const { ref, near } = usePlayInView();
  return (
    <video
      ref={ref} src={piece.src} poster={near ? piece.poster : undefined} width={piece.width} height={piece.height}
      style={{ aspectRatio: `${piece.width}/${piece.height}` }}
      preload="none" muted loop playsInline onError={onError}
    />
  );
}

export function MotionToggle() {
  const paused = useMotionPaused();
  return (
    <button type="button" className="story-button" onClick={() => setMotionPaused(!paused)}>
      <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M2 1l9 5-9 5z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
      </svg>
      {paused ? 'Play motion' : 'Pause motion'}
    </button>
  );
}
