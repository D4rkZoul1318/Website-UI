import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { useFocusMove } from '../../lib/useFocusMove';
import { Icon } from '../Icon';
import { ActiveScreen, behind, DialerScreen, HelpScreen, SlideTrack, callSteps, silentSteps, type HelpKind } from './screens';
import './safety.css';

type Screen = 'help' | 'dialer' | 'active';

const INSET = 6;
/** Far enough along to count, or fast enough to be a flick (px per ms). */
const COMPLETE_AT = 0.8;
const FLICK = 0.6;

function SlideToConfirm({ label, onDone }: { label: string; onDone: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; from: number; x: number; lastX: number; lastTime: number; speed: number } | null>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const range = () => trackRef.current!.clientWidth - knobRef.current!.offsetWidth - INSET * 2;
  const place = (x: number, moving: boolean) => {
    const text = trackRef.current!.querySelector<HTMLElement>('.sf-slide-label')!;
    knobRef.current!.dataset.moving = String(moving);
    knobRef.current!.style.transform = `translateX(${x}px)`;
    text.style.opacity = String(Math.max(0, 1 - (x / range()) * 1.6));
  };

  const finish = useCallback(() => {
    place(range(), false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(onDone, 220);
  }, [onDone]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, from: e.clientX, x: 0, lastX: e.clientX, lastTime: e.timeStamp, speed: 0 };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.x = Math.min(range(), Math.max(0, e.clientX - d.from));
    const elapsed = e.timeStamp - d.lastTime;
    if (elapsed > 0) d.speed = (e.clientX - d.lastX) / elapsed;
    d.lastX = e.clientX;
    d.lastTime = e.timeStamp;
    place(d.x, true);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const share = d.x / range();
    if (e.type === 'pointerup' && (share >= COMPLETE_AT || (share > 0.35 && d.speed > FLICK))) finish();
    else place(0, false);
  };

  // A tap does nothing on purpose. Keyboards and screen readers can't slide, so they confirm directly.
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) finish(); } };
  const click = (e: MouseEvent) => { if (e.detail === 0) finish(); };

  return (
    <SlideTrack label={label} trackRef={trackRef}>
      <button
        ref={knobRef} type="button" className="sf-knob" aria-label={label}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onClick={click}
      ><Icon name="arrow-right" /></button>
    </SlideTrack>
  );
}

/** Choose, slide, and see exactly what happened. Nothing here places a call. */
export function SosDemo() {
  const [kind, setKind] = useState<HelpKind>('call');
  const [screen, setScreen] = useState<Screen>('help');
  const [ending, setEnding] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  useFocusMove(rootRef, `${screen} ${ending}`, ending ? '.sf-dialog .sf-button' : '.sf-title, .sf-screen .sf-label');

  const done = useCallback(() => setScreen(kind === 'call' ? 'dialer' : 'active'), [kind]);
  const end = () => { setEnding(false); setScreen('help'); };

  return (
    <section ref={rootRef} className="sf" aria-label="Emergency help demo">
      <div className="sf-screen" key={screen} {...behind(ending)} data-tone={screen === 'dialer' ? 'plain' : screen}>
        {screen === 'help' && (
          <HelpScreen kind={kind} onKind={setKind}>
            <SlideToConfirm key={kind} label={kind === 'call' ? 'Slide to dial 112' : 'Slide to send silent alert'} onDone={done} />
          </HelpScreen>
        )}
        {screen === 'dialer' && <DialerScreen onCall={() => setScreen('active')} onBack={() => setScreen('active')} />}
        {screen === 'active' && (
          <ActiveScreen kind={kind} steps={kind === 'call' ? callSteps() : silentSteps}>
            <button type="button" className="sf-button sf-button--white" onClick={() => setEnding(true)}>I’m safe, {kind === 'call' ? 'end SOS' : 'end alert'}</button>
          </ActiveScreen>
        )}
      </div>
      {ending && (
        <div className="sf-scrim">
          <div className="sf-dialog" role="alertdialog" aria-label="End emergency mode?">
            <div className="sf-dialog-title">{kind === 'call' ? 'End emergency mode?' : 'End silent alert?'}</div>
            <div className="sf-sub">We’ll text Amma and Rahul that you’re safe and stop sharing your live trip.</div>
            <button type="button" className="sf-button" onClick={end}>Yes, I’m safe</button>
            <button type="button" className="sf-button sf-button--line" onClick={() => setEnding(false)}>Keep it on</button>
          </div>
        </div>
      )}
    </section>
  );
}

/** The same emergency screen with no signal. The switch brings the connection back. */
export function OfflineDemo() {
  const [offline, setOffline] = useState(true);
  return (
    <section className="sf" aria-label="Emergency help without internet, demo">
      <div className="sf-screen" data-tone="active">
        <ActiveScreen kind="call" steps={callSteps(offline)}>
          <div className="sf-notice" key={String(offline)}>{offline ? 'No internet. Dialling 112 still works.' : 'Back online. The SMS has gone out.'}</div>
          <button type="button" className="sf-button sf-button--white" onClick={() => setOffline(!offline)}>{offline ? 'Turn the internet on' : 'Turn the internet off'}</button>
        </ActiveScreen>
      </div>
    </section>
  );
}
