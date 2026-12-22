import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../routes';
import { handleHashLinkClick } from '../../lib/scrollToHash';

export function Hero() {
  const { pathname } = useLocation();

  return (
    <section id="top" className="vf-hero" data-testid="hero-section">
      <h1 className="vf-hero-headline">
        <span>Sohum</span>
        <span>Bhatnagar</span>
      </h1>

      <figure className="vf-hero-portrait">
        <span className="vf-hero-tick tl" aria-hidden="true"></span>
        <span className="vf-hero-tick tr" aria-hidden="true"></span>
        <span className="vf-hero-tick bl" aria-hidden="true"></span>
        <span className="vf-hero-tick br" aria-hidden="true"></span>
        <img src="/images/about-photos/portrait.webp" alt="Sohum at a café, drinking iced coffee" width={320} height={400} fetchPriority="high" />
      </figure>

      <div className="vf-hero-copy">
        <p className="vf-hero-role">Product designer, Bengaluru</p>
        <p className="vf-hero-statement">
          I started out making things move. Now I design products, and I still care most about how they respond when you touch them.
        </p>
        <p className="vf-hero-aside">
          Currently at Bob Rides. Away from the desk I make 3D work and wait for birds with a 600mm lens.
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
          <a href={ROUTES.about} className="vf-link-underline">More about me</a>
        </div>
      </div>
    </section>
  );
}
