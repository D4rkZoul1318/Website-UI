import { useEffect, useRef, type VideoHTMLAttributes } from 'react';
import { watchClip } from './playback';

/** A video that plays while it is on screen and obeys the page's pause button. */
export function PlainClip(props: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => watchClip(ref.current!), []);
  return <video ref={ref} preload="metadata" {...props} />;
}
