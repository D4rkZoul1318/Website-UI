import { useCallback, useEffect, useState } from 'react';
import { MOTION_IDEAS } from '../data/motionIdeas';
import type { MotionIdea } from '../data/motionIdeas';
import { PHOTOS, VISUALS } from '../data/explorations';
import type { Piece } from '../data/explorations';
import { handleHashLinkClick } from '../lib/scrollToHash';
import { useSwipeGuard } from '../lib/useSwipeGuard';
import { Reveal, staggerDelay } from './camera/Reveal';
import { MediaFallback } from './camera/MediaFallback';
import { ImageViewer, LiveViewer } from './explorations/Overlay';
import type { LiveKind } from './explorations/Overlay';
import { MotionRow } from './explorations/MotionRow';
import { MotionPanel } from './MotionPanel';
import { ScrollToTop } from './ScrollToTop';
import { suspendMotion } from './story/playback';
import { Nav } from './home/Nav';
import { Footer } from './home/Footer';
import { Icon } from './Icon';

const PLAY: { kind: LiveKind; title: string; note: string; img: string }[] = [
  { kind: 'rewind', title: 'Rewind', note: 'Launch the live prototype', img: '/images/explorations/rewind-01.webp' },
  { kind: 'octopus', title: 'Octopus Holographic Card', note: 'Power on the interactive card', img: '/images/explorations/octopus-card/thumbnail.webp' },
];

const ROOMS = [
  { id: 'play', title: 'Play', count: PLAY.length, intro: 'Two working builds. Open one and try it.' },
  { id: 'motion', title: 'Motion', count: MOTION_IDEAS.length, intro: 'Animation ideas for Bob Rides. Open one to see its versions.' },
  { id: 'visuals', title: '3D & graphics', count: VISUALS.length, intro: 'Renders, illustrations and a product catalogue.' },
  { id: 'photos', title: 'Photos', count: PHOTOS.length, intro: 'Wildlife I’ve photographed.' },
];

function Picture({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <MediaFallback label={alt} />;
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />;
}

function Room({ id, children }: { id: string; children: React.ReactNode }) {
  const room = ROOMS.find((r) => r.id === id)!;
  return (
    <section id={id} className="xp-room" aria-labelledby={`${id}-title`}>
      <div className="xp-wrap">
        <Reveal className="xp-head">
          <h2 id={`${id}-title`}>{room.title}</h2>
          <p>{room.intro}</p>
        </Reveal>
        {children}
      </div>
    </section>
  );
}

function VisualTile({ piece, delay, onOpen }: { piece: Piece; delay: number; onOpen: () => void }) {
  const inside = (
    <>
      <span className="xp-frame"><Picture src={piece.img} alt="" /></span>
      <span className="xp-title">{piece.title}{piece.url && <><Icon name="arrow-up-right" /><span className="sr-only"> (opens in a new tab)</span></>}</span>
      <span className="xp-note">{piece.note}</span>
    </>
  );
  return (
    <Reveal as="li" delay={delay}>
      {piece.url
        ? <a className="xp-card" href={piece.url} target="_blank" rel="noopener noreferrer">{inside}</a>
        : <button type="button" className="xp-card" onClick={onOpen}>{inside}</button>}
    </Reveal>
  );
}

export function ExplorationsPage() {
  const [image, setImage] = useState<Piece | null>(null);
  const [live, setLive] = useState<LiveKind | null>(null);
  const [motion, setMotion] = useState<MotionIdea | null>(null);
  const close = useCallback(() => { setImage(null); setLive(null); setMotion(null); }, []);
  const swipeGuard = useSwipeGuard();
  const covered = Boolean(image || live || motion);

  useEffect(() => { document.title = 'Explorations, Sohum Bhatnagar'; }, []);

  useEffect(() => {
    suspendMotion(covered);
    return () => suspendMotion(false);
  }, [covered]);

  return (
    <div className="camera-theme xp">
      <Nav />

      <main id="main" {...swipeGuard}>
        <header className="xp-hero">
          <div className="xp-wrap">
            <h1>Explorations</h1>
            <p>What I make outside the case studies: things to play with, motion, 3D, graphics and photos.</p>
            <nav aria-label="On this page">
              <ul>
                {ROOMS.map((room) => (
                  <li key={room.id}>
                    <a href={`#${room.id}`} onClick={(e) => handleHashLinkClick(e, `#${room.id}`, '')}>
                      {room.title} <span>{room.count}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>

        <Room id="play">
          <ul className="xp-play">
            {PLAY.map((item, i) => (
              <Reveal as="li" key={item.kind} delay={staggerDelay(i)}>
                <button type="button" className="xp-card" onClick={() => setLive(item.kind)}>
                  <span className="xp-frame"><Picture src={item.img} alt="" eager /></span>
                  <span className="xp-title">{item.title}</span>
                  <span className="xp-note">{item.note}</span>
                </button>
              </Reveal>
            ))}
          </ul>
        </Room>

        <Room id="motion"><Reveal><MotionRow onOpen={setMotion} /></Reveal></Room>

        <Room id="visuals">
          <ul className="xp-visuals">
            {VISUALS.map((piece, i) => <VisualTile key={piece.title} piece={piece} delay={staggerDelay(i % 3)} onOpen={() => setImage(piece)} />)}
          </ul>
        </Room>

        <Room id="photos">
          <ul className="xp-photos">
            {PHOTOS.map((piece, i) => (
              <Reveal as="li" key={piece.title} delay={staggerDelay(i % 3)}>
                <button type="button" className="xp-print" onClick={() => setImage(piece)}>
                  <Picture src={piece.img} alt="" />
                  <span className="xp-title">{piece.title}</span>
                  {piece.note && <span className="xp-note">{piece.note}</span>}
                </button>
              </Reveal>
            ))}
          </ul>
        </Room>
      </main>

      <Footer showEmailCta={false} showBehance={false} />
      <ScrollToTop />

      {motion && <MotionPanel idea={motion} onClose={close} />}
      {live && <LiveViewer kind={live} onClose={close} />}
      {image && <ImageViewer piece={image} onClose={close} />}
    </div>
  );
}
