import { useEffect, useRef, useState } from 'react';
import { PlainClip } from '../story/PlainClip';
import { createPortal } from 'react-dom';
import { Reveal } from '../camera/Reveal';
import { CountUp } from '../camera/CountUp';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Tool } from '../ToolLogo';
import { Footer } from '../home/Footer';
import LineSidebar from '../LineSidebar';
import { handleHashLinkClick, scrollToSection } from '../../lib/scrollToHash';
import { ROUTES } from '../../routes';

export function CaseImage({ src, alt, ratio }: { src: string; alt: string; ratio?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={alt} ratio={ratio} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" style={ratio ? { aspectRatio: ratio } : undefined} onError={() => setFailed(true)} />;
}

export type NavSection = { id: string; title: string; category: string };

const NAV_SECTIONS: NavSection[] = [
  { id: 'result', title: 'Overview', category: 'Overview' },
  { id: 'problem', title: 'Problem', category: 'Process' },
  { id: 'decisions', title: 'Decisions', category: 'Process' },
  { id: 'final-screens', title: 'Screens', category: 'Outcome' },
];

// Sections rendered with the bg-dark/band treatment — used to flip the
// side-nav rail's numerals/line to a light palette while scrolled over them.
const DARK_SECTION_IDS = new Set(['final-screens']);

function useActiveSection(sections: readonly NavSection[]) {
  const [active, setActive] = useState<string>(sections[0]?.id ?? '');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);
  return active;
}

/** True once the footer rises to the rail. The footer is dark and isn't a
 * section, so the rail would sit unreadable on top of its links. */
function useAtFooter() {
  const [atFooter, setAtFooter] = useState(false);
  useEffect(() => {
    const footer = document.getElementById('contact');
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting), { rootMargin: '0px 0px -20% 0px' });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  return atFooter;
}

// Mobile section bar plus the desktop rail. Shared with the Fast Mode page.
// Pass a module-level `sections` array: a new one each render re-observes.
export function CaseStudyNav({ sections, darkSectionIds }: { sections: readonly NavSection[]; darkSectionIds: ReadonlySet<string> }) {
  const activeSection = useActiveSection(sections);
  const barRef = useRef<HTMLElement>(null);
  // Keep the current tab in view. Scrolls the bar only, never the page.
  useEffect(() => {
    const bar = barRef.current;
    const tab = bar?.querySelector<HTMLElement>('[aria-current]');
    if (bar && tab) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [activeSection]);
  const atFooter = useAtFooter();
  // Maps the first index of each new category to its heading, for
  // LineSidebar to render as a divider.
  const headings = sections.reduce<Record<number, string>>((acc, s, i) => {
    if (i === 0 || s.category !== sections[i - 1].category) acc[i] = s.category;
    return acc;
  }, {});

  return createPortal(
    <>
      <nav
        ref={barRef}
        aria-label="Case study sections"
        className={`mobile-nav-fallback${atFooter ? ' is-away' : ''}`}
        style={{
          position: 'fixed', top: 63, left: 0, right: 0, zIndex: 8,
          gap: 'var(--space-4)', overflowX: 'auto',
          padding: 'var(--space-2) var(--space-6)',
          background: 'rgba(226, 224, 220, 0.97)', borderBottom: '1px solid var(--line-soft)',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => handleHashLinkClick(e, `#${s.id}`, '')}
            aria-current={activeSection === s.id ? 'true' : undefined}
            style={{
              flex: '0 0 auto', display: 'inline-flex', alignItems: 'center',
              padding: '13px 6px',
              fontSize: 14,
              textDecoration: 'none', whiteSpace: 'nowrap',
              color: activeSection === s.id ? 'var(--accent-text)' : 'var(--ink-faint)',
              fontWeight: activeSection === s.id ? 700 : 500,
            }}
          >
            {s.title}
          </a>
        ))}
      </nav>

      <LineSidebar
        className={atFooter ? 'is-away' : ''}
        items={sections.map((s) => s.title)}
        headings={headings}
        accentColor="var(--ls-accent)"
        textColor="var(--ls-text)"
        markerColor="var(--ls-marker)"
        headingColor="var(--ls-text)"
        darkSectionIds={darkSectionIds}
        showIndex
        showMarker
        proximityRadius={60}
        maxShift={14}
        falloff="smooth"
        markerLength={20}
        markerGap={0}
        tickScale={0.44}
        scaleTick
        itemGap={4}
        fontSize={0.75}
        smoothing={220}
        activeIndex={sections.findIndex((s) => s.id === activeSection)}
        onItemClick={(index) => {
          scrollToSection(sections[index].id);
          history.pushState(null, '', `#${sections[index].id}`);
        }}
      />
    </>,
    document.getElementById('fixed-ui-root')!
  );
}

const facts = [
  { label: 'Role', value: 'Product Designer' },
  { label: 'Dates', value: 'Freelance Sep 2025 to Sep 2026, full-time since Sep 2026' },
  { label: 'Scope', value: 'Individual: design and research' },
  { label: 'Icon tools', value: <span className="tool-row"><Tool name="Figma" /><Tool name="Maya" /><Tool name="Photoshop" /><span>+ AI</span></span> },
];

const decisions = [
  { name: 'Full-colour 3D, not flat 2D', why: 'Most ride apps used flat silhouettes. Bob needed to stand apart.' },
  { name: 'Facing right, not left', why: 'Right reads as ready to go. It meant redrawing and retesting every vehicle.' },
  { name: 'Recognisable, not photoreal', why: 'Knowing the vehicle instantly matters more than realism.' },
  { name: 'Muted colours, not bright ones', why: 'One set stays equally clear in light and dark themes.' },
];

const finalScreens = [
  { name: 'home', label: 'Home', alt: 'Bob home screen with a search bar, recent rides, and bike, auto and cab icons' },
  { name: 'rides', label: 'Compare rides', alt: 'Available rides list comparing bike, auto and cab prices' },
  { name: 'finding', label: 'Find a ride', alt: 'Finding your ride sheet with a progress bar, fare and trip details' },
];

export default function BobRides() {
  useEffect(() => { document.title = 'Bob Rides, Sohum Bhatnagar'; }, []);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);

  return (
    <div className="camera-theme">
      <Nav />
      <CaseStudyNav sections={NAV_SECTIONS} darkSectionIds={DARK_SECTION_IDS} />

      <main id="main" className="has-mobile-nav fm-page">
        <section id="result" className="section bg-paper bob-result">
          <div className="wrap-wide">
            <Reveal as="h1">Bob Rides</Reveal>
            <Reveal as="p" className="lede">A 3D vehicle icon set and dark-mode interface for an app that brings Uber, Ola and Rapido together.</Reveal>
            <Reveal variant="scale" className="icons-row" style={{ marginTop: 'var(--space-7)' }}>
              <div className="icon-cell"><CaseImage src="/images/bob-images/Car.webp" alt="3D cab icon" ratio="205/154" /><span>Cab</span></div>
              <div className="icon-cell"><CaseImage src="/images/bob-images/Bike.webp" alt="3D bike icon" ratio="205/154" /><span>Bike</span></div>
              <div className="icon-cell"><CaseImage src="/images/bob-images/Auto.webp" alt="3D auto-rickshaw icon" ratio="205/154" /><span>Auto</span></div>
            </Reveal>
            <Reveal as="dl" className="fact-list is-four">
              {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </Reveal>
          </div>
        </section>

        <section id="problem" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal as="h2">Three apps, one decision, every time</Reveal>
            <div className="problem-composition">
              <Reveal className="problem-copy">
                <p>Riders switch between apps to compare prices, and most of those apps show vehicles as flat silhouettes. Bob needed icons that stood apart and still read at tab-bar size.</p>
                <p style={{ marginTop: 'var(--space-4)' }}>I interviewed about 20–30 frequent riders, including friends, family and college students, and compared Uber, Ola, Rapido and Namma Yatri.</p>
              </Reveal>
              <Reveal variant="scale" className="spec-plate">
                <div className="spec-row"><span className="spec-label">Apps users open before booking a ride</span><CountUp target={3} suffix="+" className="spec-value" /></div>
                <div className="spec-row"><span className="spec-label">Minimum icon size for tab navigation</span><CountUp target={24} suffix="px" className="spec-value" /></div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="decisions" className="section bg-paper">
          <div className="wrap-wide">
            <Reveal as="h2">Vehicles you recognise at a glance</Reveal>
            <div className="bob-decisions">
              <Reveal className="media-frame">
                <CaseImage src="/images/bob-images/sketches.webp" alt="Pencil sketches of cars, bikes and autos above three hand-drawn phone wireframes" ratio="1760/1907" />
              </Reveal>
              <Reveal>
                <dl>
                  {decisions.map((d) => <div key={d.name}><dt>{d.name}</dt><dd>{d.why}</dd></div>)}
                </dl>
                <a className="link" href="https://www.figma.com/design/6doJgq0YhHNlCkv7mLwwLy/bob-UI-Sohum?node-id=732-1630" target="_blank" rel="noopener noreferrer">View icon versions in Figma <span className="arrow" aria-hidden="true">↗</span></a>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="final-screens" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal as="h2">From choosing a ride to finding one</Reveal>
            <Reveal as="p" className="lede">Riders tried it in the TestFlight beta first. Then it went live.</Reveal>
            <div className="bob-screens">
              <Reveal as="figure">
                <div className="story-cell">{heroVideoFailed ? (
                  <MediaFallback label="Bob app walkthrough" ratio="354/774" />
                ) : (
                  <PlainClip
                    src="/videos/bob-rides-preview.mp4"
                    loop muted playsInline
                    aria-label="Bob app walkthrough"
                    onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 1.25; }}
                    onError={() => setHeroVideoFailed(true)}
                  />
                )}</div>
                <figcaption>In motion</figcaption>
              </Reveal>
              {finalScreens.map((f) => (
                <Reveal as="figure" key={f.name}>
                  <div className="story-cell"><CaseImage src={`/images/bob-images/screen-${f.name}.webp`} alt={f.alt} ratio="354/774" /></div>
                  <figcaption>{f.label}</figcaption>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--tight bg-paper" aria-labelledby="next-fast-mode">
          <div className="wrap-wide"><div className="fm-next">
            <a href={ROUTES.fastMode} className="media-frame fm-next-media" tabIndex={-1} aria-hidden="true">
              <CaseImage src="/images/fast-mode/flow.webp" alt="" ratio="624/1352" />
            </a>
            <div>
              <h2 id="next-fast-mode">Next: Fast Mode</h2>
              <p className="lede">I turned the wait for a ride into a race between apps.</p>
              <a className="btn" href={ROUTES.fastMode}>View case study <span className="arrow" aria-hidden="true">→</span></a>
            </div>
          </div></div>
        </section>
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
