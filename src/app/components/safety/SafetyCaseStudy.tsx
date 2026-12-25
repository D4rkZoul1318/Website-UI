import { NextStudy } from '../camera/NextStudy';
import { useEffect, useState } from 'react';
import { Reveal } from '../camera/Reveal';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Tool } from '../ToolLogo';
import { Footer } from '../home/Footer';
import { CaseStudyNav, type NavSection } from '../bob-case-study/BobRides';
import { ROUTES } from '../../routes';
import { handleHashLinkClick } from '../../lib/scrollToHash';
import { Chapter } from '../story/Chapter';
import type { StoryPiece } from '../story/Piece';
import { TapClip } from '../story/TapClip';
import { CheckInDemo, ShareDemo } from './RideDemos';
import { OfflineDemo, SosDemo } from './SosDemo';
import { Icon } from '../Icon';

const NAV_SECTIONS: readonly NavSection[] = [
  { id: 'result', title: 'Result', category: 'Overview' },
  { id: 'problem', title: 'Problem', category: 'Overview' },
  { id: 'slide', title: 'The slide', category: 'Process' },
  { id: 'share', title: 'Sharing', category: 'Process' },
  { id: 'check-in', title: 'Off route', category: 'Process' },
  { id: 'offline', title: 'No signal', category: 'Process' },
  { id: 'details', title: 'Details', category: 'Outcome' },
  { id: 'next', title: 'Next tests', category: 'Outcome' },
];

const DARK_SECTION_IDS = new Set(['slide']);

const clip = (id: string, title: string, note: string): StoryPiece => ({
  id, title, note, kind: 'clip', width: 624, height: 1352,
  src: `/videos/safety/${id}.mp4`, poster: `/images/safety/${id}.webp`,
});

const entryVersions = [
  clip('list', 'A list of tools', 'Every tool is a row, with 112 first. Easy to scan, and easy to add to.'),
  clip('swipe', 'Swipe in the sheet', 'The swipe to dial 112 sits at the bottom of the sheet, with no extra screen.'),
  clip('hold', 'Hold the button', 'Hold for two seconds to jump straight to emergency help. Let go to cancel.'),
];

const checkInVersions = [
  clip('stopped', 'When the ride stops', 'An earlier version, for a ride that had stopped. No answer in 60 seconds texted your contacts.'),
];

const facts = [
  { label: 'Role', value: 'Product Designer' },
  { label: 'Company', value: 'Bob Rides' },
  { label: 'Year', value: '2026' },
  { label: 'Tools', value: <span className="tool-row"><Tool name="Figma" /><Tool name="Claude" note="AI-assisted" /></span> },
  { label: 'Status', value: 'Designed for bob 2.0' },
];

function HeroClip() {
  const [failed, setFailed] = useState(false);
  const label = 'Sliding to open the dialer with 112, then emergency mode turning on';
  return (
    <figure className="fm-video story-stage">
      <div className="media-frame">
        {failed
          ? <MediaFallback label={label} ratio="624/1352" />
          : <TapClip src="/videos/safety/sos.mp4" poster="/images/safety/sos.webp" width={624} height={1352} label={label} onError={() => setFailed(true)} />}
      </div>
    </figure>
  );
}

export default function SafetyCaseStudy() {
  useEffect(() => { document.title = 'Safety, Sohum Bhatnagar'; }, []);

  return (
    <div className="camera-theme">
      <Nav />
      <CaseStudyNav sections={NAV_SECTIONS} darkSectionIds={DARK_SECTION_IDS} />

      <main id="main" className="has-mobile-nav fm-page">
        <section id="result" className="section section--tight bg-paper">
          <div className="wrap-wide fm-hero">
            <div className="fm-hero-text">
              <Reveal as="h1">Safety</Reveal>
              <Reveal as="p" className="fm-tagline">One choice. One slide. Never by accident.</Reveal>
              <Reveal as="p" className="lede">Help for bob riders while they are on the ride: call 112, tell family, or report what went wrong.</Reveal>
              <Reveal as="p" className="fm-links"><a className="btn btn--solid" href="#slide" onClick={(e) => handleHashLinkClick(e, '#slide', '')}>Try the slide <Icon name="arrow-down" /></a></Reveal>
              <Reveal as="p" className="fm-note">I rebuilt these screens in code from my Figma designs. The names, plate and places are sample data, and nothing here places a call.</Reveal>
            </div>
            <HeroClip />
          </div>
        </section>

        <section id="problem" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal className="problem-copy fm-problem">
              <h2>My first draft left riders at dead ends</h2>
              <p>It had 15 screens, and only 3 buttons went anywhere. Two emergency screens said different things, and the driver and plate changed from one screen to the next.</p>
              <p>I compared it with seven other ride and delivery apps, then rebuilt it around one ride and one way to get help.</p>
            </Reveal>
            <Reveal as="dl" className="fact-list">
              {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </Reveal>
          </div>
        </section>

        <section id="slide" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Chapter flipped title="bob opens the dialer. You place the call." stage={<SosDemo />} versions={entryVersions} versionsTitle="Other ways in I tried">
              <p>bob books rides across other apps. It doesn’t control the drivers or the police, so the screen never says that help is coming.</p>
              <p>You choose, then slide, and your phone’s dialer opens with 112 filled in. There is no countdown, so a stray tap can’t start a call.</p>
              <p>Try it: slide the red button, or pick the silent alert first.</p>
            </Chapter>
          </div>
        </section>

        <section id="share" className="section">
          <div className="wrap-wide">
            <Chapter title="Add someone you trust without leaving the ride" stage={<ShareDemo />}>
              <p>In the first draft, Share trip did nothing, and there was no way to say who should get it.</p>
              <p>Now you can pick people from the same sheet, in the middle of a ride. They follow it on a map and don’t need the app.</p>
            </Chapter>
          </div>
        </section>

        <section id="check-in" className="section bg-soft">
          <div className="wrap-wide">
            <Chapter flipped title="When the route looks wrong, bob asks first" stage={<CheckInDemo />} versions={checkInVersions} versionsTitle="Earlier version">
              <p>A detour is often just traffic, so the message says that before it offers help. There is one question and three answers.</p>
            </Chapter>
          </div>
        </section>

        <section id="offline" className="section">
          <div className="wrap-wide">
            <Chapter title="With no signal, it says what still works" stage={<OfflineDemo />}>
              <p>Dialling 112 doesn’t need the internet, but the text to your family does. The screen says which one is waiting, and sends it when you are back online.</p>
              <p>Every line lists only what has really happened.</p>
            </Chapter>
          </div>
        </section>

        <section id="details" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal as="h2">Smaller details</Reveal>
            <Reveal className="fm-details">
              <details>
                <summary>Something to read out</summary>
                <p>The vehicle, driver and nearest road stay on both emergency screens, so you can read them to the operator.</p>
              </details>
              <details>
                <summary>Problems that aren’t emergencies</summary>
                <p>A wrong route, extra cash or a lost item goes to Help with this ride instead. Each has a short form, and you can follow the report in Activity.</p>
              </details>
              <details>
                <summary>Turning it off</summary>
                <p>Ending emergency mode asks once, then tells your contacts that you are safe and stops sharing the trip.</p>
              </details>
            </Reveal>
          </div>
        </section>

        <section id="next" className="section">
          <div className="wrap-wide">
            <Reveal as="h2">What I would test next</Reveal>
            <Reveal as="ul" className="fm-questions">
              <li>Can you slide with one hand on the back of a bike?</li>
              <li>Do riders understand that they place the call, not bob?</li>
            </Reveal>
            <p className="fm-pair">
              <a className="btn" href={ROUTES.fastMode}><Icon name="arrow-left" /> See Fast Mode</a>
              <a className="link" href={ROUTES.bobRides}>Back to Bob Rides</a>
            </p>
          </div>
        </section>
        <NextStudy name="Rewind" line="A browser music player where every control changes the real sound." href={ROUTES.rewindCaseStudy} image="/images/rewind/player.webp" wide />
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
