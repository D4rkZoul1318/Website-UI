import { usePlayInView } from './playback';

interface TapClipProps {
  src: string;
  poster?: string;
  width: number;
  height: number;
  label: string;
  /** Set inside a viewer, so it plays while the page behind is held still. */
  overlay?: boolean;
  onError?: () => void;
}

/** A clip that plays by itself. Tapping it, or Space when focused, pauses and plays it. */
export function TapClip({ src, poster, width, height, label, overlay = false, onError }: TapClipProps) {
  const { ref, near, held, toggle } = usePlayInView(overlay);
  return (
    <button type="button" className="tap-clip" onClick={toggle} aria-label={`${held ? 'Play' : 'Pause'}: ${label}`}>
      <video
        ref={ref} src={src} poster={near || overlay ? poster : undefined} width={width} height={height}
        style={{ aspectRatio: `${width}/${height}` }} preload={overlay ? 'auto' : 'none'} muted loop playsInline onError={onError}
      />
    </button>
  );
}
