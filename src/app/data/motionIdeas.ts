import type { MotionClip } from './motion';
import { HEADER_CLIPS } from './headerMotion';
import { LOADER_CLIPS } from './loaderMotion';

export type MotionVersion = MotionClip & { src: string; poster: string };

/** One tile on Explorations: an idea, and every version of it in the order they were made. */
export type MotionIdea = {
  slug: string;
  title: string;
  caption: string;
  /** Masonry height of the tile. */
  height: number;
  /** Second of the tile clip that its poster shows, so playing starts from the poster. */
  start: number;
  versions: MotionVersion[];
  /** Index of the version on the tile, which opens first. */
  opensAt: number;
};

const versionsIn = (group: string, clips: MotionClip[]): MotionVersion[] =>
  clips.map((clip) => ({
    ...clip,
    src: `/motion/${group}/${clip.slug}.mp4`,
    poster: `/motion/${group}/${clip.slug}.webp`,
  }));

const VERSIONS = [...versionsIn('loaders', LOADER_CLIPS), ...versionsIn('headers', HEADER_CLIPS)];

function idea(slug: string, title: string, shows: string, height: number, start: number, caption?: string): MotionIdea {
  const versions = VERSIONS.filter((version) => version.round === title);
  return {
    slug, title, height, start, versions,
    caption: caption ?? `${versions.length} versions`,
    opensAt: versions.findIndex((version) => version.slug === shows),
  };
}

/** Tile clips are /public/motion/tiles/<slug>.{mp4,webp}, cropped to the artwork. */
export const MOTION_IDEAS: MotionIdea[] = [
  idea('cozy-road', 'Cozy road', 'cozy-road-santa', 480, 3, 'Santa skipped the reindeer. Scrub his ride.'),
  idea('finding-a-ride', 'Finding a ride', 'finding-auto', 480, 0),
  idea('gta-loaders', 'GTA loaders', 'gta-vector', 840, 0.5),
  idea('race-loaders', 'Race loaders', 'race-rev-dial', 620, 2.5),
  idea('gta-prizes', 'GTA prizes', 'gta-prize-orbit', 560, 1),
  idea('santa', 'A gift from Santa', 'santa-took-auto', 680, 3),
  idea('gta-draw', 'GTA draw', 'gta-halo-spin', 560, 1.5),
  idea('diwali', 'Diwali', 'diwali-lights-on', 520, 4),
  idea('gta-coins', 'GTA coins', 'gta-coin-curtain', 620, 3),
  idea('small-moments', 'Small moments', 'payment-done', 560, 2, '7 animations'),
  idea('gta-home', 'GTA on the home screen', 'gta-hero', 398, 3),
  idea('paper-town', 'Paper town', 'nutcracker-waves', 620, 1),
  idea('gifts-in-header', 'Gifts in the header', 'gift-tree-open', 500, 2.9),
  idea('while-you-wait', 'While you wait', 'gift-cta-button', 600, 3),
];
