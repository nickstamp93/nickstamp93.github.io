/** She runs round something, laying web from the edges in, until it is covered. */
import { allCaught } from './collection';
import { calm, clamp, fit, player, yarn } from './player';
import type { Footing, Hold, Point } from './silk';
import { sound } from './sound';
import { Spider } from './spider';

const TAU = Math.PI * 2, SPOKES = 18, RINGS = 12, TURNS = 3;
/** In seconds: the spokes shoot out, she runs her rounds, and it lets go again. */
const SHOOT = 0.4, FADE = 0.45;

interface Options {
  /** How far down the middle of the web sits, 0 to 1. */ hub: number;
  /** Her size. */ size: number;
  /** For something long and low with a spider of its own nearby: rings stay round, and nobody is drawn laying them. */ alone?: boolean;
  /** Seconds her rounds take. */ run: number;
  /** Seconds before it lets go by itself. Stays until told otherwise if left out. */ stay?: number;
}

export class Cover implements Footing {
  private mid: Point = { x: 0, y: 0 }; private w = 1; private h = 1;
  private time = 0; private state: 'off' | 'on' | 'going' = 'off'; private left = 0; private struck = 0;
  private readonly her: Spider;
  private readonly wake: () => void;

  constructor(private canvas: HTMLCanvasElement, private o: Options) {
    // Not up with the fields: she feels for the web at once, and that needs the options.
    this.her = new Spider(this, { x: 0, y: 0 });
    this.wake = player(canvas, (dt) => this.tick(dt));
    addEventListener('resize', this.wake); addEventListener('yarn', this.wake);
  }

  start() {
    this.state = 'on'; this.time = calm.matches ? 99 : 0; this.struck = 0; this.left = 1;
    this.measure(); this.her.moveTo(this, this.path(0)); this.wake();
  }
  stop() { if (this.state === 'on') { this.state = 'going'; this.left = calm.matches ? 0 : 1; this.wake(); } }

  private measure() { this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight; this.mid = { x: this.w / 2, y: this.h * this.o.hub }; }
  /** Spoke `i` at `r`, 0 at the middle to 1 past the corners. */
  private spot(i: number, r: number): Point {
    const a = (i / SPOKES) * TAU - Math.PI / 2, rx = this.w * (this.o.alone ? 0.52 : 0.72), ry = this.o.alone ? rx : Math.max(this.mid.y, this.h - this.mid.y) * 1.44;
    return { x: this.mid.x + Math.cos(a) * rx * r, y: this.mid.y + Math.sin(a) * ry * r };
  }
  where({ a, b, t }: Hold): Point {
    const p = this.spot(b, a / RINGS), q = this.spot(b + 1, a / RINGS), sag = 1 - 0.22 * t * (1 - t);
    return { x: this.mid.x + (p.x + (q.x - p.x) * t - this.mid.x) * sag, y: this.mid.y + (p.y + (q.y - p.y) * t - this.mid.y) * sag };
  }
  hold(x: number, y: number) {
    let best = { a: 1, b: 0, t: 0, distance: Infinity };
    for (let a = 1; a <= RINGS; a++) for (let b = 0; b < SPOKES; b++) for (let k = 0; k < 4; k++) {
      const h = { a, b, t: k / 4 }, p = this.where(h), distance = Math.hypot(p.x - x, p.y - y);
      if (distance < best.distance) best = { ...h, distance };
    }
    return best;
  }
  sway() { return { x: 0, y: 0 }; }

  /** Her way round, 0 to 1. She keeps inside the edges, so the first lap follows them. */
  private path(u: number): Point {
    const p = this.spot(u * TURNS * SPOKES, 1 - u), edge = 26 * this.o.size;
    return { x: clamp(p.x, edge, this.w - edge), y: clamp(p.y, edge, this.h - edge) };
  }

  private tick(dt: number) {
    const { w, h, ctx } = fit(this.canvas), { her, o } = this;
    if (this.state === 'off') return false;
    if (w !== this.w || h !== this.h) { this.measure(); if (this.time > SHOOT + o.run) her.moveTo(this, this.mid); }
    this.time += dt;
    if (this.state === 'going' && (this.left -= dt / FADE) <= 0) { this.state = 'off'; ctx.clearRect(0, 0, w, h); return false; }

    const shot = clamp(this.time / SHOOT), u = clamp((this.time - SHOOT / 2) / o.run), done = u >= 1, laid = u * TURNS * SPOKES;
    her.size = o.size; her.still = calm.matches; her.yarn = yarn(); her.green = allCaught();
    if (done) { her.go(this.mid.x, this.mid.y); her.walk(dt, Math.PI / 2); } else {
      const from = her.pos, to = this.path(u);
      if (Math.hypot(to.x - from.x, to.y - from.y) > 0.5) her.heading = Math.atan2(to.y - from.y, to.x - from.x);
      her.pos = to; her.target = to;
      if (laid > this.struck) { sound.pluck(2 + Math.round(u * 10), 0.35); this.struck += SPOKES / 4; }
    }
    her.update(dt);

    ctx.globalAlpha = Math.max(0, this.left); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(224,230,218,.42)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < SPOKES; i++) { const p = this.spot(i, shot); ctx.moveTo(this.mid.x, this.mid.y); ctx.lineTo(p.x, p.y); }
    ctx.stroke();
    // Each lap lays a band of rings right behind her, the outermost first.
    const band = RINGS / TURNS;
    ctx.fillStyle = 'rgba(224,230,218,.055)'; ctx.strokeStyle = 'rgba(236,233,222,.5)'; ctx.lineWidth = 1.3;
    for (let lap = 0; lap < TURNS; lap++) for (let b = 0; b < SPOKES; b++) {
      const part = clamp(laid - lap * SPOKES - b);
      if (!part) continue;
      const top = RINGS - lap * band, along = (a: number, back = false) => { for (let k = 0; k <= 5; k++) { const p = this.where({ a, b, t: ((back ? 5 - k : k) / 5) * part }); if (k || back) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } };
      ctx.beginPath(); along(top); along(top - band, true); ctx.fill();
      ctx.beginPath(); for (let a = top; a > top - band; a--) along(a); ctx.stroke();
    }
    if (!o.alone) her.draw(ctx);
    ctx.globalAlpha = 1;

    if (done && o.stay && this.state === 'on' && this.time > SHOOT + o.run + o.stay) this.stop();
    return this.state === 'going' || !done || !her.resting || Boolean(o.stay);
  }
}
