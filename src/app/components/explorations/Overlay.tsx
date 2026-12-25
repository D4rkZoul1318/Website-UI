import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HolographicCard } from '../HolographicCard';
import { useLockPage } from '../camera/useLockPage';
import type { Piece } from '../../data/explorations';
import { Icon } from '../Icon';

export type LiveKind = 'rewind' | 'octopus';

/** A dialog over the page: takes focus, closes on Escape, and gives focus back.
 * Portaled because anything inside #root sits in ScrollSmoother's transform. */
function Overlay({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLockPage();

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overlay = ref.current!;
    // Everything behind the dialog is out of reach while it is open.
    const behind = [document.getElementById('root')!, document.querySelector('.skip-link')!, ...Array.from(overlay.parentElement!.children)]
      .filter((el) => el !== overlay && !el.hasAttribute('inert'));
    behind.forEach((el) => el.setAttribute('inert', ''));
    overlay.focus({ preventScroll: true });
    return () => {
      behind.forEach((el) => el.removeAttribute('inert'));
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return createPortal(
    <div ref={ref} className={className} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onClick={onClose}>
      {children}
    </div>,
    document.getElementById('fixed-ui-root')!
  );
}

/** Scales a fixed-size child down to fit the box around it. HolographicCard is
 * always 393x852 and places its parts relative to itself, so it scales whole. */
function FitToFrame({ width, height, children }: { width: number; height: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      const { width: cw, height: ch } = entry.contentRect;
      if (cw && ch) setScale(Math.min(cw / width, ch / height, 1));
    });
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, [width, height]);

  return (
    <div ref={ref} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width, height, flexShrink: 0, transform: `scale(${scale})` }}>{children}</div>
    </div>
  );
}

/** A blocked or slow site fires no error, so give up waiting after 8 seconds. */
function RewindFrame({ label }: { label: string }) {
  const [state, setState] = useState<'loading' | 'loaded' | 'late'>('loading');
  useEffect(() => {
    const id = setTimeout(() => setState((s) => (s === 'loading' ? 'late' : s)), 8000);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <iframe src="https://rewind-it.vercel.app" title={label} allow="autoplay" className="live-tile__iframe" onLoad={() => setState('loaded')} style={{ opacity: state === 'loaded' ? 1 : 0 }} />
      {state !== 'loaded' && (
        <div className="live-unit__status" role="status">
          {state === 'late' ? (
            <>
              <span>Rewind didn&rsquo;t respond</span>
              <a className="link" href="https://rewind-it.vercel.app" target="_blank" rel="noopener noreferrer">Open full screen instead<Icon name="arrow-up-right" /></a>
            </>
          ) : <span>Loading Rewind…</span>}
        </div>
      )}
    </>
  );
}

export function LiveViewer({ kind, onClose }: { kind: LiveKind; onClose: () => void }) {
  const label = kind === 'rewind' ? 'Rewind, live prototype' : 'Octopus holographic card';
  return (
    <Overlay label={label} className="explore-live-overlay" onClose={onClose}>
      <div className="live-tile" onClick={(e) => e.stopPropagation()}>
        <div className={`live-tile__stage live-tile__stage--${kind === 'rewind' ? 'wide' : 'card'}`}>
          {kind === 'rewind'
            ? <RewindFrame label={label} />
            : <FitToFrame width={393} height={852}><HolographicCard /></FitToFrame>}
        </div>
        <div className="live-unit__bar">
          <span>{label}</span>
          <button className="btn btn--small" onClick={onClose} type="button"><Icon name="close" />Close</button>
        </div>
      </div>
    </Overlay>
  );
}

export function ImageViewer({ piece, onClose }: { piece: Piece; onClose: () => void }) {
  return (
    <Overlay label={piece.title} className={`explore-lightbox${piece.long ? ` explore-lightbox--${piece.long}` : ''}`} onClose={onClose}>
      {/* Long artwork scrolls, so the frame takes focus for the arrow keys. */}
      <div className="explore-lightbox__frame" tabIndex={piece.long ? 0 : undefined} role={piece.long ? 'region' : undefined} aria-label={piece.long ? `${piece.title}, scrollable` : undefined} onClick={(e) => { if (piece.long) e.stopPropagation(); }}>
        <img src={piece.full ?? piece.img} alt={piece.title} onClick={(e) => e.stopPropagation()} />
      </div>
      <button type="button" className="btn btn--icon" onClick={onClose} aria-label={`Close ${piece.title}`}><Icon name="close" /></button>
    </Overlay>
  );
}
