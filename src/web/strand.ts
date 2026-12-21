import type { SilkKind } from '../data/copy';
import { seeded, type Footing, type Hold, type Point } from './silk';

/** One taut thread. It rings in its first four modes, which is plenty to look and feel right. */
export class Strand implements Footing {
  amp = [0, 0, 0, 0];
  private age = 0;
  len = 100; y = 40;

  pluck(u: number, force: number) {
    this.amp = this.amp.map((a, i) => a * Math.exp(-this.age * (1.5 + i)) * 0.3 + (force * Math.sin((i + 1) * Math.PI * u)) / (i + 1) ** 1.4);
    this.age = 0;
  }
  get ringing() { return this.amp.some((a) => Math.abs(a) > 0.01) && this.age < 4; }
  step(dt: number) { this.age += dt; }
  at(u: number) {
    let y = 0;
    for (let i = 0; i < 4; i++) y += this.amp[i] * Math.exp(-this.age * (1.5 + i)) * Math.cos(this.age * 34 * (i + 1)) * Math.sin((i + 1) * Math.PI * u);
    return this.y + y;
  }
  hold(x: number, y: number): Hold & { distance: number } {
    const t = Math.max(0, Math.min(1, x / this.len));
    return { a: 0, b: 0, t, distance: Math.abs(this.at(t) - y) };
  }
  where(h: Hold): Point { return { x: h.t * this.len, y: this.at(h.t) }; }
  sway(x: number): Point { return { x: 0, y: this.at(x / this.len) - this.y }; }
}

/** Seven silks, seven ways of drawing a line. */
export function drawStrand(ctx: CanvasRenderingContext2D, s: Strand, kind: SilkKind, ink: string) {
  const path = (off: (u: number) => number = () => 0, from = 0, to = 1) => {
    ctx.beginPath();
    for (let k = 0; k <= 90; k++) { const u = from + ((to - from) * k) / 90; ctx.lineTo(u * s.len, s.at(u) + off(u)); }
    ctx.stroke();
  };
  ctx.strokeStyle = ctx.fillStyle = ink; ctx.lineCap = 'round'; ctx.lineWidth = 1.6;
  const dot = (u: number, r: number) => { ctx.beginPath(); ctx.arc(u * s.len, s.at(u), r, 0, 7); ctx.fill(); };
  const many = Math.round(s.len / 26), rand = seeded(5);
  if (kind === 'drag') { ctx.lineWidth = 3.2; path(); } else if (kind === 'spiral') { path(); for (let i = 1; i < many * 1.6; i++) dot(i / (many * 1.6), 2.6); } else if (kind === 'scaffold') { ctx.setLineDash([12, 9]); path(); ctx.setLineDash([]); } else if (kind === 'anchor') {
    path();
    for (const [a, b] of [[0, 0.07], [0.93, 1]]) path((u) => Math.sin(((u - a) / (b - a)) * Math.PI * 12) * 9, a, b);
  } else if (kind === 'glue') { path(); for (let i = 1; i < many * 0.6; i++) dot(i / (many * 0.6), 3.5 + rand() * 4.5); } else if (kind === 'wrap') { ctx.lineWidth = 1.1; for (let i = -3; i <= 3; i++) path((u) => i * 2.7 * Math.sin(Math.PI * Math.min(1, u * 5, (1 - u) * 5) * 0.5)); } else {
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let k = 0; k <= 700; k++) { const u = k / 700, a = u * s.len * 0.16; ctx.lineTo(u * s.len + Math.cos(a) * 9, s.at(u) + Math.sin(a * 1.13) * 9); }
    ctx.stroke();
  }
}
