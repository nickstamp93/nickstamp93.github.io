/**
 * There is one spider on the page. She leaves the big web along the thread that ties it to the
 * right, lowers herself from there, and hangs beside the page until you scroll back up.
 * main.ts has her while she is on the web, below.ts while she is on the thread; this is what they share.
 */
import { calm } from './player';
import type { Point } from './silk';

/** How she looked as she changed hands, in screen pixels, so nothing jumps. */
export interface Pose extends Point { size: number; heading: number }

/** Her size on the hanging thread. */
export const SMALL = 0.5;

export const handoff = {
  /** True while she hangs on the thread. */
  away: false,
  /** Where the thread is tied, on screen while the web is still pinned. */
  knot: { x: 0, y: 0 } as Point,
  /** Set by below.ts. Both draw at once, so she is never missing or doubled for a frame. */
  take: (_from: Pose | null) => {},
  giveBack: (): Pose => ({ x: 0, y: 0, size: SMALL, heading: 0 }),
};

/** Narrow screens have no room for the thread, and with reduced motion she stays put and the other one fades in. */
export const travels = () => !calm.matches && innerWidth > 1080;
/** The height she hangs at when the thread is first let out. */
export const hangAt = () => Math.round(innerHeight * 0.18);
