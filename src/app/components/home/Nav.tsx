import { Pause, Play } from 'lucide-react';
import { setMotionPaused, useMotionPaused } from '../../lib/motionPause';
import { useEffect, useMemo, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../routes';
import { PillNav } from './PillNav';
import { handleHashLinkClick } from '../../lib/scrollToHash';

// Work/Contact are same-page anchors on the homepage; prefixing the route
// makes them work as "go home, then scroll" links from every other page too
// (App.tsx's useHashScroll handles the scroll-into-view once we land there;
// handleHashLinkClick below handles clicking them while already on Home).
const LINKS: { href: string; label: string; target?: string; rel?: string; ariaLabel?: string }[] = [
  { href: `${ROUTES.home}#work`, label: 'Work' },
  { href: ROUTES.explorations, label: 'Explorations' },
  { href: ROUTES.about, label: 'About' },
  { href: `${ROUTES.home}#contact`, label: 'Contact' },
  {
    href: '/Sohum_Bhatnagar_Resume.pdf',
    label: 'Resume ↗',
    target: '_blank',
    rel: 'noopener noreferrer',
    ariaLabel: 'Resume ↗ (opens in new tab)',
  },
];

/** Writes the width straight to the bar, so scrolling never re-renders the nav. */
function ScrollProgress() {
  const fill = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      fill.current!.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div ref={fill} className="vf-nav-fill" />;
}

function useISTClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function MotionButton() {
  const paused = useMotionPaused();
  const label = paused ? 'Play moving content' : 'Pause moving content';
  return (
    <button type="button" className="vf-nav-motion" aria-label={label} title={label} onClick={() => setMotionPaused(!paused)}>
      {paused ? <Play size={16} fill="currentColor" aria-hidden="true" /> : <Pause size={16} fill="currentColor" aria-hidden="true" />}
    </button>
  );
}

function Clock() {
  return <span className="vf-nav-clock">IST · {useISTClock()}</span>;
}

export function Nav() {
  const location = useLocation();

  const activeHref =
    location.pathname === ROUTES.explorations ? ROUTES.explorations
    : location.pathname === ROUTES.about ? ROUTES.about
    : '';

  // Memoized so PillNav's items prop keeps the same array/function
  // references across re-renders that don't actually change the route
  // (the clock ticking every second, scroll-progress updates, ...) — its
  // load-in animation effect depends on `items`, and a fresh array every
  // second was replaying that fade/slide-in on every tick, reading as a
  // constant jitter in the nav links.
  const navItems = useMemo(
    () => LINKS.map((l) => ({
      ...l,
      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => handleHashLinkClick(e, l.href, location.pathname),
    })),
    [location.pathname]
  );

  return createPortal(
    <header className="vf-nav">
      <div className="vf-nav-bar">
        <a href={ROUTES.home} className="vf-logo">
          <img src="/SB.png" alt="Sohum Bhatnagar" className="vf-logo-mark" />
          <span>/ Viewfinder</span>
        </a>
        <PillNav
          items={navItems}
          activeHref={activeHref}
          baseColor="var(--ink)"
          pillTextColor="var(--ink)"
          hoveredPillTextColor="var(--terracotta-ink)"
          theme="light"
        />
        <div className="vf-nav-right">
          <MotionButton />
          <Clock />
          <a href="mailto:sohum1311@gmail.com" className="btn btn--small">●&nbsp;&nbsp;Available</a>
        </div>
      </div>
      <div className="vf-nav-track">
        <ScrollProgress />
      </div>
    </header>,
    document.getElementById('fixed-ui-root')!
  );
}
