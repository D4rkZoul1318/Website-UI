import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import './fast-mode-race.css';

gsap.registerPlugin(CustomEase);
CustomEase.create('fmr-enter', '0.23,1,0.32,1');
CustomEase.create('fmr-move', '0.77,0,0.175,1');

type AppId = 'uber' | 'ola' | 'rapido';
type Phase = 'idle' | 'race' | 'won' | 'booked';

/** One burst: share of the app's race time, how far it reaches (0 to 1), and an optional stall after it. */
interface Burst { share: number; to: number; ease: string; hold?: number }

interface RideApp {
  id: AppId;
  name: string;
  minutes: number;
  fare: number;
  brand: string;
  logo: string;
  bursts: Burst[];
}

const APPS: RideApp[] = [
  {
    // Steady, then a late surge.
    id: 'uber', name: 'Uber', minutes: 2, fare: 98, brand: '#FFFFFF', logo: '/images/fast-mode/logo-uber.webp',
    bursts: [
      { share: 0.64, to: 0.55, ease: 'sine.inOut' },
      { share: 0.36, to: 1, ease: 'power2.in' },
    ],
  },
  {
    // Quick off the line, then fades.
    id: 'ola', name: 'Ola', minutes: 3, fare: 71, brand: '#B5D334', logo: '/images/fast-mode/logo-ola.webp',
    bursts: [
      { share: 0.26, to: 0.44, ease: 'fmr-move' },
      { share: 0.32, to: 0.66, ease: 'fmr-move' },
      { share: 0.42, to: 1, ease: 'none' },
    ],
  },
  {
    // Stop, start, stop, start.
    id: 'rapido', name: 'Rapido', minutes: 5, fare: 63, brand: '#FFC72C', logo: '/images/fast-mode/logo-rapido.webp',
    bursts: [
      { share: 0.18, to: 0.16, ease: 'fmr-move', hold: 0.03 },
      { share: 0.2, to: 0.33, ease: 'fmr-move', hold: 0.05 },
      { share: 0.18, to: 0.46, ease: 'fmr-move', hold: 0.02 },
      { share: 0.22, to: 0.72, ease: 'fmr-move', hold: 0.04 },
      { share: 0.22, to: 1, ease: 'power1.in' },
    ],
  },
];

const MIN_APPS = 2;
const START_AT = 0.04;
const DIP = 0.018;
const START_OFFSETS = [0, 0.06, 0.14];
/** Streaks behind each leading edge: height in the row, length, seconds to cross, first delay. */
const STREAKS = [
  { top: '14%', width: 92, duration: 0.9, delay: 0.25 },
  { top: '56%', width: 64, duration: 0.75, delay: 0.6 },
  { top: '88%', width: 108, duration: 1.05, delay: 0.05 },
];

interface Finisher { id: AppId; time: number }

const appById = (id: AppId) => APPS.find((app) => app.id === id)!;
const toPercent = (progress: number) => (progress - 1) * 100;
const between = (min: number, max: number) => min + Math.random() * (max - min);
const toTenth = (n: number) => Math.round(n * 10) / 10;

/** Decide the finish times up front. The bars are then timed to them, so what you see is the result. */
function drawResult(ids: AppId[], lastWinners: AppId[]): Finisher[] {
  const [a, b] = lastWinners.slice(-2);
  const order = gsap.utils.shuffle([...ids]);
  // Never the same winner three times running.
  if (a && a === b && order[0] === a) order.push(order.shift()!);
  let time = toTenth(between(2.7, 3.1));
  return order.map((id, place) => {
    if (place > 0) time = toTenth(time + between(0.3, 0.6));
    return { id, time };
  });
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Logo({ app }: { app: RideApp }) {
  return (
    <span className={`fmr-logo fmr-logo--${app.id}`}>
      <img src={app.logo} alt="" draggable={false} />
    </span>
  );
}

export function FastModeRace() {
  const [selected, setSelected] = useState<AppId[]>(APPS.map((app) => app.id));
  const [phase, setPhase] = useState<Phase>('idle');
  const [result, setResult] = useState<Finisher[]>([]);
  const [reduced, setReduced] = useState(false);
  const [minimumHint, setMinimumHint] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const rootRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastWinnersRef = useRef<AppId[]>([]);
  const hintId = useId();

  const find = useCallback((selector: string) => gsap.utils.toArray<HTMLElement>(selector, rootRef.current), []);

  /** Stop everything and put every moving part back on the start line. */
  const reset = useCallback(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    gsap.set(find('.fmr-lane'), { xPercent: toPercent(START_AT), autoAlpha: 0 });
    gsap.set(find('.fmr-streak'), { xPercent: 100 });
    gsap.set(find('.fmr-tab'), { x: 0, opacity: 1 });
    gsap.set(find('.fmr-grid'), { autoAlpha: 1 });
    gsap.set(find('.fmr-result'), { autoAlpha: 0 });
  }, [find]);

  useLayoutEffect(() => {
    reset();
    return () => { timelineRef.current?.kill(); };
  }, [reset]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) timelineRef.current?.pause();
      else timelineRef.current?.resume();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const showResult = (tl: gsap.core.Timeline, at: number, still: boolean) => {
    tl.call(() => setPhase('booked'), undefined, at);
    tl.to(find('.fmr-grid'), { autoAlpha: 0, duration: 0.2, ease: 'none' }, at);
    if (still) {
      tl.set(find('.fmr-disc, .fmr-tick, .fmr-tick svg, .fmr-line'), { clearProps: 'all' }, at);
      tl.to(find('.fmr-result'), { autoAlpha: 1, duration: 0.25, ease: 'none' }, at + 0.1);
      return;
    }
    const show = at + 0.2;
    tl.set(find('.fmr-result'), { autoAlpha: 1 }, show);
    tl.fromTo(find('.fmr-disc'), { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'fmr-enter' }, show);
    // Two opposite slides draw the tick from left to right without repainting it.
    tl.fromTo(find('.fmr-tick'), { xPercent: -100 }, { xPercent: 0, duration: 0.45, ease: 'fmr-move' }, show + 0.12);
    tl.fromTo(find('.fmr-tick svg'), { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'fmr-move' }, show + 0.12);
    tl.fromTo(find('.fmr-line'), { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: 'fmr-enter', stagger: 0.06 }, show + 0.35);
  };

  const start = () => {
    reset();
    const still = prefersReducedMotion();
    const finishers = drawResult(selected, lastWinnersRef.current);
    const winner = finishers[0];
    const names = APPS.filter((app) => selected.includes(app.id)).map((app) => app.name).join(', ');

    setReduced(still);
    setResult(finishers);
    setMinimumHint(false);
    setPhase('race');
    setAnnouncement(`Race started: ${names}.`);

    const announceWinner = () => {
      lastWinnersRef.current = [...lastWinnersRef.current.slice(-1), winner.id];
      setAnnouncement(`${appById(winner.id).name} accepted first. Booked on ${appById(winner.id).name}.`);
    };

    const tl = gsap.timeline();
    timelineRef.current = tl;

    if (still) {
      tl.call(announceWinner, undefined, 0.9);
      showResult(tl, 0.9, true);
      if (document.hidden) tl.pause();
      return;
    }

    const offsets = gsap.utils.shuffle(START_OFFSETS.slice(0, finishers.length));
    finishers.forEach(({ id, time }, i) => {
      const row = `.fmr-row[data-app="${id}"]`;
      const lane = find(`${row} .fmr-lane`);
      const offset = offsets[i];
      const total = time - offset;

      tl.to(find(`${row} .fmr-tab`), { x: -3, duration: 0.12, ease: 'sine.out' }, offset);
      tl.to(find(`${row} .fmr-tab`), { opacity: 0, duration: 0.15, ease: 'none' }, offset + 0.12);
      tl.set(lane, { autoAlpha: 1 }, offset);

      let at = offset;
      let from = START_AT;
      appById(id).bursts.forEach(({ share, to, ease, hold = 0 }, n, all) => {
        const last = n === all.length - 1;
        const target = last ? 1 : to * between(0.94, 1.06);
        const length = share * total;
        const dip = Math.min(0.12, length * 0.25);
        tl.to(lane, { xPercent: toPercent(from - DIP), duration: dip, ease: 'sine.out' }, at);
        tl.to(lane, { xPercent: toPercent(target), duration: length - dip - hold * total, ease }, at + dip);
        at += length;
        from = target;
      });

      find(`${row} .fmr-streak`).forEach((streak, n) => {
        const { duration, delay } = STREAKS[n];
        const first = offset + delay;
        tl.fromTo(streak, { xPercent: 100 }, {
          xPercent: -45, duration, ease: 'none', immediateRender: false,
          repeat: Math.max(0, Math.floor((time - first) / duration)),
        }, first);
      });
    });

    // The winner is declared at the exact moment its bar, the first one home, reaches the end.
    tl.call(() => { setPhase('won'); announceWinner(); }, undefined, winner.time);
    showResult(tl, finishers[finishers.length - 1].time + 0.55, false);
    if (document.hidden) tl.pause();
  };

  const cancel = () => {
    timelineRef.current?.kill();
    setPhase('idle');
    setAnnouncement('');
    const tl = gsap.timeline({ onComplete: reset });
    timelineRef.current = tl;
    tl.to(find('.fmr-result'), { autoAlpha: 0, duration: 0.12, ease: 'none' }, 0);
    tl.to(find('.fmr-grid'), { autoAlpha: 1, duration: 0.16, ease: 'none' }, 0);
    tl.to(find('.fmr-lane'), { autoAlpha: 0, duration: 0.16, ease: 'none' }, 0);
    tl.to(find('.fmr-tab'), { x: 0, opacity: 1, duration: 0.2, ease: 'fmr-enter' }, 0.04);
  };

  const toggle = (id: AppId) => {
    const on = selected.includes(id);
    if (on && selected.length <= MIN_APPS) {
      setMinimumHint(true);
      return;
    }
    setMinimumHint(false);
    setSelected(APPS.map((app) => app.id).filter((other) => (other === id ? !on : selected.includes(other))));
  };

  const running = phase === 'race' || phase === 'won';
  const racing = APPS.filter((app) => selected.includes(app.id));
  const fares = racing.map((app) => app.fare);
  const winner = result.length > 0 ? appById(result[0].id) : null;

  let title = 'Starting grid';
  let subtitle = minimumHint ? 'Keep at least two apps in the race.' : 'First to accept wins. Tap an app to skip it.';
  if (phase === 'race') {
    title = `${reduced ? 'Asking' : 'Racing'} ${racing.length} apps…`;
    subtitle = 'First to accept gets you.';
  } else if (phase !== 'idle' && winner) {
    title = `${winner.name} is on the way`;
    subtitle = `Driver ${winner.minutes} min away · ₹${winner.fare} est.`;
  }

  return (
    <section ref={rootRef} className="fmr" data-phase={phase} aria-label="Fast Mode race demo">
      <div className="fmr-card">
        <div className="fmr-grid">
          <div className="fmr-ride">
            <img className="fmr-bike" src="/images/bob-images/Bike.webp" alt="" width={205} height={154} draggable={false} />
            <div className="fmr-ride-text">
              <span className="fmr-ride-name">Bike</span>
              <span className="fmr-ride-fare">Est. ₹{Math.min(...fares)}–{Math.max(...fares)} · Fits 1</span>
              <span className="fmr-ride-meta">
                {racing.length} apps · fastest pickup {Math.min(...racing.map((app) => app.minutes))} min
              </span>
              <span className="fmr-minis">{racing.map((app) => <Logo key={app.id} app={app} />)}</span>
            </div>
          </div>

          <div className="fmr-heading">
            <div key={title} className="fmr-title">{title}</div>
            <div key={subtitle} id={hintId} className="fmr-subtitle">{subtitle}</div>
          </div>

          <div className="fmr-rows">
            {APPS.map((app) => {
              const on = selected.includes(app.id);
              const won = phase !== 'idle' && phase !== 'race' && winner?.id === app.id;
              const lost = phase !== 'idle' && phase !== 'race' && !won;
              return (
                <button
                  key={app.id}
                  type="button"
                  className="fmr-row"
                  data-app={app.id}
                  data-state={!on ? 'off' : won ? 'won' : lost ? 'lost' : 'on'}
                  style={{ '--brand': app.brand } as CSSProperties}
                  aria-pressed={on}
                  aria-describedby={hintId}
                  disabled={phase !== 'idle'}
                  onClick={() => toggle(app.id)}
                >
                  <span className="fmr-track" aria-hidden="true">
                    <span className="fmr-lane">
                      <span className="fmr-fill">
                        <span className="fmr-streaks">
                          {STREAKS.map((streak) => (
                            <span key={streak.top} className="fmr-streak" style={{ top: streak.top }}>
                              <span style={{ width: streak.width }} />
                            </span>
                          ))}
                        </span>
                      </span>
                    </span>
                    <span className="fmr-tab" />
                  </span>
                  <span className="fmr-row-content">
                    <span className="fmr-chip"><Logo app={app} /></span>
                    <span className="fmr-row-text">
                      <span className="fmr-row-name">
                        {app.name}
                        {won && <span className="fmr-badge">P1 · Won</span>}
                      </span>
                      <span className="fmr-row-meta">{on ? `${app.minutes} min away` : 'Not racing'}</span>
                    </span>
                    <span className="fmr-row-fare">₹{app.fare}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="fmr-result">
          {winner && (
            <>
              <span className="fmr-disc" aria-hidden="true">
                <span className="fmr-tick">
                  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 34 27 45 49 21" />
                  </svg>
                </span>
              </span>
              <div className="fmr-line fmr-booked">Booked on {winner.name}</div>
              <div className="fmr-line fmr-booked-meta">
                {winner.name} accepted first. Your rider is {winner.minutes} min away.
              </div>
              <ol className="fmr-line fmr-times">
                {result.map(({ id, time }, place) => (
                  <li key={id} className="fmr-time" data-first={place === 0 || undefined}>
                    {place === 0 && <span className="fmr-p1">P1</span>}
                    <Logo app={appById(id)} />
                    <span className="fmr-sr">{appById(id).name}</span>
                    {/* No bars ran with reduced motion, so there are no times to report. */}
                    {!reduced && <span>{time.toFixed(1)}s</span>}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>

      <button type="button" className="fmr-action" data-kind={running ? 'cancel' : 'race'} onClick={running ? cancel : start}>
        {running ? 'Cancel' : phase === 'booked' ? 'Race again' : `Race ${racing.length} apps for a Bike`}
      </button>
      <div className="fmr-note">Sample fares and times.</div>
      <div className="fmr-sr" role="status" aria-live="polite">{announcement}</div>
    </section>
  );
}
