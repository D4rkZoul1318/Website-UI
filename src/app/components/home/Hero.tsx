import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../routes';
import { handleHashLinkClick } from '../../lib/scrollToHash';
import { LineMask } from './LineMask';
import { MediaFallback } from './MediaFallback';

const HERO_PHOTOS = [
  { src: '/images/about-photos/rocks.webp', alt: 'Sohum relaxing by a rocky stream' },
  { src: '/images/about-photos/cafe.webp', alt: 'Sohum at a café' },
  { src: '/images/about-photos/camera.webp', alt: 'Sohum shooting with a telephoto lens' },
  { src: '/images/about-photos/macaques.webp', alt: 'Macaques photographed on a riverside rock' },
];

function HeroPhoto({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="vf-hero-photo">
      {failed ? (
        <MediaFallback label={alt} />
      ) : (
        <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

function HeroPhotos() {
  return (
    <div className="vf-hero-photo-grid">
      {HERO_PHOTOS.map((photo) => (
        <HeroPhoto key={photo.src} src={photo.src} alt={photo.alt} />
      ))}
    </div>
  );
}

const BOB_SCREENS = ['rides', 'home', 'finding'];

export function Hero() {
  const { pathname } = useLocation();

  return (
    <section id="top" className="vf-hero" data-testid="hero-section">
      <div className="vf-hero-ghost" aria-hidden="true">00</div>

      <div className="vf-hero-lead">
        <div className="vf-hero-intro">
          <p className="vf-hero-role">Product Designer at Bob Rides, Bengaluru</p>
          <h1 className="vf-hero-headline">
            <LineMask delay={80}>Sohum</LineMask>
            <LineMask delay={180}>Bhatnagar</LineMask>
          </h1>
          <p className="vf-hero-tagline">
            <LineMask delay={320}><span className="vf-italic">Designer by training. Naturalist by instinct.</span></LineMask>
          </p>
          <div className="vf-hero-foot-ctas">
            <a
              href="#work"
              className="vf-btn-solid"
              data-testid="hero-cta-work"
              onClick={(e) => handleHashLinkClick(e, `${ROUTES.home}#work`, pathname)}
            >
              <span>See selected work</span>
              <span className="arrow" aria-hidden="true">→</span>
            </a>
            <a
              href="#contact"
              className="vf-link-underline"
              data-testid="hero-cta-contact"
              onClick={(e) => handleHashLinkClick(e, `${ROUTES.home}#contact`, pathname)}
            >
              Get in touch
            </a>
          </div>
        </div>

        <a href={ROUTES.bobRides} className="vf-hero-project viewfinder-frame" aria-label="Bob Rides case study">
          <span className="tick-tr" aria-hidden="true"></span>
          <span className="tick-bl" aria-hidden="true"></span>
          <span className="vf-hero-project-stage">
            {BOB_SCREENS.map((name) => (
              <img key={name} src={`/images/bob-images/screen-${name}.webp`} alt="" width={354} height={774} />
            ))}
          </span>
          <span className="vf-hero-project-bar">
            <span>Bob Rides</span>
            <span>View case study <span className="arrow" aria-hidden="true">→</span></span>
          </span>
        </a>
      </div>

      <div className="vf-hero-grid">
        <div className="vf-hero-col-main">
          <p className="vf-frame-count">About</p>
          <p className="vf-hero-side-copy" style={{ marginTop: 12 }}>
            Hey, I&rsquo;m Sohum.<br />
            I started out making things move. Somewhere along the way, I became more interested in why people move through products the way they do.
          </p>
          <p className="vf-hero-side-copy" style={{ marginTop: 16 }}>
            Today I design digital products with a strong focus on interaction, systems, and the little details that make an experience feel effortless. I enjoy untangling complexity and turning it into something people don&rsquo;t have to think twice about.
          </p>
          <p className="vf-hero-side-copy" style={{ marginTop: 16 }}>
            When I&rsquo;m away from my desk, I&rsquo;m usually behind a camera waiting for wildlife to do something interesting. It turns out watching birds for hours teaches the same lesson as designing products: slow down, pay attention, and don&rsquo;t miss the details.
          </p>
        </div>

        <div className="vf-hero-col-side">
          <HeroPhotos />
        </div>
      </div>
    </section>
  );
}
