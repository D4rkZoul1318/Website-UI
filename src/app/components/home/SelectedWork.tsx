import { useEffect, useRef, useState } from 'react';
import { Reveal } from '../camera/Reveal';
import { ROUTES } from '../../routes';
import { MediaFallback } from './MediaFallback';

type WorkProject = {
  frame: string;
  n: string;
  title: string;
  oneLiner: string;
  category: string;
  role: string;
  year: string;
  tag: string;
  focal: string;
  ratio: string;
  url: string;
  image?: string;
  video?: string;
  poster?: string;
  /** A phone recording: shown whole on a dark ground instead of cropped. */
  portrait?: boolean;
};

const PROJECTS: WorkProject[] = [
  {
    frame: 'A', n: '01',
    title: 'Bob Rides',
    oneLiner: 'Riders juggle three separate apps just to compare a fare. I designed the single-screen aggregator that replaces them, a dark-mode-native system built around a custom 3D vehicle icon set.',
    category: 'Ride-hailing', role: 'Product Designer', year: '2025', tag: 'Shipped',
    focal: '35mm', ratio: '16:9', url: ROUTES.bobRides,
    video: '/videos/bob-rides-preview.mp4', poster: '/images/bob-images/screen-home.webp',
  },
  {
    frame: 'B', n: '02',
    title: 'Fast Mode',
    oneLiner: 'One tap asks three ride apps at once, and the first to accept wins. I turned the wait into a race you can watch, and you can play it in the case study.',
    category: 'Motion & interaction', role: 'Product Designer', year: '2026', tag: 'Designed for bob 2.0',
    focal: '85mm', ratio: '9:19', url: ROUTES.fastMode, portrait: true,
    video: '/videos/fast-mode/flow.mp4', poster: '/images/fast-mode/flow.webp',
  },
  {
    frame: 'C', n: '03',
    title: 'Rewind',
    oneLiner: 'Every control in a modern music app collapses to the same flat tap. I designed and built a hardware-metaphor player instead: disc rail, EQ knobs, click wheel, each one driving real audio through the Web Audio API.',
    category: 'Hardware UI', role: 'Designer & Builder', year: '2026', tag: 'Submitted',
    focal: '24mm', ratio: '4:3', url: ROUTES.rewindCaseStudy,
    video: '/videos/rewind-preview.mp4', poster: '/images/rewind/instrument.webp',
  },
  {
    frame: 'D', n: '04',
    title: 'UUCMS Redesign',
    oneLiner: 'A government student portal took 15 minutes to surface your own marks. I led the redesign, rebuilding the architecture around student goals instead of admin categories, down to two clicks.',
    category: 'EdTech', role: 'Product Designer', year: '2025', tag: 'Concept',
    focal: '50mm', ratio: '3:2', url: ROUTES.caseStudy,
    image: '/images/uucms-thumbnail.webp',
  },
];

/** Plays only near the viewport and only while its project isn't softened:
 * blurring a playing video re-filters every frame. With reduced motion the
 * poster stays up. */
function ProjectVideo({ project, paused, onError }: { project: WorkProject; paused: boolean; onError: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '200px 0px' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  const playing = near && !paused && !reduced;
  useEffect(() => {
    const video = ref.current!;
    // play() rejects when it is interrupted by pause() or autoplay is blocked; the poster or last frame stays.
    if (playing) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return (
    <video ref={ref} src={project.video} poster={project.poster} preload="none" loop muted playsInline onError={onError} />
  );
}

function ProjectMedia({ project, paused }: { project: WorkProject; paused: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={project.title} />;
  return project.video ? (
    <ProjectVideo project={project} paused={paused} onError={() => setFailed(true)} />
  ) : (
    <img src={project.image} alt={project.title} loading="lazy" onError={() => setFailed(true)} />
  );
}

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const update = () => setMatches(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export function SelectedWork() {
  const listRef = useRef<HTMLDivElement>(null);
  const hasMouse = useMedia('(hover: hover) and (pointer: fine)');
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [centred, setCentred] = useState<number | null>(null);

  // Touch: the row crossing the middle of the screen is in focus. Between two
  // rows the last one keeps it.
  useEffect(() => {
    if (hasMouse) return;
    const rows = Array.from(listRef.current!.children);
    const observer = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting);
      if (hit) setCentred(rows.indexOf(hit.target));
    }, { rootMargin: '-50% 0px -50% 0px' });
    rows.forEach((row) => observer.observe(row));
    return () => { observer.disconnect(); setCentred(null); };
  }, [hasMouse]);

  // A keyboard-focused project stays sharp even while the mouse is on another.
  const isSharp = (i: number) => i === hovered || i === focused || i === centred;
  const pulling = hasMouse && (hovered !== null || focused !== null);

  return (
    <section id="work" className="vf-work" data-testid="work-section">
      <div className="vf-section-head">
        <div className="vf-section-head-main">
          <div className="vf-section-head-eyebrow">
            <span className="vf-eyebrow">01 &middot; Selected / Work</span>
            <span className="vf-meta-rule" style={{ maxWidth: 200 }} />
            <span className="vf-meta-text">4 Frames &middot; 2024–2026</span>
          </div>
          <Reveal as="h2" className="vf-section-title">
            Frames in focus,<br /><span className="vf-italic">everything else falls out.</span>
          </Reveal>
        </div>
        <div className="vf-section-head-side">
          <p>Four selected projects from the current roll. Full case studies one click away.</p>
        </div>
      </div>

      <div className="vf-work-list" ref={listRef} onPointerLeave={() => setHovered(null)}>
        {PROJECTS.map((p, i) => (
          <div
            className={`vf-project-row${isSharp(i) ? ' is-sharp' : pulling ? ' is-soft' : ''}`}
            key={p.n}
            onPointerEnter={(e) => { if (hasMouse && e.pointerType === 'mouse') setHovered(i); }}
            onFocus={(e) => { if (e.target.matches(':focus-visible')) setFocused(i); }}
            onBlur={() => setFocused(null)}
          >
            <Reveal className="vf-project-media">
              <a href={p.url} className="vf-project-frame">
                <span className="vf-focus-tick tl" aria-hidden="true"></span>
                <span className="vf-focus-tick tr" aria-hidden="true"></span>
                <span className="vf-focus-tick bl" aria-hidden="true"></span>
                <span className="vf-focus-tick br" aria-hidden="true"></span>
                <div className={`vf-project-clip${p.portrait ? ' is-portrait' : ''}`}>
                  <ProjectMedia project={p} paused={pulling && !isSharp(i)} />
                  <span className="vf-project-num" aria-hidden="true">{p.n}</span>
                </div>
                <div className="vf-project-tag-tl">
                  <span className="vf-project-dot" aria-hidden="true"></span>
                  FRAME &middot; {p.frame}
                </div>
                <div className="vf-project-tag-tr">{p.focal}</div>
                <div className="vf-project-tag-bl">ratio {p.ratio}</div>
              </a>
            </Reveal>

            <Reveal className="vf-project-copy">
              <div className="vf-project-status">
                <span className="vf-project-status-dot" aria-hidden="true"></span>
                {p.tag}
              </div>
              <div className="vf-project-num-row">
                <span className="n">{p.n}</span>
                <span className="year">{p.year}</span>
              </div>
              <h3 className="vf-project-title"><a href={p.url}>{p.title}</a></h3>
              <p className="vf-project-oneliner">{p.oneLiner}</p>
              <div className="vf-chip-row">
                <span className="vf-chip">{p.category}</span>
                <span className="vf-chip">{p.role}</span>
                <span className="vf-chip">{p.tag}</span>
              </div>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
