import { useEffect, useRef, useState } from 'react';
import { Reveal, staggerDelay } from '../camera/Reveal';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Footer } from '../home/Footer';
import { CaseImage, CaseStudyNav, type NavSection } from '../bob-case-study/BobRides';
import { ROUTES } from '../../routes';
import { FastModeRace } from './FastModeRace';

const NAV_SECTIONS: readonly NavSection[] = [
  { id: 'result', title: 'Result', category: 'Overview' },
  { id: 'facts', title: 'Facts', category: 'Overview' },
  { id: 'problem', title: 'Problem', category: 'Overview' },
  { id: 'try-it', title: 'Try it', category: 'Process' },
  { id: 'decisions', title: 'Decisions', category: 'Process' },
  { id: 'explorations', title: 'Explorations', category: 'Process' },
  { id: 'motion', title: 'Motion', category: 'Process' },
  { id: 'next', title: 'Next tests', category: 'Outcome' },
];

const DARK_SECTION_IDS = new Set(['decisions']);

const facts = [
  { label: 'Role', value: 'Product Designer' },
  { label: 'Company', value: 'Bob Rides' },
  { label: 'Year', value: '2026' },
  { label: 'Tools', value: 'Figma, Figma motion, Claude (AI-assisted)' },
  { label: 'Status', value: 'Designed for bob 2.0' },
];

const decisions = [
  {
    name: 'Make the wait the experience',
    options: 'Show a spinner while the apps answer, or show the search itself.',
    choice: 'The search became a race between apps.',
    why: 'A spinner only says wait. A race shows that every app has been asked, and that one of them is about to answer.',
  },
  {
    name: 'No “Fastest” label until the race is decided',
    options: 'Mark one app as fastest at the start, or wait for the result.',
    choice: 'No app gets a label on its lane until it wins.',
    why: 'Before an app accepts, nobody knows who will be first. Naming a winner early would be dishonest.',
  },
  {
    name: 'Each app moves with its own rhythm',
    options: 'Give all three lanes the same timing, or give each one its own.',
    choice: 'Uber is steady with a late surge. Ola starts quickly, then fades. Rapido is stuttery.',
    why: 'Identical timing felt mechanical.',
  },
];

const explorations = [
  { id: 'lights', name: 'Lights out', chosen: false, line: 'Five red lights come on one by one. Then a red tile shows which app is ahead.' },
  { id: 'dial', name: 'Rev dial', chosen: false, line: 'A needle sweeps around a red dial while the pickup time drops.' },
  { id: 'reels', name: 'Slot reels', chosen: false, line: 'Letters spin until they spell the app. Four reels could not fit “Rapido”. It needed six.' },
  { id: 'lanes', name: 'Lanes', chosen: true, line: 'Each app gets its own lane. I dropped diagonal stripes for continuous streaks.' },
];

const changes = [
  { what: 'Entry easing', before: 'Default ease-out', after: 'cubic-bezier(.23, 1, .32, 1)' },
  { what: 'Lane starts', before: 'Even steps', after: '0.50 s, 0.56 s and 0.64 s' },
  { what: 'Winner pop', before: 'Scale 1.04', after: 'Scale 1.018' },
  { what: 'Row merge', before: '360 ms', after: '280 ms' },
];

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface PhoneVideoProps {
  name: string;
  label: string;
  width: number;
  height: number;
  /** Whether it should be playing now. The parent decides. */
  playing: boolean;
  onToggle: () => void;
  /** The browser refused to autoplay, for example in low power mode. */
  onBlocked: () => void;
  onVisible: (visible: boolean) => void;
  children?: React.ReactNode;
}

function PhoneVideo({ name, label, width, height, playing, onToggle, onBlocked, onVisible, children }: PhoneVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const callbacks = useRef({ onBlocked, onVisible });
  callbacks.current = { onBlocked, onVisible };

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => callbacks.current.onVisible(entry.isIntersecting),
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!playing) {
      video.pause();
      return;
    }
    video.play().catch((error: DOMException) => {
      if (error.name === 'NotAllowedError') callbacks.current.onBlocked();
    });
  }, [playing]);

  return (
    <figure className="fm-video">
      <div className="media-frame">
        {failed ? (
          <MediaFallback label={label} ratio={`${width}/${height}`} />
        ) : (
          <video
            ref={ref}
            src={`/videos/fast-mode/${name}.mp4`}
            poster={`/images/fast-mode/${name}.webp`}
            width={width}
            height={height}
            style={{ aspectRatio: `${width}/${height}` }}
            muted
            playsInline
            loop
            preload="none"
            aria-label={label}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      {!failed && (
        <button type="button" className="fm-button" onClick={onToggle} aria-label={`${playing ? 'Pause' : 'Play'}: ${label}`}>
          <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}
          </svg>
          {playing ? 'Pause' : 'Play'}
        </button>
      )}
      {children}
    </figure>
  );
}

function FlowVideo() {
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [visible, setVisible] = useState(false);
  const playing = visible && !paused;
  return (
    <PhoneVideo
      name="flow"
      label="Fast Mode race, ending with a ride booked on Uber"
      width={624}
      height={1352}
      playing={playing}
      onToggle={() => setPaused(playing)}
      onBlocked={() => setPaused(true)}
      onVisible={setVisible}
    />
  );
}

/** One video plays at a time: the one last picked while it is on screen,
 * otherwise the first one on screen. */
function Explorations() {
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [picked, setPicked] = useState<string | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const current = picked && visible[picked] ? picked : explorations.find((e) => visible[e.id])?.id;
  const playingId = paused ? undefined : current;

  return (
    <div className="fm-explorations">
      {explorations.map((e) => (
        <PhoneVideo
          key={e.id}
          name={e.id}
          label={`${e.name} loader`}
          width={480}
          height={1036}
          playing={playingId === e.id}
          onToggle={() => {
            setPaused(playingId === e.id);
            setPicked(e.id);
          }}
          onBlocked={() => setPaused(true)}
          onVisible={(v) => setVisible((prev) => ({ ...prev, [e.id]: v }))}
        >
          <figcaption>
            <h3>{e.name}</h3>
            <p className={`fm-status${e.chosen ? ' fm-status--chosen' : ''}`}>{e.chosen ? 'Became the final race' : 'Not chosen'}</p>
            <p className="fm-line">{e.line}</p>
          </figcaption>
        </PhoneVideo>
      ))}
    </div>
  );
}

export default function FastModeCaseStudy() {
  useEffect(() => { document.title = 'Fast Mode, Sohum Bhatnagar'; }, []);

  return (
    <div className="camera-theme">
      <Nav />
      <CaseStudyNav sections={NAV_SECTIONS} darkSectionIds={DARK_SECTION_IDS} />

      <main className="has-mobile-nav fm-page">
        <section id="result" className="section section--tight bg-paper">
          <div className="wrap-wide fm-hero">
            <div className="fm-hero-text">
              <Reveal as="h1">Fast Mode</Reveal>
              <Reveal as="p" className="fm-tagline">One tap. Three apps. One ride.</Reveal>
              <Reveal as="p" className="lede">Fast Mode asks every linked ride app at once and books the first one to accept.</Reveal>
              <Reveal as="p" className="fm-note">The fares, times and drivers on this page are sample data.</Reveal>
            </div>
            <FlowVideo />
          </div>
        </section>

        <section id="facts" className="section section--tight bg-soft">
          <div className="wrap-wide">
            <Reveal as="h2">Facts</Reveal>
            <Reveal as="dl" className="fact-list">
              {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </Reveal>
          </div>
        </section>

        <section id="problem" className="section">
          <div className="wrap-wide fm-problem">
            <Reveal className="problem-copy">
              <h2>Finding the quickest ride takes several apps</h2>
              <p style={{ marginTop: 'var(--space-4)' }}>People open several ride apps to find the quickest ride.</p>
              <p>My goal was to get them the quickest ride from every linked app, in at most two steps, on a screen that feels fast.</p>
            </Reveal>
            <Reveal as="figure">
              <div className="media-frame"><CaseImage src="/images/fast-mode/start.webp" alt="Fast Mode as the race starts: Uber, Ola and Rapido in three lanes with pickup times and fares" ratio="624/1352" /></div>
              <figcaption>The race starts after one tap.</figcaption>
            </Reveal>
          </div>
        </section>

        <section id="try-it" className="section bg-paper" aria-label="Try it">
          <div className="wrap-wide fm-try">
            <div className="fm-try-copy">
              <Reveal as="h2">Try it</Reveal>
              <Reveal as="p">Tap the button and watch who accepts first. The winner can change each time. Tap a row to leave that app out.</Reveal>
            </div>
            <FastModeRace />
          </div>
        </section>

        <section id="decisions" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal as="h2">Three decisions</Reveal>
            <div className="feature-grid">
              {decisions.map((d, i) => (
                <Reveal key={d.name} variant="scale" delay={staggerDelay(i)} className="spec-plate fm-decision">
                  <h3>{d.name}</h3>
                  <dl>
                    <dt>Options</dt><dd>{d.options}</dd>
                    <dt>Choice</dt><dd>{d.choice}</dd>
                    <dt>Why</dt><dd>{d.why}</dd>
                  </dl>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="explorations" className="section bg-paper">
          <div className="wrap-wide">
            <Reveal as="h2">Four loaders I tried</Reveal>
            <Explorations />
          </div>
        </section>

        <section id="motion" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal as="h2">Motion details I changed</Reveal>
            <Reveal>
              <table className="ed fm-changes">
                <thead><tr><th scope="col">Detail</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
                <tbody>
                  {changes.map((c) => (
                    <tr key={c.what}><td>{c.what}</td><td data-label="Before">{c.before}</td><td data-label="After">{c.after}</td></tr>
                  ))}
                </tbody>
              </table>
              <ul className="fm-also">
                <li>Each lane dips back about 4 px before a burst.</li>
                <li>Cancel works during the race.</li>
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="next" className="section">
          <div className="wrap-wide">
            <Reveal as="h2">What I would test next</Reveal>
            <Reveal as="ul" className="fm-questions">
              <li>Does the race make the wait feel shorter?</li>
              <li>Do riders understand why the winner is not always the cheapest?</li>
            </Reveal>
            <a className="fm-button" href={ROUTES.bobRides}>← Back to Bob Rides</a>
          </div>
        </section>
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
