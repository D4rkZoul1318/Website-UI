import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useFocusMove } from '../../lib/useFocusMove';
import { gsap } from 'gsap';
import { Icon } from '../Icon';
import { behind, RideCard, RideMap } from './screens';
import './safety.css';

const PEOPLE = ['Amma', 'Rahul', 'Priya', 'Karthik'];

type ShareView = 'ride' | 'sheet' | 'pick' | 'shared';

/** Starts with nobody saved, which is where the first version stopped. */
export function ShareDemo() {
  const [view, setView] = useState<ShareView>('ride');
  const [picked, setPicked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);

  const toggle = (name: string) => setPicked((now) => (now.includes(name) ? now.filter((n) => n !== name) : PEOPLE.filter((n) => n === name || now.includes(n))));
  const save = () => { setSaved(picked); setView('sheet'); };
  const reset = () => { setPicked([]); setSaved([]); setView('ride'); };
  const close = () => setView(view === 'pick' ? 'sheet' : 'ride');
  const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const open = view === 'sheet' || view === 'pick';
  const rootRef = useRef<HTMLElement>(null);
  useFocusMove(rootRef, view, open ? '.sf-sheet' : '.sf-button');
  const names = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(saved);

  return (
    <section ref={rootRef} className="sf sf--ride" aria-label="Share your trip demo">
      <RideMap />
      <div {...behind(open)}>
        <RideCard>
          {view === 'shared'
            ? <button type="button" className="sf-button sf-button--line" onClick={reset}>Start again</button>
            : <button type="button" className="sf-button" onClick={() => setView('sheet')}><Icon name="share" /> Share trip</button>}
        </RideCard>
      </div>
      {view === 'shared' && <div className="sf-toast" role="status">Live trip shared with {names}</div>}

      {open && (
        <div className="sf-scrim" onKeyDown={escape}>
          <div className="sf-sheet" key={view} tabIndex={-1} role="dialog" aria-label={view === 'pick' ? 'Trusted contacts' : 'Share your live trip'}>
            <button type="button" className="sf-close" onClick={close} aria-label={view === 'pick' ? 'Back to sharing' : 'Close'}><Icon name="close" /></button>
            {view === 'sheet' ? (
              <>
                <div className="sf-dialog-title">Share your live trip</div>
                <div className="sf-sub">They can follow your ride on a map until you’re dropped off. No app needed.</div>
                <div className="sf-people">
                  {saved.map((name) => <div className="sf-person" key={name}><span className="sf-avatar">{name[0]}</span><b>{name}</b><i data-on="true"><Icon name="check" /></i></div>)}
                  <button type="button" className="sf-person" onClick={() => setView('pick')}>
                    <span className="sf-avatar"><Icon name="plus" /></span><span><b>Add a trusted contact</b><span>Up to 5 people</span></span>
                  </button>
                </div>
                <button type="button" className="sf-button" disabled={saved.length === 0} onClick={() => setView('shared')}>
                  {saved.length === 0 ? 'Add someone to share' : `Share with ${saved.length} ${saved.length === 1 ? 'contact' : 'contacts'}`}
                </button>
              </>
            ) : (
              <>
                <div className="sf-dialog-title">Trusted contacts</div>
                <div className="sf-sub">They get your live trip when you share it or send a silent alert.</div>
                <div className="sf-people">
                  {PEOPLE.map((name) => (
                    <button type="button" className="sf-person" key={name} aria-pressed={picked.includes(name)} onClick={() => toggle(name)}>
                      <span className="sf-avatar">{name[0]}</span><b>{name}</b><i data-on={picked.includes(name)}><Icon name="check" /></i>
                    </button>
                  ))}
                </div>
                <button type="button" className="sf-button" disabled={picked.length === 0} onClick={save}>
                  {picked.length === 0 ? 'Pick someone' : `Save ${picked.length} ${picked.length === 1 ? 'contact' : 'contacts'}`}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

const ANSWERS = {
  help: 'Opens Get emergency help',
  report: 'Opens the wrong route report',
  ok: 'Back to your ride',
};

/** The ride leaves the usual route, then bob asks. Plays when it is first on screen. */
export function CheckInDemo() {
  const rootRef = useRef<HTMLElement>(null);
  const bikeRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [run, setRun] = useState(0);
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<keyof typeof ANSWERS | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setRun(1); observer.disconnect(); }
    }, { threshold: 0.5 });
    observer.observe(rootRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const path = pathRef.current!;
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    if (run === 0) return;
    const ride = { at: 0 };
    const tween = gsap.to(ride, {
      at: length, duration: 3.2, ease: 'power1.inOut',
      onUpdate: () => {
        const { x, y } = path.getPointAtLength(ride.at);
        bikeRef.current!.setAttribute('transform', `translate(${x} ${y})`);
        path.style.strokeDashoffset = `${length - ride.at}`;
      },
      onComplete: () => setAsking(true),
    });
    return () => { tween.kill(); };
  }, [run]);

  useFocusMove(rootRef, `${answer} ${run}`, answer ? '.sf-button' : '.sf-map-start');

  const reply = (next: keyof typeof ANSWERS) => { setAsking(false); setAnswer(next); };
  const replay = () => { setAnswer(null); setAsking(false); setRun((n) => n + 1); };

  return (
    <section ref={rootRef} className="sf sf--ride" aria-label="Off-route check demo">
      <span className="sf-map-start sr-only" tabIndex={-1}>The ride is on its way</span>
      <RideMap detour bikeRef={bikeRef} pathRef={pathRef} />
      <RideCard>
        {answer && <button type="button" className="sf-button sf-button--line" onClick={replay}>Play it again</button>}
      </RideCard>
      {answer && <div className="sf-toast" role="status">{ANSWERS[answer]}</div>}
      {asking && (
        <div className="sf-scrim sf-scrim--light">
          <div className="sf-sheet">
            <div className="sf-dialog-title" role="status">Are you OK?</div>
            <div className="sf-sub">Your ride has gone off the usual route. Ramesh may be avoiding traffic, but if anything feels wrong, get help now.</div>
            <button type="button" className="sf-button sf-button--red" onClick={() => reply('help')}>Get emergency help</button>
            <button type="button" className="sf-button sf-button--line" onClick={() => reply('report')}>Report wrong route</button>
            <button type="button" className="sf-button sf-button--line" onClick={() => reply('ok')}>I’m OK</button>
          </div>
        </div>
      )}
    </section>
  );
}
