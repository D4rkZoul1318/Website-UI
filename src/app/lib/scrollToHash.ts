import type { MouseEvent } from 'react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

/** Space to leave above a section so its heading clears the fixed bars. Case
 * studies add a second bar on phones, so measure it rather than assume. */
function barOffset() {
  const sectionBar = document.querySelector('.mobile-nav-fallback');
  return Math.max(80, Math.ceil(sectionBar?.getBoundingClientRect().bottom ?? 0));
}

/** True while focus moves to a section that is still scrolling into view, so
 * SmoothScroll doesn't jump there at once. */
export const focusTravel = { active: false };

/** The next Tab press then continues from the section, not from the link. */
function moveFocus(el: HTMLElement) {
  if (el.tabIndex < 0) el.tabIndex = -1;
  focusTravel.active = true;
  el.focus({ preventScroll: true });
  focusTravel.active = false;
}

/**
 * Scrolls to #id. Every in-page link has to come through here: SmoothScroll
 * moves the page with a transform, so the browser's own hash-jump scrolls the
 * wrong element, and the page then snaps back on the next press, making that
 * click miss its target.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTo(el, true, `top top+=${barOffset()}`);
    moveFocus(el);
    return;
  }
  el.style.scrollMarginTop = `${barOffset()}px`;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  moveFocus(el);
}

/** For a hash present on page load, which can beat SmoothScroll's deferred
 * ScrollSmoother.create(): waits briefly for it before scrolling. */
export function scrollToHashTarget(id: string) {
  let attempts = 0;
  const tryScroll = () => {
    if (ScrollSmoother.get() || attempts++ >= 20) scrollToSection(id);
    else setTimeout(tryScroll, 100);
  };
  tryScroll();
}

/**
 * onClick for "#id" and "/path#id" links. Links to another page are left
 * alone; App.tsx's useHashScroll handles the hash once that page loads.
 */
export function handleHashLinkClick(e: MouseEvent<HTMLAnchorElement>, href: string, currentPathname: string) {
  const [pathname, hash] = href.split('#');
  if (!hash || (pathname && pathname !== currentPathname)) return;
  e.preventDefault();
  history.pushState(null, '', `#${hash}`);
  scrollToSection(hash);
}
