import { useEffect, useRef, useState } from 'react';
import { Reveal } from '../camera/Reveal';
import { ROUTES } from '../../routes';
import { MediaFallback } from './MediaFallback';
import { StudyCarousel } from './StudyCarousel';

type Clip = { video: string; /** Shown until the clip loads. */ poster?: string; /** Pixel size, so the screen keeps its shape before the clip loads. */ size?: [number, number]; /** Crop the clip to fill the frame. */ fill?: boolean };

type WorkProject = Clip & {
  frame: string;
  n: string;
  name: string;
  title: string;
  oneLiner: string;
  category: string;
  role: string;
  year: string;
  tag: string;
  focal: string;
  ratio: string;
  url: string;
};

type BobStudy = Clip & { name: string; title: string; tag: string; url: string };

const BOB_STUDIES: BobStudy[] = [
  {
    name: 'The app', title: 'Every fare on one screen', tag: 'Shipped', url: ROUTES.bobRides,
    video: '/videos/thumbs/bob.mp4', poster: '/images/bob-images/walkthrough-poster.webp', size: [408, 800],
  },
  {
    name: 'Fast Mode', title: 'Turning the wait into a race', tag: 'For bob 2.0', url: ROUTES.fastMode,
    video: '/videos/thumbs/fast-mode.mp4', poster: '/images/fast-mode/flow.webp', size: [370, 800],
  },
  {
    name: 'Safety', title: 'Calling for help without calling by accident', tag: 'For bob 2.0', url: ROUTES.safety,
    video: '/videos/thumbs/safety.mp4', poster: '/images/safety/sos.webp', size: [370, 800],
  },
];

const PROJECTS: WorkProject[] = [
  {
    frame: 'B', n: '02', name: 'Rewind',
    title: 'A music player where every control feels different',
    oneLiner: 'Every control in a modern music app collapses to the same flat tap. I designed and built a hardware-metaphor player instead: disc rail, EQ knobs, click wheel, each one driving real audio through the Web Audio API.',
    category: 'Hardware UI', role: 'Designer & Builder', year: '2026', tag: 'Submitted',
    focal: '24mm', ratio: '4:3', url: ROUTES.rewindCaseStudy,
    video: '/videos/rewind-preview.mp4',
  },
  {
    frame: 'C', n: '03', name: 'UUCMS Redesign',
    title: 'Finding your marks in two clicks',
    oneLiner: 'A government student portal took about 15 minutes to surface your own marks. I led the redesign, rebuilding the architecture around student goals instead of admin categories.',
    category: 'EdTech', role: 'Product Designer', year: '2025', tag: 'Concept',
    focal: '50mm', ratio: '3:2', url: ROUTES.caseStudy,
    video: '/videos/thumbs/uucms.mp4', fill: true,
  },
];

function ProjectMedia({ video, poster, size, fill, name }: Clip & { name: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  // Plays only while on screen, so hidden clips don't slow the page down.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [failed]);
  if (failed) return <MediaFallback label={name} />;
  return <video ref={ref} src={video} poster={poster} width={size?.[0]} height={size?.[1]} style={fill ? { objectFit: 'cover' } : undefined} preload="metadata" loop muted playsInline onError={() => setFailed(true)} />;
}

function ProjectHead({ n, year, tag, name, title }: Pick<WorkProject, 'n' | 'year' | 'tag' | 'name' | 'title'>) {
  return (
    <>
      <div className="vf-project-status">
        <span className="vf-project-status-dot" aria-hidden="true"></span>
        {tag}
      </div>
      <div className="vf-project-num-row">
        <span className="n">{n}</span>
        <span className="year">{year}</span>
      </div>
      <div>
        <p className="vf-project-name">{name}</p>
        <h3 className="vf-project-title">{title}</h3>
      </div>
    </>
  );
}

const BOB_CARDS = BOB_STUDIES.map((s) => ({
  key: s.name,
  href: s.url,
  content: (
    <>
      <span className="vf-project-frame"><ProjectMedia video={s.video} poster={s.poster} size={s.size} name={s.name} /></span>
      <span className="vf-study-meta"><span className="vf-project-name">{s.name}</span><span>{s.tag}</span></span>
      <h4 className="vf-study-title">{s.title} <span className="arrow" aria-hidden="true">→</span></h4>
    </>
  ),
}));

/** One employer, one entry: the problem, then its three case studies in a moving row. */
function BobFeature() {
  return (
    <div className="vf-feature">
      <Reveal className="vf-feature-head">
        <ProjectHead n="01" year="2025–2026" tag="In production" name="Bob Rides" title="Booking a ride without juggling three apps" />
        <div className="vf-feature-text">
          <p className="vf-project-oneliner">Riders open Uber, Ola and Rapido just to compare a fare. Bob puts them on one screen.</p>
          <div className="vf-chip-row">
            <span className="vf-chip">Ride-hailing</span>
            <span className="vf-chip">Product Designer</span>
          </div>
        </div>
      </Reveal>
      <StudyCarousel items={BOB_CARDS} label="Bob Rides case studies" />
    </div>
  );
}

export function SelectedWork() {
  return (
    <section id="work" className="vf-work" data-testid="work-section">
      <div className="vf-section-head">
        <div className="vf-section-head-main">
          <div className="vf-section-head-eyebrow">
            <span className="vf-eyebrow">01 &middot; Selected / Work</span>
            <span className="vf-meta-rule" style={{ maxWidth: 200 }} />
            <span className="vf-meta-text">3 Frames &middot; 2025–2026</span>
          </div>
          <Reveal as="h2" className="vf-section-title">
            Frames in focus,<br /><span className="vf-italic">everything else falls out.</span>
          </Reveal>
        </div>
        <div className="vf-section-head-side">
          <p>Three projects. Rewind and Fast Mode are playable inside.</p>
        </div>
      </div>

      <div className="vf-work-list">
        <BobFeature />
        {PROJECTS.map((p) => (
          <div className="vf-project-row" key={p.n}>
            <Reveal className="vf-project-media">
              <a href={p.url} className="vf-project-frame viewfinder-frame">
                <span className="tick-tr" aria-hidden="true"></span>
                <span className="tick-bl" aria-hidden="true"></span>
                <ProjectMedia video={p.video} fill={p.fill} name={p.name} />
                <span className="vf-project-num" aria-hidden="true">{p.n}</span>
                <div className="vf-project-tag-tl">
                  <span className="vf-project-dot" aria-hidden="true"></span>
                  FRAME &middot; {p.frame}
                </div>
                <div className="vf-project-tag-tr">{p.focal}</div>
                <div className="vf-project-tag-bl">ratio {p.ratio}</div>
              </a>
            </Reveal>

            <Reveal className="vf-project-copy">
              <ProjectHead {...p} />
              <p className="vf-project-oneliner">{p.oneLiner}</p>
              <div className="vf-chip-row">
                <span className="vf-chip">{p.category}</span>
                <span className="vf-chip">{p.role}</span>
              </div>
              <a href={p.url} className="btn vf-project-open">View case study <span className="sr-only">of {p.name}</span><span className="arrow" aria-hidden="true">→</span></a>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
