import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { MotionIdea, MotionVersion } from '../data/motionIdeas';
import { CozyRoadPlayer } from './CozyRoadPlayer';
import { Reveal } from './camera/Reveal';
import { TapClip } from './story/TapClip';
import { useLockPage } from './camera/useLockPage';
import { Icon } from './Icon';

function VersionClip({ version, count }: { version: MotionVersion; count: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <div className="motion-stage">
        {failed
          ? <p className="bench-note" role="alert">The clip didn’t load.</p>
          : <TapClip overlay src={version.src} poster={version.poster} width={version.width} height={version.height} label={version.title} onError={() => setFailed(true)} />}
      </div>
      <div className="motion-about">
        <p><b>{version.title}</b> {version.note}</p>
        <span className="motion-count">{count}</span>
      </div>
    </>
  );
}

/** An idea opened from its tile, with every version of it a tap or arrow key away. */
export function MotionPanel({ idea, onClose }: { idea: MotionIdea; onClose: () => void }) {
  const panelRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(idea.opensAt);
  const { versions } = idea;
  const version = versions[at];
  const count = `${at + 1} of ${versions.length}`;

  useLockPage();

  // Focus goes into the panel, and back to the tile on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const strip = stripRef.current!;
    const thumb = strip.children[at] as HTMLElement;
    strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
  }, [at]);

  // On document, so Escape still works after a click on something unfocusable.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      const focused = document.activeElement;
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(focused instanceof HTMLInputElement)) {
        const step = e.key === 'ArrowRight' ? 1 : -1;
        setAt((n) => Math.min(Math.max(n + step, 0), versions.length - 1));
        return;
      }
      const panel = panelRef.current;
      // Space pauses and plays, unless a control with its own use for it has focus.
      if (e.key === ' ' && focused === panel) {
        e.preventDefault();
        panel?.querySelector<HTMLElement>('.tap-clip')?.click();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const stops = Array.from(panel.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)'));
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (!panel.contains(focused) || (e.shiftKey ? focused === first || focused === panel : focused === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, versions.length]);

  return createPortal(
    <div className="explore-live-overlay motion-overlay" onClick={onClose}>
      <Reveal
        ref={panelRef}
        variant="scale"
        className="live-tile motion-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="motion-title"
        tabIndex={-1}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        {version.slug === 'cozy-road-santa'
          ? <CozyRoadPlayer count={count} />
          : <VersionClip key={version.slug} version={version} count={count} />}

        <div ref={stripRef} className="motion-strip" role="group" aria-label="Versions, oldest first">
          {versions.map((v, i) => (
            <button key={v.slug} type="button" aria-pressed={i === at} aria-label={v.title} onClick={() => setAt(i)}>
              <img src={v.poster} alt="" width={v.width} height={v.height} loading="lazy" />
            </button>
          ))}
        </div>

        <div className="live-unit__bar">
          <span id="motion-title">{idea.title}</span>
          <button className="btn btn--small" onClick={onClose} type="button" aria-label={`Close ${idea.title}`}><Icon name="close" />Close</button>
        </div>
      </Reveal>
    </div>,
    document.getElementById('fixed-ui-root')!
  );
}
