import type { MotionClip } from "./motion";

/** Loaders and small motion, in the order they were made.
 * Files: /public/motion/loaders/<slug>.{mp4,webp} */
export const LOADER_CLIPS: MotionClip[] = [
  { slug: "bike-dark-road", title: "Bike on a dark road", note: "The bike stays still and the lane dashes slide under it.", round: "Finding a ride", width: 786, height: 420 },
  { slug: "iso-road-bike", title: "Road block, bike", note: "A small block of road with hedges sliding past the bike.", round: "Finding a ride", width: 786, height: 348 },
  { slug: "iso-road-auto", title: "Road block, auto", note: "The same road and hedges with an auto on top.", round: "Finding a ride", width: 786, height: 348 },
  { slug: "iso-road-car", title: "Road block, car", note: "The same road and hedges with a hatchback.", round: "Finding a ride", width: 786, height: 348 },
  { slug: "iso-road-suv", title: "Road block, SUV", note: "The same road and hedges with an SUV.", round: "Finding a ride", width: 786, height: 348 },
  { slug: "iso-bushes-bike", title: "Round bushes, bike", note: "Round bushes in place of the straight hedges.", round: "Finding a ride", width: 786, height: 348 },
  { slug: "bike-dashes-streaks", title: "Even dashes and streaks", note: "Evenly spaced dashes under the bike, with thin streaks passing it.", round: "Finding a ride", width: 786, height: 428 },
  { slug: "finding-oversized-dashes", title: "Big blocks", note: "Large white blocks pass the bike on top of the lane dashes and blue streaks.", round: "Finding a ride", width: 786, height: 440 },
  { slug: "perspective-dashes", title: "Dashes only", note: "A row of slanted lane dashes sliding along with no vehicle.", round: "Finding a ride", width: 786, height: 276 },
  { slug: "finding-auto", title: "Finding an auto", note: "Lane dashes run under the auto while blue streaks pass it.", round: "Finding a ride", width: 530, height: 386, final: true },
  { slug: "iso-canopy-auto", title: "Round bushes, auto", note: "The round bushes again, with an auto on the road.", round: "Finding a ride", width: 722, height: 320 },
  { slug: "race-lights-out-v1", title: "Lights out, first try", note: "The same lights in grey, with the leading app in large type.", round: "Race loaders", width: 480, height: 1038 },
  { slug: "race-lights-out-v2", title: "Lights out", note: "Five red lights fill up, then the leading app takes over the panel.", round: "Race loaders", width: 480, height: 1036 },
  { slug: "race-lanes", title: "Lanes", note: "Each app gets a lane. I replaced diagonal stripes with continuous streaks.", round: "Race loaders", width: 480, height: 1036, final: true },
  { slug: "race-rev-dial", title: "Rev dial", note: "A rev counter climbs while the wait time drops.", round: "Race loaders", width: 480, height: 1036 },
  { slug: "race-slot-reels", title: "Slot reels", note: "Four reels spin and stop on the app name. Rapido could not fit in four.", round: "Race loaders", width: 480, height: 1036 },
  { slug: "race-reels-searching", title: "Reels, still searching", note: "The reels keep turning while the apps are asked.", round: "Race loaders", width: 480, height: 1038 },
  { slug: "race-reels-six", title: "Six reels, Rapido", note: "Two more reels, so Rapido fits.", round: "Race loaders", width: 480, height: 1038 },
  { slug: "race-reels-six-ola", title: "Six reels, Ola", note: "Short names drop the empty reels and move to the middle.", round: "Race loaders", width: 480, height: 1038 },

  { slug: "softer-search", title: "Softer search", note: "Light runs along the streets of the map.", round: "Small moments", width: 480, height: 1040 },
  { slug: "offline-breakdown", title: "No internet", note: "The car rolls in and breaks down.", round: "Small moments", width: 480, height: 1040 },
  { slug: "ola-linked", title: "Ola linked", note: "A ring grows around the logo when the account is linked.", round: "Small moments", width: 480, height: 1038 },
  { slug: "all-set", title: "All set", note: "All three apps are linked, with a little confetti.", round: "Small moments", width: 480, height: 1038 },
  { slug: "payment-done", title: "Payment done", note: "The tick draws, coins fly out and the receipt slides up.", round: "Small moments", width: 480, height: 1040 },
  { slug: "best-fare-lock", title: "Best fare lock", note: "Four fares appear, then the best one is picked out.", round: "Small moments", width: 480, height: 1040 },
  { slug: "welcome-four", title: "Four become one", note: "Four ride apps come together and turn into bob.", round: "Small moments", width: 480, height: 1040, final: true },
];
