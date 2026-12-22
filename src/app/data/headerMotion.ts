import type { MotionClip } from './motion';

/** Festive home screen headers, in the order they were made.
 * Files: /public/motion/headers/<slug>.{mp4,webp} */
const wide = { width: 786, height: 640 };
const phone = { width: 480, height: 1040 };

export const HEADER_CLIPS: MotionClip[] = [
  { slug: 'diya-road', title: 'Diya road', note: 'An auto drives past a row of diyas and lights them on the way.', round: 'Diwali', width: 786, height: 800 },
  { slug: 'launch-rockets', title: 'Launch rockets', note: 'A button sends rockets up behind the greeting.', round: 'Diwali', width: 786, height: 720 },
  { slug: 'diwali-lights-off', title: 'Lights off', note: 'The header starts dark and asks you to light it.', round: 'Diwali', ...wide },
  { slug: 'diwali-lights-on', title: 'Lights on', note: 'One tap lights the lantern, the diyas and the string of bulbs.', round: 'Diwali', ...wide },
  { slug: 'mystery-card', title: 'Mystery card', note: 'A sealed envelope that only the person you send it to can open.', round: 'Diwali', ...wide },
  { slug: 'tap-glowing-pill', title: 'Glowing pill', note: 'The dark header again, with a button that glows.', round: 'Diwali', width: 786, height: 560 },

  { slug: 'santa-drop', title: 'Santa drop', note: 'A sleigh flies over and leaves a gift.', round: 'A gift from Santa', ...phone },
  { slug: 'snow-globe', title: 'Snow globe', note: 'Shake the phone and the globe gives up its gift.', round: 'A gift from Santa', ...phone },
  { slug: 'santa-took-auto', title: 'Santa takes an auto', note: 'The gift arrives on the roof of an auto.', round: 'A gift from Santa', ...phone },
  { slug: 'air-dropped', title: 'Air-dropped', note: 'The gift comes down on a parachute.', round: 'A gift from Santa', ...phone },
  { slug: 'frosted-window', title: 'Frosted window', note: 'The frost clears and shows a gift on the other side.', round: 'A gift from Santa', width: 480, height: 958 },
  { slug: 'pick-bauble', title: 'Pick a bauble', note: 'One bauble on the tree is gold. Tap it and a card opens.', round: 'A gift from Santa', ...phone },
  { slug: 'santa-captain', title: 'Santa is your captain', note: 'Santa drives up in an auto and hands over the gift.', round: 'A gift from Santa', ...phone },

  { slug: 'gift-tree-open', title: 'Gift under the tree', note: 'The gift grows out of the header and opens.', round: 'Gifts in the header', ...phone },
  { slug: 'globe-shake', title: 'Shake the globe', note: 'The same idea with a snow globe.', round: 'Gifts in the header', ...phone },
  { slug: 'pip-pops-out', title: 'Pip pops out', note: 'A snowman called Pip jumps out of the box.', round: 'Gifts in the header', ...phone },

  { slug: 'honk-lights', title: 'Honk to light the tree', note: 'Tap to honk. The lights climb the tree and Santa flies past.', round: 'Lighting the tree', ...wide },
  { slug: 'light-paint', title: 'Light painting', note: 'The headlight draws the tree in the air.', round: 'Lighting the tree', ...wide },
  { slug: 'merry-ride', title: 'Merry ride', note: 'No tap needed. The auto arrives, the bulbs come on and snow settles on the search bar.', round: 'Lighting the tree', ...wide },

  { slug: 'gift-cta-button', title: 'Gift with a real button', note: 'The gift stays in the header, now with a clear button.', round: 'While you wait', ...wide },
  { slug: 'snowy-night-wait', title: 'Gift while you wait', note: 'The gift moves to the screen where you wait for a captain.', round: 'While you wait', ...phone },
  { slug: 'gift-opens-in-card', title: 'Opens in the card', note: 'The gift opens inside its card, so the search stays in view.', round: 'While you wait', ...phone },

  { slug: 'nutcracker-card', title: 'Nutcracker', note: 'Paper clouds, a paper sleigh and a nutcracker peeking over them.', round: 'Paper town', ...wide },
  { slug: 'nutcracker-waves', title: 'Nutcracker waves', note: 'He stands up, waves and ducks back down.', round: 'Paper town', ...wide },
  { slug: 'paper-city', title: 'Paper city', note: 'A cut-paper city in the snow, with a tree delivered by car.', round: 'Paper town', ...wide },

  { slug: 'cozy-road-comp', title: 'First road', note: 'A small red car winds past trees and a log cabin.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-your-layout', title: 'New layout', note: 'The cabin moves back and the road gets longer.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-downhill', title: 'Downhill', note: 'The car starts at the top and drives down.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-first', title: 'Tree-shaped road', note: 'The road folds into the shape of a Christmas tree.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-half-tree', title: 'Half tree', note: 'Half of the tree shape, running off the edge of the screen.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-half-tree-red', title: 'Half tree, red', note: 'The same road on a red evening.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-red-car', title: 'Red, tidied up', note: 'The red version with a steadier road.', round: 'Cozy road', ...wide },
  { slug: 'cozy-road-santa', title: 'Santa on a bike', note: 'The one I kept. Santa rides down a snowy road and drops off a gift.', round: 'Cozy road', width: 786, height: 560, final: true },
];
