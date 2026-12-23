import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { Reveal, staggerDelay } from '../camera/Reveal';
import { CountUp } from '../camera/CountUp';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Footer } from '../home/Footer';
import LineSidebar from '../LineSidebar';
import { ROUTES } from '../../routes';

export function CaseImage({ src, alt, ratio }: { src: string; alt: string; ratio?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={alt} ratio={ratio} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" style={ratio ? { aspectRatio: ratio } : undefined} onError={() => setFailed(true)} />;
}

// Anchor links don't work under ScrollSmoother: it fixes #smooth-wrapper in
// place and drives scroll entirely through a transform on #smooth-content,
// so the browser's native hash-jump (which tries to move window.scrollY)
// has nothing to act on. Route section links through the smoother's own
// scrollTo instead, with a top offset so content doesn't land under the
// fixed Nav bar.
function scrollToSection(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  e.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTo(target, true, 'top top+=80');
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  history.pushState(null, '', `#${id}`);
}

export type NavSection = { id: string; title: string; category: string };

const NAV_SECTIONS = [
  { id: 'result', num: '01', title: 'Result', category: 'Overview' },
  { id: 'facts', num: '02', title: 'Facts', category: 'Overview' },
  { id: 'problem', num: '03', title: 'Problem', category: 'Process' },
  { id: 'decisions', num: '04', title: 'Decisions', category: 'Process' },
  { id: 'rejected', num: '05', title: 'Rejected', category: 'Process' },
  { id: 'final-screens', num: '06', title: 'Final screens', category: 'Outcome' },
  { id: 'validation', num: '07', title: 'Validation', category: 'Outcome' },
] as const;

// Sections rendered with the bg-dark/band treatment — used to flip the
// side-nav rail's numerals/line to a light palette while scrolled over them.
const DARK_SECTION_IDS = new Set(['decisions', 'final-screens']);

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

// Mobile section bar plus the desktop rail. Shared with the Fast Mode page.
// Pass a module-level `sections` array: a new one each render re-observes.
export function CaseStudyNav({ sections, darkSectionIds }: { sections: readonly NavSection[]; darkSectionIds: ReadonlySet<string> }) {
  const activeSection = useActiveSection(sections);
  const navOnDark = darkSectionIds.has(activeSection);
  // Maps the first index of each new category to its heading, for
  // LineSidebar to render as a divider.
  const headings = sections.reduce<Record<number, string>>((acc, s, i) => {
    if (i === 0 || s.category !== sections[i - 1].category) acc[i] = s.category;
    return acc;
  }, {});

  return createPortal(
    <>
      <nav
        aria-label="Case study sections"
        className="mobile-nav-fallback"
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
            onClick={(e) => scrollToSection(e, s.id)}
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
        items={sections.map((s) => s.title)}
        headings={headings}
        accentColor={navOnDark ? '#ff6f68' : 'var(--accent-text)'}
        textColor={navOnDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(26, 26, 26, 0.7)'}
        markerColor={navOnDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(26, 26, 26, 0.15)'}
        headingColor={navOnDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(26, 26, 26, 0.7)'}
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
          const target = document.getElementById(sections[index].id);
          if (!target) return;
          const smoother = ScrollSmoother.get();
          if (smoother) smoother.scrollTo(target, true, 'top top+=80');
          else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.pushState(null, '', `#${sections[index].id}`);
        }}
      />
    </>,
    document.getElementById('fixed-ui-root')!
  );
}

const decisions = [
  {
    name: 'Vehicle direction: left-facing to isometric right-facing',
    tradeoff: 'Took noticeably longer to iterate. Every vehicle had to be redrawn and retested until the new direction read clearly.',
    whyItWon: 'Facing right reads as forward motion, a vehicle ready to go, which fit the booking moment better than a static left-facing silhouette.',
  },
  {
    name: 'Vehicle choice: recognizable over realistic',
    tradeoff: "Traded some visual realism for recognizability. The vehicle shapes aren't as photoreal as they could be.",
    whyItWon: 'Instant recognition mattered more than photorealism. Users identify the vehicle type without a second thought.',
  },
  {
    name: 'Color system built for both light and dark',
    tradeoff: 'Ruled out bright, saturated colors to keep the set uniform across both themes.',
    whyItWon: 'The icons stay equally legible in both modes, so switching themes never costs clarity.',
  },
];

const facts = [
  { label: 'Role', value: 'Product Designer' },
  { label: 'Dates', value: 'Freelance Sep 2025 to Sep 2026, full-time since Sep 2026' },
  { label: 'Status', value: 'In production' },
  { label: 'Scope', value: 'Individual: design and research' },
  { label: 'Location', value: 'Bengaluru' },
  { label: 'Icon pipeline', value: 'Figma, Maya, Photoshop, AI' },
];

const rejected = [
  { name: 'Flat 2D isometric icons', why: 'The first production generation. The set moved to full-colour 3D with cast shadows.' },
  { name: 'Left-facing vehicles', why: 'Read as static. Facing right reads as forward motion, a vehicle ready to go.' },
  { name: 'Photoreal shapes', why: 'Recognising the vehicle instantly mattered more than realism.' },
  { name: 'Bright, saturated colours', why: 'They would not have stayed uniform across light and dark themes.' },
];

const finalScreens = [
  { name: 'home-screen-1', label: 'Home', alt: 'Annotated Bob Rides home screen: location, search, recent rides and the bike, auto and cab icons' },
  { name: 'home-screen-2', label: 'Ride selection', alt: 'Annotated available rides list comparing bike, auto and cab options with prices' },
  { name: 'home-screen-3', label: 'Finding a ride', alt: 'Annotated finding-your-ride sheet with progress bar, fare and trip details' },
];

export default function BobRides() {
  useEffect(() => { document.title = 'Bob Rides, Sohum Bhatnagar'; }, []);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);

  return (
    <div className="camera-theme">
      <Nav />
      <CaseStudyNav sections={NAV_SECTIONS} darkSectionIds={DARK_SECTION_IDS} />

      <main className="has-mobile-nav">
        <section id="result" className="section bg-paper bob-result">
          <div className="wrap-wide">
            <Reveal as="h1">Bob Rides</Reveal>
            <Reveal as="p" className="lede">Designing a 3D vehicle icon system and dark-mode UI for a taxi aggregator that consolidates Uber, Ola, and Rapido into one app.</Reveal>
            <Reveal variant="scale" className="icons-row" style={{ marginTop: 'var(--space-7)' }}>
              <div className="icon-cell"><CaseImage src="/images/bob-images/Car.webp" alt="3D cab icon" ratio="205/154" /><span>Cab</span></div>
              <div className="icon-cell"><CaseImage src="/images/bob-images/Bike.webp" alt="3D bike icon" ratio="205/154" /><span>Bike</span></div>
              <div className="icon-cell"><CaseImage src="/images/bob-images/Auto.webp" alt="3D auto-rickshaw icon" ratio="205/154" /><span>Auto</span></div>
            </Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-6)' }}>
              <p>A ground-up 3D vehicle icon system designed specifically for Bob Rides, replacing flat 2D silhouettes across the booking flow.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>I also designed <a className="link link--inline" href={ROUTES.fastMode}>Fast Mode</a> for bob 2.0, a way to ask every linked app for a ride at once.</p>
            </Reveal>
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
          <div className="wrap-wide">
            <Reveal as="h2">Three apps, one decision, every time</Reveal>
            <div className="problem-composition">
              <Reveal className="problem-copy">
                <p>Ride-hailing apps in India (Uber, Rapido, Ola, Namma Yatri) mostly used flat vehicle silhouettes when I compared them. Users switch between 3 apps to compare prices, adding friction to every ride decision. Bob Rides needed a visual identity strong enough to stand apart, while keeping icons legible at 24px in a dark-mode-native interface.</p>
                <p style={{ marginTop: 'var(--space-4)' }}>I interviewed approximately 20–30 frequent riders, including friends, family members, and college students, and compared booking flows, pricing and vehicle icons across four competing apps.</p>
              </Reveal>
              <Reveal variant="scale" className="spec-plate">
                <div className="spec-row"><span className="spec-label">Apps users open before booking a ride</span><CountUp target={3} suffix="+" className="spec-value" /></div>
                <div className="spec-row"><span className="spec-label">Minimum icon size for tab navigation</span><CountUp target={24} suffix="px" className="spec-value" /></div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="decisions" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal as="h2">Three decisions that shaped the system</Reveal>
            <div className="feature-grid">
              {decisions.map((d, i) => (
                <Reveal key={d.name} variant="scale" delay={staggerDelay(i)} className="spec-plate" style={{ padding: 'var(--space-5)' }}>
                  <h3 style={{ color: 'var(--ink)', fontSize: '1.1rem', fontWeight: 700 }}>{d.name}</h3>
                  <span className="meta-label" style={{ marginTop: 'var(--space-5)' }}>The tradeoff</span>
                  <p style={{ color: 'var(--ink-soft)', lineHeight: 1.6 }}>{d.tradeoff}</p>
                  <span className="meta-label" style={{ marginTop: 'var(--space-4)' }}>Why it won</span>
                  <p style={{ color: 'var(--ink-soft)', lineHeight: 1.6 }}>{d.whyItWon}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="rejected" className="section bg-paper">
          <div className="wrap-wide">
            <Reveal as="h2">Sketches and what I rejected</Reveal>
            <div className="bob-rejected">
              <Reveal variant="rotate" className="media-frame">
                <CaseImage src="/images/bob-images/sketches.webp" alt="Pencil sketches of cars, bikes and autos above three hand-drawn phone wireframes" ratio="1760/1907" />
              </Reveal>
              <Reveal>
                <dl>
                  {rejected.map((r) => <div key={r.name}><dt>{r.name}</dt><dd>{r.why}</dd></div>)}
                </dl>
                <a className="link" href="https://www.figma.com/design/6doJgq0YhHNlCkv7mLwwLy/bob-UI-Sohum?node-id=732-1630" target="_blank" rel="noopener noreferrer">View icon versions in Figma <span className="arrow" aria-hidden="true">↗</span></a>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="final-screens" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal as="h2">Final screens</Reveal>
            <div className="bob-final">
              <Reveal className="media-frame hero-video-frame" style={{ background: 'var(--screen-bg)', borderColor: 'rgba(244,243,240,0.16)' }}>
                {heroVideoFailed ? (
                  <MediaFallback label="BOB Rides app walkthrough" ratio="416/816" />
                ) : (
                  <video
                    autoPlay loop muted playsInline
                    width={416} height={816}
                    aria-label="BOB Rides app walkthrough"
                    onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 1.25; }}
                    onError={() => setHeroVideoFailed(true)}
                  >
                    <source src="/videos/bob-rides-preview.mp4" type="video/mp4" />
                  </video>
                )}
              </Reveal>
              <div className="bob-final-screens">
                {finalScreens.map((f) => (
                  <Reveal as="figure" key={f.name}>
                    <div className="media-frame"><CaseImage src={`/images/bob-images/major-screens-${f.name}.webp`} alt={f.alt} ratio="1120/843" /></div>
                    <figcaption>{f.label}</figcaption>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="validation" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal as="h2">Validation</Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-5)' }}>
              <p>The redesigned icon system and interface were released through the application's TestFlight beta programme before being promoted to production. Riders used it in the beta first, ahead of the production release.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>After the beta, the redesigned experience was promoted to the live product.</p>
            </Reveal>
          </div>
        </section>

        <section className="section section--tight bg-paper" aria-labelledby="next-fast-mode">
          <div className="wrap-wide fm-next">
            <a href={ROUTES.fastMode} className="media-frame fm-next-media" tabIndex={-1} aria-hidden="true">
              <CaseImage src="/images/fast-mode/flow.webp" alt="" ratio="624/1352" />
            </a>
            <div>
              <h2 id="next-fast-mode">Next: Fast Mode</h2>
              <p className="lede">One tap. Three apps. One ride. I turned the wait for a ride into a race between apps.</p>
              <a className="btn" href={ROUTES.fastMode}>Open the Fast Mode case study <span className="arrow" aria-hidden="true">→</span></a>
            </div>
          </div>
        </section>
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
