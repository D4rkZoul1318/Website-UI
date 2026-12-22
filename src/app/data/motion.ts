/** One exported motion piece. Files live in /public/motion/<group>/<slug>.{mp4,webp};
 * the poster is always the clip's own first shown frame, so nothing jumps on play. */
export type MotionClip = {
  slug: string;
  title: string;
  /** One plain line on what was tried. */
  note: string;
  /** Round or family, in the order it was made. */
  round: string;
  width: number;
  height: number;
  /** Set on the version that was picked. */
  final?: boolean;
};
