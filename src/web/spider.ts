/**
 * A ladybird spider seen from above. Nothing here is a canned animation: she has a position
 * and a heading, and each of her eight feet holds a real thread until her body has moved too
 * far, then steps to a new one. The walk comes out of that.
 */
import type { Footing, Hold, Point } from './silk';

const UPPER = 25, LOWER = 33;
/** Front to back: where each foot likes to be, and where the leg joins the body. */
const STANCE = [
  { angle: 0.42, reach: 50, hipX: 6.5, hipY: 4.5 },
  { angle: 1.02, reach: 42, hipX: 3, hipY: 6 },
  { angle: 1.95, reach: 40, hipX: -0.5, hipY: 6 },
  { angle: 2.62, reach: 51, hipX: -3.5, hipY: 5 },
];

interface Leg {
  side: 1 | -1; row: number; gait: 0 | 1;
  hold: Hold | null; loose: Point;
  foot: Point; from: Point; t: number; time: number;
}

const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export class Spider {
  pos: Point; target: Point;
  heading = Math.PI / 2;
  size = 1;
  /** Stretches her stance; only the workshop page changes it. */
  reach = 1;
  /** Drawn as a ball of thread instead, for anyone who would rather not. */
  yarn = false;
  still = false;
  look: Point | null = null;
  wave = 0;
  hop = 0;
  private wantWave = false;
  private speed = 0;
  private roll = 0;
  private last: Point;
  private body: Point;
  private legs: Leg[] = [];
  private burst = 0;
  private time = 0;

  constructor(private silk: Footing, at: Point) {
    this.pos = { ...at }; this.target = { ...at }; this.last = { ...at }; this.body = { ...at };
    for (let row = 0; row < 4; row++) for (const side of [1, -1] as const) {
      this.legs.push({
        side, row, gait: ((row + (side === 1 ? 0 : 1)) % 2) as 0 | 1, hold: null,
        loose: { ...at }, foot: { ...at }, from: { ...at }, t: 1, time: 0.1,
      });
    }
    this.plant();
  }

  moveTo(silk: Footing, at: Point) {
    this.silk = silk;
    this.pos = { ...at }; this.target = { ...at }; this.last = { ...at }; this.body = { ...at };
    this.plant();
  }

  /** Put every foot straight down, no stepping. */
  plant() {
    for (const leg of this.legs) {
      const p = this.ideal(leg);
      this.choose(leg, p);
      leg.foot = this.footTarget(leg); leg.t = 1;
    }
  }

  get resting() { return Math.hypot(this.target.x - this.pos.x, this.target.y - this.pos.y) < 3; }

  go(x: number, y: number) {
    this.target = { x, y };
    if (this.still) { this.pos = { x, y }; this.last = { x, y }; this.body = { x, y }; this.plant(); }
  }

  /** Walk under her own steam. During the build, main.ts places her instead. */
  walk(dt: number, faceWhenIdle: number) {
    const ex = this.target.x - this.pos.x, ey = this.target.y - this.pos.y;
    const d = Math.hypot(ex, ey);
    // Spiders run in bursts, with tiny pauses to feel the web.
    this.burst += dt;
    const pausing = d > 120 && this.burst % 0.62 > 0.5;
    const want = d < 2 ? 0 : Math.min(560 * this.size, d * 7) * (pausing ? 0.12 : 1);
    this.speed += (want - this.speed) * Math.min(1, dt * 14);
    if (d > 0.5) {
      const go = Math.min(d, this.speed * dt);
      this.pos.x += (ex / d) * go; this.pos.y += (ey / d) * go;
    }
    let face = faceWhenIdle;
    if (d > 8) face = Math.atan2(ey, ex);
    else if (this.look) face = Math.atan2(this.look.y - this.pos.y, this.look.x - this.pos.x);
    this.heading += turn(this.heading, face) * Math.min(1, dt * (d > 8 ? 12 : 5));
  }

  threaten(on: boolean) { this.wantWave = on; }

  update(dt: number) {
    this.time += dt;
    const vx = (this.pos.x - this.last.x) / (dt || 1), vy = (this.pos.y - this.last.y) / (dt || 1);
    this.last = { ...this.pos };
    const speed = Math.hypot(vx, vy);
    this.roll += speed * dt * 0.05;
    this.wave += ((this.wantWave && speed < 20 ? 1 : 0) - this.wave) * Math.min(1, dt * 9);
    this.hop = Math.max(0, this.hop - dt * 2.6);

    const sway = this.silk.sway(this.pos.x, this.pos.y);
    const ease = this.still ? 1 : Math.min(1, dt * 18);
    const sx = this.pos.x + sway.x;
    const sy = this.pos.y + sway.y;
    this.body.x += (sx - this.body.x) * (speed > 30 ? 1 : ease);
    this.body.y += (sy - this.body.y) * (speed > 30 ? 1 : ease);

    const lead = Math.min(0.06, 16 / (speed || 1));
    const stepping = [0, 0];
    for (const l of this.legs) if (l.t < 1) stepping[l.gait]++;
    for (const leg of this.legs) {
      const want = this.ideal(leg);
      want.x += vx * lead; want.y += vy * lead;
      if (leg.row === 0 && this.wave > 0.35) {
        // Front pair up: the ladybird spider's "that's close enough".
        const a = this.heading + leg.side * (0.36 + Math.sin(this.time * 7 + leg.side) * 0.13);
        const r = 52 * this.size;
        const up = { x: this.body.x + Math.cos(a) * r, y: this.body.y + Math.sin(a) * r };
        leg.foot.x += (up.x - leg.foot.x) * Math.min(1, dt * 14);
        leg.foot.y += (up.y - leg.foot.y) * Math.min(1, dt * 14);
        leg.hold = null; leg.loose = { ...leg.foot }; leg.t = 1;
        continue;
      }
      if (leg.t < 1) {
        leg.t = Math.min(1, leg.t + dt / leg.time);
        const to = this.footTarget(leg), e = leg.t * leg.t * (3 - 2 * leg.t);
        const lift = Math.sin(leg.t * Math.PI) * 4 * this.size;
        const out = this.heading + leg.side * STANCE[leg.row].angle;
        leg.foot.x = leg.from.x + (to.x - leg.from.x) * e + Math.cos(out) * lift;
        leg.foot.y = leg.from.y + (to.y - leg.from.y) * e + Math.sin(out) * lift;
        continue;
      }
      leg.foot = this.footTarget(leg);
      const off = Math.hypot(want.x - leg.foot.x, want.y - leg.foot.y);
      const far = Math.hypot(leg.foot.x - this.body.x, leg.foot.y - this.body.y) > 62 * this.size * this.reach;
      if (far || (off > 16 * this.size && stepping[1 - leg.gait] === 0)) {
        leg.from = { ...leg.foot }; leg.t = 0;
        leg.time = Math.max(0.045, 0.14 - speed * 0.00016);
        this.choose(leg, want);
        stepping[leg.gait]++;
      }
    }
  }

  private ideal(leg: Leg): Point {
    const s = STANCE[leg.row], a = this.heading + leg.side * s.angle;
    return { x: this.body.x + Math.cos(a) * s.reach * this.reach * this.size, y: this.body.y + Math.sin(a) * s.reach * this.reach * this.size };
  }

  private choose(leg: Leg, p: Point) {
    const h = this.silk.hold(p.x, p.y);
    leg.hold = h.distance < 13 * this.size ? h : null;
    leg.loose = { ...p };
  }

  private footTarget(leg: Leg) { return leg.hold ? this.silk.where(leg.hold) : { ...leg.loose }; }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    if (this.yarn) this.drawYarn(ctx); else this.drawSpider(ctx);
    ctx.restore();
  }

  private drawSpider(ctx: CanvasRenderingContext2D) {
    const upper = UPPER * this.reach, lower = LOWER * this.reach;
    const S = this.size * (1 + Math.sin(this.hop * Math.PI) * 0.22);
    const c = Math.cos(this.heading), s = Math.sin(this.heading), b = this.body;
    const place = (x: number, y: number) => ({ x: b.x + (c * x - s * y) * S, y: b.y + (s * x + c * y) * S });

    const limbs = this.legs.map((leg) => {
      const st = STANCE[leg.row], hip = place(st.hipX, st.hipY * leg.side);
      let ex = leg.foot.x - hip.x, ey = leg.foot.y - hip.y;
      const raw = Math.hypot(ex, ey) || 1, d = Math.max(8 * S, Math.min(raw, (upper + lower) * S * 0.985));
      ex /= raw; ey /= raw;
      const along = (d * d + (upper * upper - lower * lower) * S * S) / (2 * d);
      const rise = Math.sqrt(Math.max(0, upper * upper * S * S - along * along));
      // Two ways to bend a knee; hers point away from the body, back legs swept behind.
      const bend = leg.side * (leg.row < 2 ? -1 : 1);
      const knee = { x: hip.x + ex * along - ey * rise * -bend, y: hip.y + ey * along + ex * rise * -bend };
      return { hip, knee, foot: { x: hip.x + ex * d, y: hip.y + ey * d }, front: leg.row === 0 };
    });

    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const mix = (p: Point, q: Point, t: number) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
    const line = (p: Point, q: Point, w: number, style: string) => {
      ctx.strokeStyle = style; ctx.lineWidth = w * S;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    };
    // Moonlit edge first, so black legs still read against a dark sky.
    for (const l of limbs) {
      const w = l.front ? 1.2 : 1;
      line(l.hip, l.knee, 5 * w, '#7f93ad'); line(l.knee, l.foot, 3.5 * w, '#7f93ad');
    }
    for (const l of limbs) {
      const w = l.front ? 1.2 : 1;
      line(l.hip, l.knee, 3.6 * w, '#10131a');
      line(l.knee, mix(l.knee, l.foot, 0.6), 2.6 * w, '#10131a');
      line(mix(l.knee, l.foot, 0.6), l.foot, 1.7 * w, '#10131a');
      line(mix(l.hip, l.knee, 0.86), mix(l.hip, l.knee, 0.97), 3.2 * w, '#e9eef4');
      line(mix(l.knee, l.foot, 0.5), mix(l.knee, l.foot, 0.58), 2.3 * w, '#e9eef4');
    }

    ctx.translate(b.x, b.y); ctx.rotate(this.heading); ctx.scale(S, S);
    const breath = 1 + Math.sin(this.time * 2.1) * 0.018;

    // Abdomen: vermilion, four black spots, a dark velvet edge.
    ctx.save(); ctx.translate(-17, 0); ctx.scale(breath, breath);
    ctx.beginPath(); ctx.ellipse(0, 0, 15.5, 13.2, 0, 0, Math.PI * 2);
    const back = ctx.createRadialGradient(4, -5, 1, 0, 0, 16);
    back.addColorStop(0, '#ff7a55'); back.addColorStop(0.45, '#f0431f'); back.addColorStop(0.86, '#c22a10'); back.addColorStop(1, '#2a0d0a');
    ctx.fillStyle = back; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#0d0f14'; ctx.stroke();
    for (const [x, y, r] of [[4.4, -4.9, 2.7], [4.4, 4.9, 2.7], [-4.6, -4.4, 2.2], [-4.6, 4.4, 2.2]]) {
      ctx.beginPath(); ctx.arc(x, y, r + 0.75, 0, Math.PI * 2); ctx.fillStyle = '#ffd9c9'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#14100f'; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(5, -7.4, 5, 1.7, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,240,230,.4)'; ctx.fill();
    ctx.restore();

    // Head and thorax.
    ctx.beginPath(); ctx.ellipse(2.5, 0, 9.6, 8.4, 0, 0, Math.PI * 2);
    const head = ctx.createRadialGradient(5, -3, 1, 2, 0, 10);
    head.addColorStop(0, '#49566b'); head.addColorStop(0.55, '#1a1f2a'); head.addColorStop(1, '#0c0e13');
    ctx.fillStyle = head; ctx.fill();
    ctx.lineWidth = 0.8; ctx.strokeStyle = '#7f93ad'; ctx.stroke();

    let gx = 0.9, gy = 0;
    if (this.look) {
      const a = Math.atan2(this.look.y - b.y, this.look.x - b.x) - this.heading;
      gx = Math.cos(a) * 1.1; gy = Math.sin(a) * 1.1;
    }
    const blink = this.time % 4.7 < 0.11 ? 0.12 : 1;
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(9, side * 3.7); ctx.scale(blink, 1);
      ctx.beginPath(); ctx.arc(0, 0, 3.3, 0, Math.PI * 2); ctx.fillStyle = '#f4f7fb'; ctx.fill();
      ctx.beginPath(); ctx.arc(gx, gy, 2.05, 0, Math.PI * 2); ctx.fillStyle = '#0a0c11'; ctx.fill();
      ctx.beginPath(); ctx.arc(gx + 0.6, gy - 0.7, 0.65, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.arc(6, side * 6.9, 1.1, 0, Math.PI * 2); ctx.fillStyle = '#dfe7f0'; ctx.fill();
    }
  }

  private drawYarn(ctx: CanvasRenderingContext2D) {
    const r = 17 * this.size * (1 + Math.sin(this.hop * Math.PI) * 0.22);
    ctx.translate(this.body.x, this.body.y);
    const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 3);
    glow.addColorStop(0, 'rgba(255,190,160,.5)'); glow.addColorStop(1, 'rgba(255,190,160,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(this.roll);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    const ball = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 1, 0, 0, r);
    ball.addColorStop(0, '#ff8a66'); ball.addColorStop(1, '#c22a10');
    ctx.fillStyle = ball; ctx.fill(); ctx.clip();
    ctx.lineWidth = 1.1 * this.size; ctx.strokeStyle = 'rgba(255,226,212,.6)';
    for (let k = 0; k < 3; k++) {
      ctx.rotate(1.05);
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.02, Math.abs(i) * r * 0.32 + 0.5, 0, i < 0 ? Math.PI : 0, i < 0 ? 0 : Math.PI); ctx.stroke();
      }
    }
  }
}
