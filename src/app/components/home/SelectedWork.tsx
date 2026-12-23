import { useState } from 'react';
import { Reveal } from '../camera/Reveal';
import { FastModeRace } from '../fast-mode/FastModeRace';
import { ROUTES } from '../../routes';
import { MediaFallback } from './MediaFallback';

type Clip = { video: string; /** Crop the clip to fill the frame. */ fill?: boolean };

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

type BobStudy = Clip & { name: string; title: string; oneLiner: string; tag: string; url: string };

const BOB_STUDIES: BobStudy[] = [
  {
    name: 'Bob Rides', title: 'Every fare on one screen', tag: 'Shipped', url: ROUTES.bobRides,
    oneLiner: 'The app itself: a dark-mode-native system built around a custom 3D vehicle icon set.',
    video: '/videos/bob-rides-preview.mp4',
  },
  {
    name: 'Fast Mode', title: 'Turning the wait into a race', tag: 'Designed for bob 2.0', url: ROUTES.fastMode,
    oneLiner: 'One tap asks three apps at once. From the first six directions to the race above.',
    video: '/videos/fast-mode/flow.mp4',
  },
  {
    name: 'Safety', title: 'Calling for help without calling by accident', tag: 'Designed for bob 2.0', url: ROUTES.safety,
    oneLiner: 'One choice and one slide, then every screen that comes after it.',
    video: '/videos/safety/sos.mp4',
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

function ProjectMedia({ video, fill, name }: Clip & { name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={name} />;
  return <video src={video} style={fill ? { objectFit: 'cover' } : undefined} autoPlay loop muted playsInline onError={() => setFailed(true)} />;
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

/** One employer, one entry: the race to play, then the three case studies inside it. */
function BobFeature() {
  return (
    <div className="vf-feature">
      <div className="vf-project-row">
        <Reveal className="vf-project-media">
          <div className="vf-race-frame viewfinder-frame">
            <span className="tick-tr" aria-hidden="true"></span>
            <span className="tick-bl" aria-hidden="true"></span>
            <FastModeRace />
          </div>
        </Reveal>
        <Reveal className="vf-project-copy">
          <ProjectHead n="01" year="2025–2026" tag="Playable" name="Bob Rides" title="Booking a ride without juggling three apps" />
          <p className="vf-project-oneliner">Riders open Uber, Ola and Rapido just to compare a fare. I design the app that puts them on one screen.</p>
          <p className="vf-project-oneliner">Try Fast Mode, designed for bob 2.0: tap the blue button and see which app accepts first.</p>
          <div className="vf-chip-row">
            <span className="vf-chip">Ride-hailing</span>
            <span className="vf-chip">Product Designer</span>
          </div>
        </Reveal>
      </div>
      <ul className="vf-studies">
        {BOB_STUDIES.map((s) => (
          <li key={s.name}>
            <Reveal>
              <a href={s.url} className="vf-study">
                <span className="vf-project-frame"><ProjectMedia video={s.video} name={s.name} /></span>
                <span className="vf-project-status"><span className="vf-project-status-dot" aria-hidden="true"></span>{s.tag}</span>
                <span className="vf-project-name">{s.name}</span>
                <h4 className="vf-study-title">{s.title}</h4>
                <span className="vf-project-oneliner">{s.oneLiner}</span>
                <span className="vf-study-open"><span>View case study</span> <span className="arrow" aria-hidden="true">→</span></span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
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
          <p>Three projects. One you can play right here.</p>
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
