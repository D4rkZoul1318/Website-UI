import { useEffect, useState } from 'react';
import { Reveal } from '../camera/Reveal';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Tool } from '../ToolLogo';
import { Footer } from '../home/Footer';
import { CaseStudyNav, type NavSection } from '../bob-case-study/BobRides';
import { ROUTES } from '../../routes';
import { handleHashLinkClick } from '../../lib/scrollToHash';
import { fastModeIterations } from '../../data/fastModeIterations';
import { Chapter } from '../story/Chapter';
import { TapClip } from '../story/TapClip';
import { FastModeRace } from './FastModeRace';

const NAV_SECTIONS: readonly NavSection[] = [
  { id: 'result', title: 'Result', category: 'Overview' },
  { id: 'problem', title: 'Problem', category: 'Overview' },
  { id: 'loaders', title: 'The wait', category: 'Process' },
  { id: 'race', title: 'The race', category: 'Process' },
  { id: 'booked', title: 'Booked', category: 'Process' },
  { id: 'switching', title: 'Switching', category: 'Process' },
  { id: 'details', title: 'Details', category: 'Outcome' },
  { id: 'next', title: 'Next tests', category: 'Outcome' },
];

const DARK_SECTION_IDS = new Set(['loaders']);

const chapter = (n: number) => fastModeIterations.filter((i) => i.chapter === n);
const piece = (slug: string) => fastModeIterations.find((i) => i.slug === slug)!;

const facts = [
  { label: 'Role', value: 'Product Designer' },
  { label: 'Company', value: 'Bob Rides' },
  { label: 'Year', value: '2026' },
  { label: 'Tools', value: <span className="tool-row"><Tool name="Figma" note="+ motion" /><Tool name="Claude" note="AI-assisted" /></span> },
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
    <figure className="fm-video story-stage">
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

      <main id="main" className="has-mobile-nav fm-page">
        <section id="result" className="section section--tight bg-paper">
          <div className="wrap-wide fm-hero">
            <div className="fm-hero-text">
              <Reveal as="h1">Fast Mode</Reveal>
              <Reveal as="p" className="fm-tagline">One tap. Three apps. One ride.</Reveal>
              <Reveal as="p" className="lede">Fast Mode asks every linked ride app at once and books the first one to accept.</Reveal>
              <Reveal as="p" className="fm-links"><a className="btn btn--solid" href="#race" onClick={(e) => handleHashLinkClick(e, '#race', '')}>Play the race <span aria-hidden="true">↓</span></a></Reveal>
              <Reveal as="p" className="fm-note">The fares, times and drivers on this page are sample data.</Reveal>
            </div>
            <FlowVideo />
          </div>
        </section>

        <section id="problem" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal className="problem-copy fm-problem">
              <h2>Finding the quickest ride takes several apps</h2>
              <p>My goal was to get people the quickest ride from every linked app, in at most two steps, on a screen that feels fast.</p>
            </Reveal>
            <Reveal as="dl" className="fact-list">
              {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </Reveal>
          </div>
        </section>

        <section id="loaders" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Chapter flipped title="Making the wait worth watching" piece={piece('lanes')} versions={chapter(2)}>
              <p>A spinner only says wait. A race shows that every app has been asked, and that one of them is about to answer.</p>
              <p>I tried four ways to show it. Lanes became the final race.</p>
            </Chapter>
          </div>
        </section>

        <section id="race" className="section">
          <div className="wrap-wide">
            <Chapter title="No winner until someone wins" stage={<FastModeRace />} versions={chapter(3)}>
              <p>My first race put a Fastest label on a lane before any app had accepted. Nobody knows who will be first at that point, so I took it off until the last burst.</p>
              <p>Race it yourself: tap the button and watch who accepts first. Tap a row to leave that app out.</p>
            </Chapter>
          </div>
        </section>

        <section id="booked" className="section bg-soft">
          <div className="wrap-wide">
            <Chapter flipped title="The moment it is booked" piece={piece('final-rapido')} versions={chapter(4)}>
              <p>The tick draws first, then the logo takes its place, so you have time to read who won. The glow takes the colour of the app.</p>
            </Chapter>
          </div>
        </section>

        <section id="switching" className="section">
          <div className="wrap-wide">
            <Chapter title="Moving into the race" piece={piece('switch-to-race')} versions={chapter(6)}>
              <p>If Ola has no driver after 20 seconds, you can slide into Fast Mode or tap a faster ride.</p>
            </Chapter>
          </div>
        </section>

        <section id="details" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal as="h2">Smaller details</Reveal>
            <Reveal className="fm-details">
              <details>
                <summary>Choosing who races</summary>
                <p>You can leave an app out before the race starts. That small control went through nine styles, from a thin ring to filled dots, app colours, switches and raised knobs.</p>
              </details>
              <details>
                <summary>How each app moves</summary>
                <p>Uber is steady with a late surge, Ola starts quickly and fades, and Rapido stutters. Identical timing felt mechanical. Each lane dips back about 4 px before a burst.</p>
              </details>
              <details>
                <summary>Motion values I changed</summary>
                <table className="ed fm-changes">
                  <thead><tr><th scope="col">Detail</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
                  <tbody>
                    {changes.map((c) => (
                      <tr key={c.what}><td>{c.what}</td><td data-label="Before">{c.before}</td><td data-label="After">{c.after}</td></tr>
                    ))}
                  </tbody>
                </table>
              </details>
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
            <p className="fm-pair">
              <a className="btn" href={ROUTES.safety}>Next: Safety <span className="arrow" aria-hidden="true">→</span></a>
              <a className="link" href={ROUTES.bobRides}>Back to Bob Rides</a>
            </p>
          </div>
        </section>
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
