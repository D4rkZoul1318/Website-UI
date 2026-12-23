import { useSyncExternalStore } from 'react';

/** The visitor's pause button for everything that moves by itself (WCAG 2.2.2).
 * Kept for the visit, because each link loads a new page. */
const KEY = 'motion-paused';
const listeners = new Set<() => void>();

// Browsers that block site storage throw on any access to it.
function read() { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } }
function write(next: boolean) { try { sessionStorage.setItem(KEY, next ? '1' : '0'); } catch { /* lasts for this page only */ } }

let paused = read();
// CSS loops stop through this attribute; see interactions.css.
const mark = () => document.documentElement.toggleAttribute('data-motion-paused', paused);
mark();

export const isMotionPaused = () => paused;

export function setMotionPaused(next: boolean) {
  paused = next;
  write(next);
  mark();
  listeners.forEach((fn) => fn());
}

export function onMotionPause(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export const useMotionPaused = () => useSyncExternalStore(onMotionPause, isMotionPaused);
