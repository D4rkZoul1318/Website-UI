import { useEffect, useState } from 'react';
import { Reveal, staggerDelay } from '../camera/Reveal';
import { MediaFallback } from '../camera/MediaFallback';
import { Nav } from '../home/Nav';
import { Tool } from '../ToolLogo';
import { Footer } from '../home/Footer';
import { CaseStudyNav, type NavSection } from '../bob-case-study/BobRides';
import { handleHashLinkClick } from '../../lib/scrollToHash';

function CaseImage({ src, alt, ratio }: { src: string; alt: string; ratio?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={alt} ratio={ratio} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

const NAV_SECTIONS: NavSection[] = [
  { id: 'hero', title: 'Overview', category: 'Overview' },
  { id: 'problem', title: 'Problem', category: 'Process' },
  { id: 'design-exploration', title: 'Directions', category: 'Process' },
  { id: 'instrument', title: 'Controls', category: 'Design' },
  { id: 'how-its-built', title: 'Sound', category: 'Design' },
  { id: 'live-unit', title: 'Try it', category: 'Outcome' },
  { id: 'process', title: 'AI and me', category: 'Outcome' },
  { id: 'reflection', title: 'Learned', category: 'Outcome' },
];

const DARK_SECTION_IDS = new Set(['instrument', 'live-unit']);

const directions = [
  { title: 'Playlist', body: 'Fast and familiar, but every action was still a scroll or a tap.', status: 'Dropped' },
  { title: 'Turntable', body: 'It felt physical, but simple navigation needed large gestures, so playback got slower.', status: 'Dropped' },
  { title: 'Cassette deck', body: 'Plenty of nostalgia, but it couldn’t handle several loaded tracks.', status: 'Dropped' },
  { title: 'CD changer', body: 'It holds several tracks, and choosing a disc is a deliberate, physical move.', status: 'Chosen' },
];

const controls = [
  { name: 'Disc rail', body: 'Load a track into one of six slots. A glass carriage slides over the disc you pick.' },
  { name: 'Click wheel', body: 'Rotate to move through the track. Press for menu, previous, next and play.' },
  { name: 'Knobs and faders', body: 'Turn a knob to shape the tone. Slide a fader for volume and left-right balance.' },
];

const soundMap = [
  { control: 'EQ knobs', gesture: 'Rotate', drives: <code>BiquadFilterNode</code>, feedback: 'The tone shifts and the meter responds' },
  { control: 'Master fader', gesture: 'Drag', drives: <code>GainNode</code>, feedback: 'The volume changes' },
  { control: 'Pan fader', gesture: 'Drag', drives: <code>StereoPannerNode</code>, feedback: 'The sound moves left or right' },
  { control: 'VU meter', gesture: 'None', drives: <code>AnalyserNode</code>, feedback: 'It moves with the real signal' },
];

const aiRoles = [
  { ord: 'Figma Make', tool: <Tool name="Figma" note="Make" />, body: 'Made the first layout and parts. I refined them by hand where it drifted.' },
  { ord: 'Figma MCP', tool: <Tool name="Figma" note="MCP" />, body: 'Checked the built app against the tokens and structure in my design file.' },
  { ord: 'Claude Code', tool: <Tool name="Claude Code" />, body: 'Connected the audio engine, the drag on the wheel and faders, and the state changes.' },
];

// The live prototype is a cross-origin iframe: a down/slow deployment
// leaves it blank with no error event a browser will reliably fire, so
// "did it load" is inferred from a load event racing a timeout instead.
const LIVE_UNIT_TIMEOUT_MS = 8000;

function LiveUnit() {
  const [powered, setPowered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!powered || loaded) return;
    const id = setTimeout(() => setTimedOut(true), LIVE_UNIT_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [powered, loaded]);

  return (
    <Reveal variant="scale" className="live-unit">
      <div className="live-unit__stage">
        {powered ? (
          <>
            <iframe
              src="https://rewind-it.vercel.app"
              title="REWIND: live prototype"
              loading="eager"
              allow="autoplay"
              onLoad={() => setLoaded(true)}
              style={{ opacity: loaded ? 1 : 0 }}
            />
            {!loaded && (
              <div className="live-unit__status" role="status">
                {timedOut ? (
                  <>
                    <span>Live unit didn&rsquo;t respond</span>
                    <a className="link" href="https://rewind-it.vercel.app" target="_blank" rel="noopener noreferrer">
                      Open full screen instead <span className="arrow" aria-hidden="true">↗</span>
                    </a>
                  </>
                ) : (
                  <span>Loading live unit…</span>
                )}
              </div>
            )}
          </>
        ) : (
          <button
            className="live-unit__cover"
            type="button"
            aria-label="Power on the live REWIND prototype"
            onClick={() => setPowered(true)}
          >
            <span className="power-ring" aria-hidden="true">⏻</span>
            <span className="live-unit__label">Power On: Try the Live Unit</span>
            <span className="live-unit__sub">Loads the full prototype in place</span>
          </button>
        )}
      </div>
      <div className="live-unit__bar">
        <span>REWIND · V.01-Alpha · Live</span>
        <a className="link" href="https://rewind-it.vercel.app" target="_blank" rel="noopener noreferrer">Open full screen <span className="arrow" aria-hidden="true">↗</span></a>
      </div>
    </Reveal>
  );
}

export default function RewindCaseStudy() {
  useEffect(() => { document.title = 'REWIND, Sohum Bhatnagar'; }, []);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);

  return (
    <div className="camera-theme case-page">
      <Nav />
      <CaseStudyNav sections={NAV_SECTIONS} darkSectionIds={DARK_SECTION_IDS} />

      <main className="has-mobile-nav">
        {/* SEC.00 — HERO */}
        <section id="hero" className="section bg-paper">
          <div className="wrap">
            <Reveal className="section-index">SEC.<b>00</b>: Hardware UI · Figma Config Makeathon · 2026</Reveal>
            <Reveal as="h1">REWIND</Reveal>
            <Reveal as="p" className="lede">A music player for the browser with six discs, EQ knobs, faders and a click wheel. Every control changes the real sound.</Reveal>
            <Reveal as="p" style={{ marginBlock: 'var(--space-5)' }}><a className="btn btn--solid" href="#live-unit" onClick={(e) => handleHashLinkClick(e, '#live-unit', '')}>Try the player <span aria-hidden="true">↓</span></a></Reveal>
            {/* Project info — admissions-required metadata (location, context,
                individual/group, year of study, supervisor). Date is skipped:
                already shown in the SEC.00 line above ("· 2026"). Second pill
                row, identical shape to hero-tags, just visually quieter. */}
            <Reveal className="hero-tags hero-tags--meta">
              <span>Location: Bengaluru</span>
              <span>Context: Makeathon submission</span>
              <span>Individual: design &amp; build</span>
              <span>Post-graduation</span>
              <span>No formal supervisor</span>
            </Reveal>
            <Reveal className="pipeline-row">
              <span className="pipeline-label">Pipeline</span>
              <Tool name="Figma" note="Make" /><span className="pipeline-arrow">→</span>
              <Tool name="Figma" note="MCP" /><span className="pipeline-arrow">→</span>
              <Tool name="Claude Code" /><span className="pipeline-arrow">→</span>
              <Tool name="Runway" />
            </Reveal>
          </div>
          <div className="wrap-wide" style={{ marginTop: 'var(--space-8)' }}>
            <Reveal variant="zoom" className="media-frame hero-video-frame" data-speed="0.85">
              {/* Native 1280×720, streamed from the same source the homepage uses.
                  Untouched file: no re-encode, no crop; display capped at source width. */}
              {heroVideoFailed ? (
                <MediaFallback label="REWIND device walkthrough" ratio="1280/720" />
              ) : (
                <video
                  autoPlay loop muted playsInline width={1280} height={720}
                  aria-label="REWIND, device walkthrough: discs loading, EQ manipulation, fader control"
                  onError={() => setHeroVideoFailed(true)}
                >
                  <source src="/videos/rewind-preview.mp4" type="video/mp4" />
                </video>
              )}
            </Reveal>
          </div>
        </section>

        <section id="problem" className="section bg-soft">
          <div className="wrap">
            <Reveal className="section-index">SEC.<b>01</b>: PROBLEM</Reveal>
            <Reveal as="h2">Every control is the same tap</Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-5)' }}>
              <p>In most music apps, skipping a track, changing the volume and adjusting the EQ are all a flat tap on a flat surface. Nothing feels like hardware.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>I wanted to prove that a hardware metaphor could work as a real, usable player in the browser, not a mockup.</p>
            </Reveal>
            <Reveal as="p" className="thesis" style={{ marginTop: 'var(--space-8)' }}>What if choosing a song was a <em>ritual</em>, not a reflex?</Reveal>
          </div>
        </section>

        <section id="design-exploration" className="section bg-paper">
          <div className="wrap-wide">
            <Reveal className="section-index">SEC.<b>02</b>: DIRECTIONS</Reveal>
            <Reveal as="h2">I tried four directions and kept the CD changer</Reveal>
            <div className="feature-grid">
              {directions.map((d, i) => (
                <Reveal key={d.title} delay={staggerDelay(i)} variant="scale" className="feature-cell">
                  <span className="ord">{d.status}</span><h3>{d.title}</h3><p>{d.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="instrument" className="section band bg-dark">
          <div className="band-inner wrap-wide">
            <Reveal className="section-index">SEC.<b>03</b>: CONTROLS</Reveal>
            <Reveal as="h2">Each control does one job and feels different</Reveal>
            <Reveal variant="zoom" className="media-frame" style={{ marginTop: 'var(--space-7)', maxWidth: 839, marginInline: 'auto', borderColor: 'rgba(244,243,240,0.12)', background: 'var(--screen-bg)' }}>
              <CaseImage src="/images/rewind/instrument.webp" alt="REWIND player: EQ knobs and meter on the left, screen and click wheel in the middle, two faders on the right" ratio="839/595" />
            </Reveal>
            <div className="feature-grid">
              {controls.map((c, i) => (
                <Reveal key={c.name} delay={staggerDelay(i)} variant="scale" className="feature-cell">
                  <h3>{c.name}</h3><p>{c.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="how-its-built" className="section bg-paper">
          <div className="wrap-wide">
            <Reveal className="section-index">SEC.<b>04</b>: SOUND</Reveal>
            <Reveal as="h2">Turn a knob and the sound really changes</Reveal>
            <Reveal as="p" className="lede">I chose the Web Audio API because each control could change live audio straight away. The hardest part was feel: I combined an iPod wheel with a turntable, then tuned the drag until spinning it felt smooth.</Reveal>
            <Reveal style={{ overflowX: 'auto', marginTop: 'var(--space-6)' }}>
              <table className="ed">
                <thead><tr><th scope="col">Control</th><th scope="col">Gesture</th><th scope="col">Audio node</th><th scope="col">What you notice</th></tr></thead>
                <tbody>
                  {soundMap.map((row) => (
                    <tr key={row.control}><td>{row.control}</td><td>{row.gesture}</td><td>{row.drives}</td><td>{row.feedback}</td></tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
        </section>

        <section id="live-unit" className="section band bg-dark">
          <div className="band-inner wrap-wide cinema-head">
            <Reveal className="section-index">SEC.<b>05</b>: LIVE</Reveal>
            <Reveal as="h2">Try the build I submitted</Reveal>
            <Reveal as="p" className="lede" style={{ marginInline: 'auto' }}>Power it on, load a disc and grab a fader.</Reveal>
            <LiveUnit />
          </div>
        </section>

        <section id="process" className="section bg-soft">
          <div className="wrap-wide">
            <Reveal className="section-index">SEC.<b>06</b>: PROCESS</Reveal>
            <Reveal as="h2">What AI did, and where I stepped in</Reveal>
            <Reveal as="p" className="lede">The makeathon brief was to push Figma’s AI tools as far as they would go. I also used Runway for the reveal video.</Reveal>
            <div className="feature-grid">
              {aiRoles.map((f, i) => (
                <Reveal key={f.ord} delay={staggerDelay(i)} variant="scale" className="feature-cell">
                  <span className="ord">{f.tool}</span><p>{f.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="reflection" className="section bg-paper">
          <div className="wrap">
            <Reveal className="section-index">SEC.<b>07</b>: LEARNED</Reveal>
            <Reveal as="h2">Movement matters more than looks</Reveal>
            <Reveal className="problem-copy" style={{ marginTop: 'var(--space-5)' }}>
              <p>A knob that stutters when you grab it breaks the illusion faster than a plain texture does. So I built fewer features and spent the time on real drag and real audio.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>Once the controls responded properly, testers stopped treating it as a novelty and started using it like an instrument. They asked most for saved EQ presets, so that is what I would add next.</p>
              <p style={{ marginTop: 'var(--space-4)' }}>This portfolio’s colours and type came from REWIND.</p>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer showEmailCta={false} showBehance={false} />
    </div>
  );
}
