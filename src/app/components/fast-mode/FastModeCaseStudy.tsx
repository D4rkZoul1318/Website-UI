import { useEffect, useState } from 'react';
import { Reveal } from '../camera/Reveal';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Footer } from '../home/Footer';
import { CaseStudyNav, type NavSection } from '../bob-case-study/BobRides';
import { ROUTES } from '../../routes';
import { fastModeIterations } from '../../data/fastModeIterations';
import { Lead } from '../story/Lead';
import { Strip } from '../story/Strip';
import { TapClip } from '../story/TapClip';
import { FastModeRace } from './FastModeRace';

const NAV_SECTIONS: readonly NavSection[] = [
  { id: 'result', title: 'Result', category: 'Overview' },
  { id: 'problem', title: 'Problem', category: 'Overview' },
  { id: 'loaders', title: 'Loaders', category: 'Process' },
  { id: 'race', title: 'The race', category: 'Process' },
  { id: 'booked', title: 'Booked', category: 'Process' },
  { id: 'choosing', title: 'Choosing apps', category: 'Process' },
  { id: 'switching', title: 'Switching', category: 'Process' },
  { id: 'try-it', title: 'Try it', category: 'Outcome' },
  { id: 'motion', title: 'Motion', category: 'Outcome' },
  { id: 'next', title: 'Next tests', category: 'Outcome' },
];

const DARK_SECTION_IDS = new Set(['loaders']);

const chapter = (n: number) => fastModeIterations.filter((i) => i.chapter === n);
const lead = (n: number) => chapter(n).find((i) => i.lead)!;
const titled = (n: number, ...starts: string[]) => chapter(n).filter((i) => starts.some((s) => i.title.startsWith(s)));

const facts = [
  { label: 'Role', value: 'Product Designer' },
  { label: 'Company', value: 'Bob Rides' },
  { label: 'Year', value: '2026' },
  { label: 'Tools', value: 'Figma, Figma motion, Claude (AI-assisted)' },
  { label: 'Status', value: 'Designed for bob 2.0' },
];

const changes = [
  { what: 'Entry easing', before: 'Default ease-out', after: 'cubic-bezier(.23, 1, .32, 1)' },
  { what: 'Lane starts', before: 'Even steps', after: '0.50 s, 0.56 s and 0.64 s' },
  { what: 'Winner pop', before: 'Scale 1.04', after: 'Scale 1.018' },
  { what: 'Row merge', before: '360 ms', after: '280 ms' },
];

function FlowVideo() {
  const [failed, setFailed] = useState(false);
  const label = 'Fast Mode race, ending with a ride booked on Uber';
  return (
    <figure className="fm-video">
      <div className="media-frame">
        {failed
          ? <MediaFallback label={label} ratio="624/1352" />
          : <TapClip src="/videos/fast-mode/flow.mp4" poster="/images/fast-mode/flow.webp" width={624} height={1352} label={label} onError={() => setFailed(true)} />}
      </div>
    </figure>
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
              <Reveal as="p" className="fm-links"><a className="fm-button" href="#try-it">Play the race ↓</a></Reveal>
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
          </div>
        </section>

        <section id="loaders" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal className="story-chapter-copy">
              <h2>Making the wait worth watching</h2>
              <p>A spinner only says wait. A race shows that every app has been asked, and that one of them is about to answer. I tried four ways to show it.</p>
              <p>Lanes became the final race. Slot reels lost because four reels could not fit “Rapido”. It needed six.</p>
            </Reveal>
            <div className="story-row">
              {chapter(2).map((piece) => <Lead key={piece.id} piece={piece} caption />)}
            </div>
          </div>
        </section>

        <section id="race" className="section">
          <div className="wrap-wide">
            <div className="story-chapter is-flipped">
              <Reveal className="story-chapter-copy">
                <h2>No winner until someone wins</h2>
                <p>My first race put a Fastest label on a lane before any app had accepted. Nobody knows who will be first at that point, so I took it off until the last burst.</p>
                <p>Each app also moves with its own rhythm. Uber is steady with a late surge, Ola starts quickly and fades, and Rapido stutters. Identical timing felt mechanical.</p>
              </Reveal>
              <Lead piece={titled(3, 'Race, Uber')[0]} />
            </div>
            <Strip pieces={chapter(3)} label="race versions" />
          </div>
        </section>

        <section id="booked" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal className="story-chapter-copy">
              <h2>The moment it is booked</h2>
              <p>I tried a tick, three flags and a seal. In the final the tick draws first, then the logo takes its place, so you have time to read who won. The glow takes the colour of the app.</p>
            </Reveal>
            <div className="story-row is-trio">
              {titled(4, 'Final').map((piece) => <Lead key={piece.id} piece={piece} caption />)}
            </div>
            <Strip pieces={titled(4, 'Tick', 'Flag', 'Glowing')} label="earlier versions" />
          </div>
        </section>

        <section id="choosing" className="section">
          <div className="wrap-wide">
            <div className="story-chapter">
              <Reveal className="story-chapter-copy">
                <h2>Choosing who races</h2>
                <p>You can leave an app out before the race starts. That small control went through nine styles, from a thin ring to filled dots, app colours, switches and raised knobs.</p>
              </Reveal>
              <Lead piece={lead(5)} />
            </div>
            <Strip pieces={titled(5, 'One app')} label="selectors" />
          </div>
        </section>

        <section id="switching" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal className="story-chapter-copy">
              <h2>Moving into the race</h2>
              <p>If Ola has no driver after 20 seconds, you can slide into Fast Mode or tap a faster ride.</p>
            </Reveal>
            <Strip pieces={chapter(6)} label="clips" />
          </div>
        </section>

        <section id="try-it" className="section bg-paper" aria-label="Try it">
          <div className="wrap-wide fm-try">
            <div className="fm-try-copy">
              <Reveal as="h2">Now race it yourself</Reveal>
              <Reveal as="p">Tap the button and watch who accepts first. The winner can change each time. Tap a row to leave that app out.</Reveal>
            </div>
            <FastModeRace />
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
