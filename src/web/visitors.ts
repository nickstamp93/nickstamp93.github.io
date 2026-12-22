/** Bugs that blunder into the front-page web while someone is reading. */
import { bugs, type BugId } from '../data/copy';
import { drawBug, drawParcel, type Insect } from './bugs';
import { caught, kinds } from './collection';
import type { Hold, Point, Silk } from './silk';
import type { Spider } from './spider';

interface Visitor {
  id: Insect; state: 'in' | 'stuck' | 'wrapped' | 'out';
  x: number; y: number; from: Point; to: Point; hold: Hold; t: number; turn: number;
  scale: number; alpha: number; dodged: boolean; hunted: boolean; mate: Visitor | null; kick: number;
  /** Seconds since she came over to look at it. Only the feature gets looked at. */ met: number;
}

const STAY = 11;
/** How long she looks a feature over before letting it go. */
const LOOK = 1.4;

export class Visitors {
  private all: Visitor[] = [];
  private wait = 5;
  constructor(private spider: Spider, private strike: (x: number, y: number, force: number) => void, private pluck: (n: number) => void,
    /** A leak was left too long. */ private burst: (x: number, y: number) => void, /** One was caught here. */ private got: (id: Insect, x: number, y: number) => void) {}

  get hunting() { return this.all.some((v) => v.hunted && v.state === 'stuck'); }

  clear() { this.all = []; this.wait = 4; }

  private spot(silk: Silk, blocked: (x: number, y: number) => boolean, near?: Point): Point {
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.34 + Math.random() * 0.46;
      const x = near ? near.x + Math.cos(a) * 74 : Math.cos(a) * r * silk.width, y = near ? near.y + Math.sin(a) * 74 : Math.sin(a) * r * silk.height;
      if (!blocked(x, y)) return { x, y };
    }
    return { x: silk.width * 0.4, y: -silk.height * 0.3 };
  }

  private invite(silk: Silk, blocked: (x: number, y: number) => boolean, still: boolean) {
    // Lean towards kinds they haven't met, so the set is finishable.
    const fresh = bugs.filter((b) => !caught(b.id));
    const pool = fresh.length && Math.random() < 0.75 ? fresh : bugs;
    // Not before their first catch, or they'd have nothing to tell it apart from.
    const treat = kinds() > 0 && Math.random() < 0.15;
    const id: Insect = treat ? 'feature' : pool[Math.floor(Math.random() * pool.length)].id;
    const make = (near?: Point): Visitor => {
      const to = this.spot(silk, blocked, near), a = Math.random() * Math.PI * 2;
      const from = { x: to.x + Math.cos(a) * 700, y: to.y + Math.sin(a) * 520 - 160 };
      return { id, state: 'in', x: from.x, y: from.y, from, to, hold: silk.hold(to.x, to.y), t: still ? 1 : 0, turn: 0, scale: id === 'leak' ? 0.7 : 1, alpha: 1, dodged: false, hunted: false, mate: null, kick: 0, met: 0 };
    };
    const one = make();
    this.all.push(one);
    if (id === 'race') { const two = make(one.to); one.mate = two; two.mate = one; this.all.push(two); }
  }

  /** Someone clicked here. True if a bug was listening. */
  tap(x: number, y: number, silk: Silk, blocked: (x: number, y: number) => boolean) {
    let best: Visitor | null = null, d = 44;
    for (const v of this.all) {
      const e = Math.hypot(v.x - x, v.y - y);
      if (v.state === 'stuck' && e < d) { best = v; d = e; }
    }
    if (!best) return false;
    if (best.id === 'offbyone' && !best.dodged) {
      best.dodged = true; best.t = 0;
      const next = this.spot(silk, blocked, best);
      best.hold = silk.hold(next.x, next.y);
      this.strike(next.x, next.y, 160); this.pluck(9);
      return true;
    }
    best.hunted = true;
    return true;
  }

  step(dt: number, silk: Silk, open: boolean, pointer: Point | null, blocked: (x: number, y: number) => boolean, still: boolean) {
    this.wait -= dt;
    // A parcel still fading, or one flying off, doesn't hold up the next.
    const busy = this.all.some((v) => v.state === 'in' || v.state === 'stuck');
    if (open && this.wait < 0 && !busy) { this.invite(silk, blocked, still); this.wait = 4 + Math.random() * 3; }
    const prey = this.all.filter((v) => v.hunted && v.state === 'stuck')
      .sort((a, b) => Math.hypot(a.x - this.spider.pos.x, a.y - this.spider.pos.y) - Math.hypot(b.x - this.spider.pos.x, b.y - this.spider.pos.y))[0];
    if (prey) {
      // She stops short of a feature, so they can see what she is looking at.
      const ex = this.spider.pos.x - prey.x, ey = this.spider.pos.y - prey.y, gap = prey.id === 'feature' ? (46 * this.spider.size) / (Math.hypot(ex, ey) || 1) : 0;
      this.spider.go(prey.x + ex * gap, prey.y + ey * gap);
    }

    for (const v of this.all) {
      const px = v.x, py = v.y;
      if (v.state === 'in') {
        v.t += dt / 2.1;
        const e = Math.min(1, v.t), w = Math.sin(e * 15) * 34 * (1 - e);
        v.x = v.from.x + (v.to.x - v.from.x) * e; v.y = v.from.y + (v.to.y - v.from.y) * e + w;
        if (v.t >= 1) { v.state = 'stuck'; v.t = 0; v.hold = silk.hold(v.to.x, v.to.y); this.strike(v.to.x, v.to.y, 380); this.pluck(4); }
      } else if (v.state === 'stuck') {
        v.t += dt;
        const p = silk.where(v.hold), k = v.dodged && v.t < 0.25 ? v.t / 0.25 : 1;
        v.x += (p.x - v.x) * k; v.y += (p.y - v.y) * k;
        if (v.id === 'leak') v.scale = 0.7 + Math.min(1, v.t / STAY) * 1.5;
        v.kick -= dt;
        if (v.kick < 0 && !still) { v.kick = 0.5 + Math.random() * 0.9; v.turn += (Math.random() - 0.5) * 0.9; this.strike(v.x, v.y, 70); }
        if (v.met) {
          v.met += dt;
          if (v.met > LOOK) this.leave(v);
        } else if (v === prey && Math.hypot(this.spider.pos.x - v.x, this.spider.pos.y - v.y) < (v.id === 'feature' ? 52 * this.spider.size : 26)) {
          this.pluck(v.id === 'feature' ? 12 : 7);
          if (v.id === 'feature') { v.met = 0.001; this.spider.hop = 1; this.got(v.id, v.x, v.y); continue; }
          v.state = 'wrapped'; v.t = 0;
          if (!v.mate || v.mate.state === 'wrapped') this.got(v.id, v.x, v.y);
        } else if (v.t > STAY && !v.hunted) {
          if (v.id === 'leak') { this.strike(v.x, v.y, 900); this.burst(v.x, v.y); }
          this.leave(v);
        }
      } else if (v.state === 'wrapped') {
        v.t += dt;
        const p = silk.where(v.hold); v.x = p.x; v.y = p.y;
        // One of a pair works loose again if its partner is left alone.
        if (v.mate && v.mate.state === 'stuck' && !v.mate.hunted) { if (v.t > 5) { this.leave(v); this.leave(v.mate); } } else if (v.t > 3) v.alpha -= dt * 1.4;
      } else {
        v.t += dt; v.x += (v.to.x - v.from.x) * dt; v.y += (v.to.y - v.from.y) * dt - 120 * dt * v.t; v.alpha -= dt * 0.7;
      }
      if (v.state === 'in' || v.state === 'out') v.turn = Math.atan2(v.y - py, v.x - px);
      if (v.id === 'heisen' && (v.state === 'in' || v.state === 'stuck')) {
        const seen = pointer && Math.hypot(pointer.x - v.x, pointer.y - v.y) < 120;
        v.alpha += ((seen ? 0.04 : 1) - v.alpha) * Math.min(1, dt * 9);
      }
    }
    this.all = this.all.filter((v) => v.alpha > 0.02 || (v.id === 'heisen' && v.state !== 'out' && v.state !== 'wrapped'));
  }

  private leave(v: Visitor) {
    v.state = 'out'; v.t = 0; v.hunted = false;
    const a = Math.random() * Math.PI * 2;
    v.from = { x: 0, y: 0 }; v.to = { x: Math.cos(a) * 320, y: -Math.abs(Math.sin(a)) * 260 };
  }

  draw(ctx: CanvasRenderingContext2D, time: number, size: number, still: boolean) {
    for (const v of this.all) {
      ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.turn); ctx.scale(size * v.scale, size * v.scale);
      ctx.globalAlpha = Math.max(0, v.alpha);
      if (v.state === 'wrapped') drawParcel(ctx, time, Math.min(1, v.t * 5)); else drawBug(ctx, v.id, still ? 0 : time, !still);
      ctx.restore();
    }
  }
}
