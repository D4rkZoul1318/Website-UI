import { useState } from 'react';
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

export function Hero() {
  return (
    <section id="top" className="vf-hero" data-testid="hero-section">
      <div className="vf-hero-ghost" aria-hidden="true">00</div>

      <div className="vf-wrap">
        <div className="vf-hero-meta-row">
          <div className="vf-hero-meta-left">
            <span className="vf-eyebrow">00 &nbsp;/&nbsp; HOME &nbsp;&middot;&nbsp; VIEWFINDER</span>
            <span className="vf-meta-rule" />
            <span className="vf-meta-text">F/2.8 &middot; 1/250 &middot; ISO 200</span>
          </div>
          <div className="vf-hero-meta-right">
            <span className="vf-blink" style={{ display: 'inline-block', width: 8, height: 8, background: 'var(--terracotta)', borderRadius: '50%' }} />
            <span className="vf-meta-text">REC &middot; Portfolio 2026</span>
          </div>
        </div>
      </div>

      <div className="vf-hero-title-wrap">
        <h1 className="vf-hero-headline">
          <LineMask delay={80}>Sohum&rsquo;s</LineMask>
          <LineMask delay={180}>Portfolio</LineMask>
        </h1>
        <p className="vf-hero-tagline">
          <LineMask delay={320}><span className="vf-italic">Designer by training. Naturalist by instinct.</span></LineMask>
        </p>
      </div>

      <div className="vf-hero-grid">
        <div className="vf-hero-col-main">
          <p className="vf-frame-count">About</p>
          <p className="vf-hero-side-copy" style={{ marginTop: 12 }}>
            Hey, I&rsquo;m Sohum, a product designer at Bob Rides.<br />
            I started out making things move. Now I design interactions, systems and the little details that make an experience feel effortless.
          </p>
          <p className="vf-hero-side-copy" style={{ marginTop: 16 }}>
            When I&rsquo;m away from my desk, I&rsquo;m usually behind a camera, waiting for wildlife to do something interesting. It teaches the same lesson as design: slow down, pay attention, and don&rsquo;t miss the details.
          </p>
          <div className="vf-hero-foot-ctas">
            <a href="#work" onClick={(e) => handleHashLinkClick(e, '#work', '')} className="btn btn--solid" data-testid="hero-cta-work">
              <span>Focus / Selected Work</span>
              <span className="arrow" aria-hidden="true">→</span>
            </a>
            <a href="#contact" onClick={(e) => handleHashLinkClick(e, '#contact', '')} className="link" data-testid="hero-cta-contact">Or, get in touch</a>
          </div>
        </div>

        <div className="vf-hero-col-side">
          <HeroPhotos />
        </div>
      </div>

      <div className="vf-hero-scroll">
        <span className="vf-hero-scroll-rule" />
        Scroll &middot; Shutter open
      </div>
    </section>
  );
}
