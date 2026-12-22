/**
 * The web itself: an orb web built the way a spider lays one out (frame, radials, spiral),
 * with a damped wave equation running over its nodes. Every node stores only its displacement
 * from rest, so a pluck travels outwards, reflects off the frame and dies away.
 */
export interface Point { x: number; y: number }
/** A spot on a thread, so feet and dew stay attached while the silk moves. */
export interface Hold { a: number; b: number; t: number }

/** Anything she can stand on: the big web, the night shift's loose threads, or thin air. */
export interface Footing {
  hold(x: number, y: number): Hold & { distance: number };
  where(h: Hold): Point;
  /** How far the silk has carried a spot from rest. */
  sway(x: number, y: number): Point;
}

/** A hole something tore. `at` is each thread's turn, 0 to 1, when she mends it. */
export interface Hole { x: number; y: number; r: number; age: number; mended: number; cuts: { a: number; b: number; at: number; pulls: [number, number] }[] }

const TAU = Math.PI * 2;
const HOME = 32;
const STEP = 1 / 120;
export const TURNS = 3;

export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Silk implements Footing {
  tension = 2100;
  damping = 2.4;
  readonly n: number;
  readonly m = 15;
  readonly hub: number;
  readonly count: number;
  /** Rest position, displacement, velocity, and last drawn position. */
  readonly rx: Float32Array; readonly ry: Float32Array;
  readonly dx: Float32Array; readonly dy: Float32Array;
  readonly vx: Float32Array; readonly vy: Float32Array;
  readonly px: Float32Array; readonly py: Float32Array;
  readonly weight: Float32Array;
  readonly angle: number[] = [];
  /** Spiral segments ordered by when the spider lays them. `at` runs 0 to 1. */
  readonly spiral: { a: number; b: number; at: number }[] = [];
  /** Outer outline: radial ends and corner knots, in angular order. */
  readonly frame: ({ node: number } | { corner: number })[] = [];
  readonly corners: { knot: Point; far: Point }[] = [];
  private readonly near: Int16Array;
  private readonly pull: Float32Array;
  private readonly home: Float32Array;
  readonly holes: Hole[] = [];
  /** How much of each torn thread is back, 0 to 1. A thread that isn't in here is whole. */
  private readonly torn = new Map<number, number>();
  private held = -1;
  private hx = 0; private hy = 0;
  private spare = 0;
  wind = 1;

  constructor(readonly width: number, readonly height: number, spokes: number) {
    const rand = seeded(93);
    const n = (this.n = spokes);
    const m = this.m;
    // Per radial: m spiral crossings and one end on the frame. Then the hub.
    this.hub = n * (m + 1);
    this.count = this.hub + 1;
    const f = () => new Float32Array(this.count);
    this.rx = f(); this.ry = f(); this.dx = f(); this.dy = f();
    this.vx = f(); this.vy = f(); this.px = f(); this.py = f();
    this.weight = f(); this.home = f().fill(HOME);
    this.near = new Int16Array(this.count * 4).fill(-1);
    this.pull = new Float32Array(this.count * 4);

    const knots: { angle: number; r: number }[] = [];
    for (let k = 0; k < 7; k++) {
      knots.push({ angle: ((k + 0.25 + (rand() - 0.5) * 0.4) / 7) * TAU, r: 1.16 + rand() * 0.16 });
    }
    for (const k of knots) {
      const c = Math.cos(k.angle), s = Math.sin(k.angle);
      const reach = k.r + 1.1;
      this.corners.push({
        knot: { x: c * k.r * width, y: s * k.r * height },
        far: { x: c * reach * width + (rand() - 0.5) * 120, y: s * reach * height + (rand() - 0.5) * 120 },
      });
    }
    /** Distance from the hub to the frame polygon in a given direction. */
    const edge = (a: number) => {
      for (let k = 0; k < 7; k++) {
        const p = knots[k], q = knots[(k + 1) % 7];
        const span = (q.angle - p.angle + TAU) % TAU, into = (a - p.angle + TAU) % TAU;
        if (into <= span) {
          return (p.r * q.r * Math.sin(span)) / (p.r * Math.sin(into) + q.r * Math.sin(span - into));
        }
      }
      return 1.1;
    };

    const inner = 0.12;
    for (let i = 0; i < n; i++) {
      const a = ((i + (rand() - 0.5) * 0.34) / n) * TAU;
      this.angle.push(a);
      const end = edge((a + TAU) % TAU);
      const c = Math.cos(a), s = Math.sin(a);
      for (let j = 0; j <= m; j++) {
        const step = (j + i / n + (rand() - 0.5) * 0.16) / m;
        const r = j === m ? end : end * 0.93 * (inner + (1 - inner) * step);
        const k = this.id(i, j);
        this.rx[k] = c * r * width;
        this.ry[k] = s * r * height;
      }
      this.home[this.id(i, m)] = 900;
    }

    const link = (a: number, b: number, w: number) => {
      for (const [p, q] of [[a, b], [b, a]]) {
        for (let s = 0; s < 4; s++) {
          if (this.near[p * 4 + s] < 0) { this.near[p * 4 + s] = q; this.pull[p * 4 + s] = w; break; }
        }
      }
    };
    for (let i = 0; i < n; i++) {
      this.near[this.id(i, 0) * 4] = this.hub;
      this.pull[this.id(i, 0) * 4] = 1;
      for (let j = 0; j < m; j++) link(this.id(i, j), this.id(i, j + 1), 1);
    }
    const band = m / TURNS;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const last = i === n - 1;
        if (last && j === m - 1) continue;
        const a = this.id(i, j), b = last ? this.id(0, j + 1) : this.id(i + 1, j);
        link(a, b, 0.34);
        const sweep = ((this.angle[i] + TAU / 4 + TAU) % TAU) / TAU;
        this.spiral.push({ a, b, at: (Math.floor((m - 1 - j) / band) + sweep) / TURNS });
      }
    }
    this.spiral.sort((p, q) => p.at - q.at);

    const outline = [
      ...this.angle.map((a, i) => ({ a: (a + TAU) % TAU, v: { node: this.id(i, m) } })),
      ...knots.map((k, i) => ({ a: k.angle % TAU, v: { corner: i } })),
    ].sort((p, q) => p.a - q.a);
    this.frame.push(...outline.map((o) => o.v));
    this.settle(0);
  }

  id(i: number, j: number) { return i * (this.m + 1) + j; }

  step(dt: number, time: number) {
    this.spare = Math.min(this.spare + dt, 0.05);
    while (this.spare >= STEP) { this.integrate(); this.spare -= STEP; }
    this.settle(time);
  }

  private integrate() {
    const { dx, dy, vx, vy, near, pull, home, count, hub, n, tension } = this;
    const damp = Math.exp(-this.damping * STEP);
    for (let k = 0; k < count; k++) {
      let ax = -home[k] * dx[k], ay = -home[k] * dy[k] + this.weight[k];
      if (k === hub) {
        let sx = 0, sy = 0;
        for (let i = 0; i < n; i++) { const q = this.id(i, 0); sx += dx[q]; sy += dy[q]; }
        ax += tension * 3 * (sx / n - dx[k]);
        ay += tension * 3 * (sy / n - dy[k]);
      } else {
        for (let s = k * 4; s < k * 4 + 4; s++) {
          const q = near[s];
          if (q < 0) continue;
          ax += tension * pull[s] * (dx[q] - dx[k]);
          ay += tension * pull[s] * (dy[q] - dy[k]);
        }
      }
      vx[k] = (vx[k] + ax * STEP) * damp;
      vy[k] = (vy[k] + ay * STEP) * damp;
    }
    for (let k = 0; k < count; k++) { dx[k] += vx[k] * STEP; dy[k] += vy[k] * STEP; }
    if (this.held >= 0) {
      const h = this.held;
      dx[h] += (this.hx - dx[h]) * 0.6; dy[h] += (this.hy - dy[h]) * 0.6;
      vx[h] = vy[h] = 0;
    }
  }

  /** Works out where everything is drawn this frame, with a slow breeze on top. */
  private settle(time: number) {
    for (let k = 0; k < this.count; k++) {
      const x = this.rx[k], y = this.ry[k];
      const breeze = Math.sin(time * 0.7 + x * 0.004 + y * 0.002) * 2.2 + Math.sin(time * 1.63 + y * 0.006) * 0.9;
      this.px[k] = x + this.dx[k] + breeze * this.wind;
      this.py[k] = y + this.dy[k] + breeze * 0.35 * this.wind;
    }
  }

  nearest(x: number, y: number) {
    let best = 0, d = Infinity;
    for (let k = 0; k < this.count; k++) {
      if (this.torn.size && !this.attached(k)) continue;
      const ex = this.px[k] - x, ey = this.py[k] - y, e = ex * ex + ey * ey;
      if (e < d) { d = e; best = k; }
    }
    return { node: best, distance: Math.sqrt(d) };
  }

  /** Closest place on any thread around a point. */
  hold(x: number, y: number): Hold & { distance: number } {
    const { node, distance: reach } = this.nearest(x, y);
    let best = { a: node, b: node, t: 0, distance: reach };
    for (let s = 0; s < 4; s++) {
      const q = this.near[node * 4 + s];
      if (q < 0 || this.whole(node, q) < 1) continue;
      const ax = this.px[node], ay = this.py[node], ux = this.px[q] - ax, uy = this.py[q] - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1)));
      const distance = Math.hypot(ax + ux * t - x, ay + uy * t - y);
      if (distance < best.distance) best = { a: node, b: q, t, distance };
    }
    return best;
  }

  where(h: Hold): Point {
    return {
      x: this.px[h.a] + (this.px[h.b] - this.px[h.a]) * h.t,
      y: this.py[h.a] + (this.py[h.b] - this.py[h.a]) * h.t,
    };
  }

  sway(x: number, y: number): Point {
    const { node } = this.nearest(x, y);
    return { x: this.px[node] - this.rx[node], y: this.py[node] - this.ry[node] };
  }

  /** Push every node near a point. */
  strike(x: number, y: number, ix: number, iy: number, radius: number) {
    for (let k = 0; k < this.count; k++) {
      const d = Math.hypot(this.px[k] - x, this.py[k] - y);
      if (d > radius) continue;
      const f = (1 - d / radius) ** 2;
      this.vx[k] += ix * f; this.vy[k] += iy * f;
    }
  }

  private key(a: number, b: number) { return Math.min(a, b) * this.count + Math.max(a, b); }

  /** How much of the thread between two neighbours is there, 0 to 1. */
  whole(a: number, b: number) { return this.torn.size ? this.torn.get(this.key(a, b)) ?? 1 : 1; }

  /** Whether any thread still reaches this node. */
  attached(k: number) {
    if (k === this.hub) return true;
    for (let s = k * 4; s < k * 4 + 4; s++) if (this.near[s] >= 0 && this.whole(k, this.near[s]) === 1) return true;
    return false;
  }

  private slot(a: number, b: number) { for (let s = a * 4; s < a * 4 + 4; s++) if (this.near[s] === b) return s; return -1; }

  /** Rips a hole. Radials that hold up one of the `keep` nodes nearby stay, so nothing is left hanging from thin air. */
  tear(x: number, y: number, r: number, keep: number[]) {
    const spared = new Set(keep.filter((k) => Math.hypot(this.rx[k] - x, this.ry[k] - y) < r + 40).map((k) => Math.floor(k / (this.m + 1))));
    const hole: Hole = { x, y, r, age: 0, mended: 0, cuts: [] };
    const cut = (a: number, b: number, reach: number) => {
      const ex = (this.rx[a] + this.rx[b]) / 2 - x, ey = (this.ry[a] + this.ry[b]) / 2 - y, d = Math.hypot(ex, ey);
      if (d > reach || this.torn.has(this.key(a, b))) return;
      const p = this.slot(a, b), q = this.slot(b, a);
      hole.cuts.push({ a, b, at: ((Math.atan2(ey, ex) + TAU) % TAU) / TAU, pulls: [this.pull[p], this.pull[q]] });
      this.pull[p] = this.pull[q] = 0;
      this.torn.set(this.key(a, b), 0);
    };
    for (const s of this.spiral) cut(s.a, s.b, r);
    for (let i = 0; i < this.n; i++) if (!spared.has(i)) for (let j = 0; j < this.m - 1; j++) cut(this.id(i, j), this.id(i, j + 1), r * 0.66);
    if (hole.cuts.length) this.holes.push(hole);
  }

  /** Lays a hole's threads again, a little more each call. True once it is closed. */
  mend(hole: Hole, amount: number) {
    hole.mended += amount;
    hole.cuts = hole.cuts.filter((c) => {
      const laid = Math.max(0, Math.min(1, (hole.mended - c.at * 0.85) / 0.15));
      if (laid < 1 && hole.mended < 1) { this.torn.set(this.key(c.a, c.b), laid); return true; }
      this.torn.delete(this.key(c.a, c.b));
      this.pull[this.slot(c.a, c.b)] = c.pulls[0]; this.pull[this.slot(c.b, c.a)] = c.pulls[1];
      return false;
    });
    if (hole.cuts.length) return false;
    this.holes.splice(this.holes.indexOf(hole), 1);
    return true;
  }

  grab(node: number, x: number, y: number) {
    this.held = node;
    const ex = x - this.rx[node], ey = y - this.ry[node], d = Math.hypot(ex, ey) || 1;
    // Silk stretches a long way, but resists more the further it goes.
    const give = 260 * (1 - Math.exp(-d / 260));
    this.hx = (ex / d) * give; this.hy = (ey / d) * give;
  }

  release() {
    const stretch = this.held < 0 ? 0 : Math.hypot(this.dx[this.held], this.dy[this.held]);
    this.held = -1;
    return stretch;
  }

  /** Free node closest to a rest position. */
  pick(x: number, y: number, taken: Set<number>) {
    let best = 0, d = Infinity;
    for (let i = 0; i < this.n; i++) for (let j = 1; j < this.m; j++) {
      const k = this.id(i, j), e = Math.hypot(this.rx[k] - x, this.ry[k] - y);
      if (e < d && !taken.has(k)) { d = e; best = k; }
    }
    taken.add(best);
    return best;
  }
}
