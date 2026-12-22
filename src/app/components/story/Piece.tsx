import { useState } from 'react';
import { MediaFallback } from '../camera/MediaFallback';
import { usePlayInView } from './playback';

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
