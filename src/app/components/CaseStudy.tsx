import { NextStudy } from './camera/NextStudy';
import { ROUTES } from '../routes';
import { useEffect, useRef, useState } from 'react';
import { Reveal, staggerDelay } from './camera/Reveal';
import { MediaFallback } from './camera/MediaFallback';
import { Nav } from './home/Nav';
import { Tool } from './ToolLogo';
import { Footer } from './home/Footer';
import { CaseStudyNav, type NavSection } from './bob-case-study/BobRides';
import { Icon } from './Icon';

function CompareImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={alt} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

const NAV_SECTIONS: NavSection[] = [
  { id: 'hero', title: 'Overview', category: 'Overview' },
  { id: 'the-problem', title: 'Problem', category: 'Research' },
  { id: 'understanding-the-failure', title: 'Research', category: 'Research' },
  { id: 'key-research-findings', title: 'Findings', category: 'Research' },
  { id: 'competitive-analysis', title: 'References', category: 'Research' },
  { id: 'before-after', title: 'Compare', category: 'Design' },
  { id: 'decisions', title: 'Decisions', category: 'Design' },
  { id: 'the-redesign', title: 'Redesign', category: 'Outcome' },
  { id: 'what-changed', title: 'Results', category: 'Outcome' },
  { id: 'concept-validation', title: 'Feedback', category: 'Outcome' },
  { id: 'reflection', title: 'Next', category: 'Outcome' },
];

const DARK_SECTION_IDS = new Set(['before-after']);

const facts = [
  { label: 'Type', value: 'UI/UX redesign' },
  { label: 'Context', value: 'Self-initiated' },
  { label: 'Year', value: '2025' },
  { label: 'Scope', value: 'Individual: research and design' },
  { label: 'Location', value: 'Bengaluru' },
  { label: 'Stage', value: 'Post-graduation, no formal supervisor' },
  { label: 'Tools', value: <span className="tool-row"><Tool name="Figma" /><Tool name="Figma" note="Make" /></span> },
];

const researchCards = [
  { eyebrow: 'Personal Observation', title: 'Marks were filed under exams and fees', body: 'As a direct user of UUCMS, navigation patterns and failure states were documented through repeated use. Initial attempts to locate the marks card required navigating through multiple misleading subsections. Results were filed under exam and fee categories with no logical grouping.' },
  { eyebrow: 'User Interviews', title: 'Classmates had to help each other', body: 'Conversations with classmates revealed a consistent pattern. Students less familiar with technology could not navigate independently. Digitally fluent students resorted to phone calls with peers to navigate together. When a digital tool requires human assistance for a primary task, the tool has failed.' },
  { eyebrow: 'Heuristic Evaluation', title: 'No feedback, no back button, and breadcrumbs that didn’t help', body: "The portal was evaluated against Nielsen's 10 Usability Heuristics. Critical violations found: no system feedback, admin-centric labelling, zero back navigation, hover flyouts requiring pixel-precise interaction, and breadcrumbs that did little to show you where you were." },
];

const keyFindings = [
  { num: '01', observation: "Students searched for information according to their academic goals rather than the university's administrative categories.", opportunity: 'Reorganise navigation around student tasks instead of backend structure.' },
  { num: '02', observation: 'Students frequently relied on classmates when attempting to complete common academic tasks.', opportunity: 'Reduce navigation complexity and improve information discoverability.' },
  { num: '03', observation: 'Users regularly lost their place because the portal lacked navigation context and clear wayfinding.', opportunity: 'Introduce breadcrumbs, active navigation states and consistent page hierarchy.' },
  { num: '04', observation: 'Important academic information was buried beneath multiple navigation levels.', opportunity: 'Surface high-priority information directly on the dashboard.' },
];

const competitiveRows = [
  { platform: 'Manipal University Portal', observation: 'Calendar highlights upcoming exams on dashboard', influence: 'Inspired Updates + Calendar section' },
  { platform: 'Google Classroom', observation: 'Card-based layout for course information', influence: 'Informed Results and Payments card layout' },
  { platform: 'Notion', observation: 'Minimal clean sidebar with clear hierarchy', influence: 'Influenced sidebar navigation structure' },
  { platform: 'Dribbble Portals', observation: 'Multiple features on one page without clutter when spaced correctly', influence: 'Validated information-dense dashboard approach' },
];

const decisions = [
  { num: '01', title: 'Menus named after what students want to do', body: 'The original portal organised information around administrative categories: Academics, Exam, Reports. Students think in goals: I want to see my marks, I want to pay my fee. Most of the menu was renamed to match what students want to do, not how the backend is built.' },
  { num: '02', title: 'The answers students need most come first', body: 'The dashboard surfaces the most critical information immediately: current SGPA, payment status, upcoming events. Detail is accessible on demand. Students get answers in seconds without being overwhelmed by the full system complexity.' },
  { num: '03', title: 'You always know where you are', body: 'The old portal had no back button, and its breadcrumbs didn’t help much. In the redesign, the sidebar shows which section you’re in, and inner pages have breadcrumbs that take you back.' },
];

const outcomeSlides = [
  { src: '/images/redesigned-dashboard.webp', alt: 'Redesigned Dashboard', caption: 'Simplified navigation with clear hierarchy and quick access to key student actions' },
  { src: '/images/results.webp', alt: 'Redesigned results page', caption: 'Results page: every semester’s grades in one table' },
];

function CompareSlider() {
  const [pct, setPct] = useState(50);
  const draggingRef = useRef(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPct(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
  };

  const afterDominant = pct <= 50;

  return (
    <>
        <Reveal
          as="div"
          ref={frameRef as never}
          variant="zoom"
          className="device-frame device-frame--hero"
        >
          <div
            className="compare-slider"
            role="slider"
            tabIndex={0}
            aria-label="Before and after comparison"
            aria-valuetext={`${Math.round(pct)}% before, ${100 - Math.round(pct)}% after`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            onPointerDown={(e) => {
              draggingRef.current = true;
              updateFromClientX(e.clientX);
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => { if (draggingRef.current) updateFromClientX(e.clientX); }}
            onPointerUp={() => { draggingRef.current = false; }}
            onPointerCancel={() => { draggingRef.current = false; }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setPct((p) => Math.max(0, p - 5)); e.preventDefault(); }
              else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setPct((p) => Math.min(100, p + 5)); e.preventDefault(); }
              else if (e.key === 'Home') { setPct(0); e.preventDefault(); }
              else if (e.key === 'End') { setPct(100); e.preventDefault(); }
            }}
          >
            <div className="compare-pane compare-before"><CompareImage src="/images/original-uucms.webp" alt="Original UUCMS portal" /></div>
            <div className="compare-pane compare-after" style={{ clipPath: `inset(0 0 0 ${pct}%)` }}>
              <CompareImage src="/images/redesigned-dashboard.webp" alt="Redesigned UUCMS dashboard" />
            </div>
            <div className="compare-label before">Before</div>
            <div className="compare-label after">After</div>
            <div className="compare-handle" style={{ left: `${pct}%` }}><div className="compare-handle-grip" /></div>
          </div>
        </Reveal>
        <div className="ba-tags reveal visible">
          <div className={`grp${afterDominant ? ' is-inactive' : ''}`}>
            <span className="grp-label">Before</span>
            <span className="dark-pill">Admin-centric navigation</span>
            <span className="dark-pill">No back button</span>
            <span className="dark-pill">Hover flyout menus</span>
          </div>
          <div className={`grp${!afterDominant ? ' is-inactive' : ''}`}>
            <span className="grp-label">After</span>
            <span className="dark-pill">Goal-oriented navigation</span>
            <span className="dark-pill">Breadcrumb wayfinding</span>
            <span className="dark-pill">2-click to results</span>
          </div>
        </div>
    </>
  );
}

function OutcomeCarousel() {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const slide = outcomeSlides[active];
  return (
    <Reveal variant="scale" className="outcome-carousel">
      <div className="device-frame">
        {outcomeSlides.map((s, i) =>
          failed[s.src] ? (
            <div key={s.src} className={`outcome-slide${i === active ? ' is-active' : ''}`} style={{ position: 'absolute', inset: 0 }}>
              <MediaFallback label={s.alt} />
            </div>
          ) : (
            <img
              key={s.src}
              className={`outcome-slide${i === active ? ' is-active' : ''}`}
              src={s.src}
              alt={s.alt}
              loading="lazy"
              decoding="async"
              onError={() => setFailed((f) => ({ ...f, [s.src]: true }))}
            />
          )
        )}
      </div>
      <div className="outcome-foot">
        <p aria-live="polite">{slide.caption}</p>
        <div className="story-versions-nav">
          <button className="btn btn--icon" type="button" aria-label="Previous screen" onClick={() => setActive((a) => (a - 1 + outcomeSlides.length) % outcomeSlides.length)}><Icon name="arrow-left" /></button>
          <button className="btn btn--icon" type="button" aria-label="Next screen" onClick={() => setActive((a) => (a + 1) % outcomeSlides.length)}><Icon name="arrow-right" /></button>
        </div>
      </div>
    </Reveal>
  );
}

export default function CaseStudy() {
  useEffect(() => { document.title = 'UUCMS Redesign, Sohum Bhatnagar'; }, []);

  return (
    <div className="camera-theme case-page uucms">
      <Nav />
      <CaseStudyNav sections={NAV_SECTIONS} darkSectionIds={DARK_SECTION_IDS} />

      <main id="main" className="has-mobile-nav fm-page">
        {/* HERO */}
        <section id="hero" className="section bg-paper">
          <div className="wrap">
            <div className="hero-primary">
              <Reveal as="h1">UUCMS Student Portal</Reveal>
              <Reveal as="p" className="lede">Redesigning UUCMS, Karnataka's Department of Higher Education student portal, to cut the time it takes to find your results from about 15 minutes to a projected under 60 seconds.</Reveal>
            </div>
            <Reveal variant="zoom" className="story-stage is-wide">
              <CompareImage src="/images/results.webp" alt="Redesigned results page with grades for every semester in one table" />
            </Reveal>
            <Reveal as="dl" className="fact-list is-four">
              {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </Reveal>
          </div>
        </section>

        {/* THE PROBLEM */}
        <section id="the-problem" className="section bg-soft">
          <div className="wrap">
            <Reveal as="h2">Finding your marks could take 10 to 15 minutes</Reveal>
            <div className="problem-composition">
              <Reveal className="problem-copy">
                <p>UUCMS is the official student portal for Karnataka's Department of Higher Education. Despite being a primary academic tool, finding marks required navigating through an admin-centric structure that had no logical connection to how students think.</p>
                <p>What should have taken seconds took 10–15 minutes, and for students less familiar with technology, it was impossible without help.</p>
              </Reveal>
              <Reveal variant="scale" className="spec-plate">
                <div className="spec-row"><span className="spec-label">Typical time to find results, as I saw it</span><span className="spec-value">15 min</span></div>
                <div className="spec-row"><span className="spec-label">Columns in the original marks table</span><span className="spec-value">12</span></div>
                <div className="spec-row"><span className="spec-label">Back buttons on the original portal</span><span className="spec-value">0</span></div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* RESEARCH */}
        <section id="understanding-the-failure" className="section bg-paper">
          <div className="wrap">
            <Reveal as="h2">Students needed each other’s help to use it</Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-5)' }}>
              <p>The redesign began by understanding why students struggled to complete everyday academic tasks. Rather than immediately redesigning screens, I focused on identifying recurring usability failures through first-hand observation, conversations with students, and heuristic evaluation of the existing portal.</p>
            </Reveal>
            <div className="research-grid">
              {researchCards.map((c, i) => (
                <Reveal key={c.title} delay={staggerDelay(i)} className="narrative-block">
                  <span className="eyebrow">{c.eyebrow}</span>
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* KEY RESEARCH FINDINGS */}
        <section id="key-research-findings" className="section bg-paper">
          <div className="wrap-wide">
            <Reveal as="h2">Students think in goals, the portal thinks in departments</Reveal>
            <div className="research-grid is-pairs">
              {keyFindings.map((f, i) => (
                <Reveal key={f.num} variant="scale" delay={staggerDelay(i)} className="spec-plate" style={{ padding: 'var(--space-5)' }}>
                  <span className="meta-label">Observation</span>
                  <p style={{ color: 'var(--ink-soft)', fontSize: '0.92rem', lineHeight: 1.6 }}>{f.observation}</p>
                  <span className="meta-label" style={{ marginTop: 'var(--space-4)' }}>Design Opportunity</span>
                  <p style={{ color: 'var(--ink-soft)', fontSize: '0.92rem', lineHeight: 1.6 }}>{f.opportunity}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* COMPETITIVE ANALYSIS */}
        <section id="competitive-analysis" className="section bg-soft">
          <div className="wrap-wide">
            <div className="competitive-head">
              <div>
                <Reveal as="h2">What I took from four references</Reveal>
              </div>
              <Reveal as="p" className="lede">Four reference points studied to identify patterns worth adopting.</Reveal>
            </div>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-6)' }}>
              <p>The objective of this analysis was not to replicate existing interfaces, but to identify interaction patterns that consistently reduced cognitive load and improved discoverability across successful digital products.</p>
            </Reveal>
            <Reveal style={{ marginTop: 'var(--space-6)' }}>
              <table className="ed">
                <thead><tr><th scope="col">Platform</th><th scope="col">Key Observation</th><th scope="col">Influence on Redesign</th></tr></thead>
                <tbody>
                  {competitiveRows.map((row) => (
                    <tr key={row.platform}>
                      <td>{row.platform}</td>
                      <td>{row.observation}</td>
                      <td>{row.influence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
        </section>

        {/* BEFORE / AFTER */}
        <section id="before-after" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal as="h2">From admin menus to student goals</Reveal>
            <Reveal as="p" className="drag-cue">Drag to compare</Reveal>
            <CompareSlider />
          </div>
        </section>

        {/* DESIGN DECISIONS */}
        <section id="decisions" className="section bg-paper">
          <div className="wrap">
            <Reveal as="h2">Three decisions that make things easier to find</Reveal>
            <ol className="decision-column">
              {decisions.map((d, i) => (
                <Reveal key={d.num} as="li" delay={staggerDelay(i)} className="decision-entry">
                  <h3>{d.title}</h3>
                  <p>{d.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* OUTCOME */}
        <section id="the-redesign" className="section bg-soft">
          <div className="wrap">
            <Reveal as="h2">Marks, fees and events on one dashboard</Reveal>
            <Reveal as="p" className="lede">Finding your results is projected to drop from about 15 minutes to under 60 seconds, based on the redesign's 2-click path.</Reveal>
            <OutcomeCarousel />
          </div>
        </section>

        {/* WHAT CHANGED */}
        <section id="what-changed" className="section bg-paper">
          <div className="wrap">
            <Reveal as="h2">Your results are two clicks from the dashboard</Reveal>
            <Reveal variant="scale" className="facts-row">
              <div><span className="meta-label">To access results from dashboard</span><span className="meta-value">2 clicks</span></div>
              <div><span className="meta-label">Projected time reduction</span><span className="meta-value">15 min → ~60 sec (projected)</span></div>
              <div><span className="meta-label">Student feedback</span><span className="meta-value">Walked through by five students</span></div>
            </Reveal>
          </div>
        </section>

        {/* CONCEPT VALIDATION */}
        <section id="concept-validation" className="section bg-soft">
          <div className="wrap">
            <Reveal as="h2">Five students found the new structure easier to understand</Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-5)' }}>
              <p>Before finalising the redesign, the prototype was reviewed by five university students through guided walkthroughs. Because the prototype was not fully interactive, the sessions focused on whether participants could understand the information architecture, predict navigation paths, and locate key academic tasks without assistance.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>Participants consistently found the redesigned structure easier to understand than the existing UUCMS portal. They also pointed out several improvements. That feedback supported organising the interface around student goals rather than administrative categories.</p>
            </Reveal>
            <Reveal variant="scale" className="facts-row facts-row--four" style={{ marginTop: 'var(--space-7)' }}>
              <div><span className="meta-label">Participants</span><span className="meta-value">5 Students</span></div>
              <div><span className="meta-label">Evaluation Method</span><span className="meta-value">Guided Walkthrough</span></div>
              <div><span className="meta-label">Focus</span><span className="meta-value">Navigation &amp; IA</span></div>
              <div><span className="meta-label">Outcome</span><span className="meta-value">Easier to follow than the current portal</span></div>
            </Reveal>
          </div>
        </section>

        {/* REFLECTION */}
        <section id="reflection" className="section bg-paper">
          <div className="wrap">
            <Reveal as="h2">Next, I would test a working prototype</Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-5)' }}>
              <p>This project reinforced that improving usability is often less about adding new functionality and more about organising information around how people naturally think. Designing for students required shifting the system from an administrative perspective to a task-oriented experience.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>This project also highlighted how government digital services can benefit from applying user-centred design principles commonly found in consumer products, without increasing system complexity.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>If this project were taken further, I would build a fully interactive prototype and conduct moderated usability testing to measure task completion time, navigation success rates, and long-term usability improvements.</p>
            </Reveal>
          </div>
        </section>

        <Reveal as="blockquote" className="moment">
          <p>“The best redesign is the one students don’t have to think about.”</p>
        </Reveal>
        <NextStudy name="Bob Rides" line="Icons and screens for comparing rides across apps." href={ROUTES.bobRides} image="/images/bob-images/screen-home.webp" />
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
