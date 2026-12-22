import type { BugId } from '../data/copy';

/** The five kinds, and the odd one that isn't a bug at all. */
export type Insect = BugId | 'feature';

const TAU = Math.PI * 2;

/** Draws one bug at the origin, facing right, about 26 units long. */
export function drawBug(ctx: CanvasRenderingContext2D, id: Insect, time: number, fluttering = true) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const flap = fluttering ? Math.sin(time * 60) * 0.45 : 0.15;
  const wing = (x: number, len: number, wide: number, fill: string, tilt = 0.5) => {
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(x, s * 2.5); ctx.rotate(s * (Math.PI - tilt - flap));
      ctx.beginPath(); ctx.ellipse(len / 2, 0, len / 2, wide, 0, 0, TAU);
      ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
      ctx.restore();
    }
  };
  const legs = (color: string, spread: number, from = -4, to = 5) => {
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = from + ((to - from) * i) / 2, w = fluttering ? Math.sin(time * 18 + i * 2 + s) * 1.2 : 0;
      ctx.moveTo(x, s * 3); ctx.lineTo(x + (i - 1) * 3 + w, s * spread);
    }
    ctx.stroke();
  };
  const oval = (x: number, y: number, a: number, b: number, fill: string | CanvasGradient) => {
    ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill();
  };
  const eyes = (x: number, y: number, r: number, fill = '#fff') => {
    for (const s of [-1, 1]) { oval(x, s * y, r, r, fill); oval(x + r * 0.3, s * y, r * 0.5, r * 0.5, '#12161f'); }
  };

  if (id === 'null') {
    legs('#93a4b8', 9);
    oval(-5, 0, 8.5, 5.6, '#51647c'); oval(4, 0, 5.6, 5, '#6f849d');
    wing(2, 17, 4.6, 'rgba(214,230,248,.42)');
    // Nothing inside: an empty-set mark on its back.
    ctx.strokeStyle = '#e8f0f9'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(-6, 0, 3, 0, TAU); ctx.moveTo(-9, 3.6); ctx.lineTo(-3, -3.6); ctx.stroke();
    eyes(9, 3, 2.8, '#ff9a80');
  } else if (id === 'offbyone') {
    // Its outline and its body don't quite agree on where it is.
    ctx.strokeStyle = 'rgba(255,214,110,.75)'; ctx.lineWidth = 1; ctx.setLineDash([2.4, 2.4]);
    ctx.beginPath(); ctx.ellipse(-2, -7, 12, 4.4, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    legs('#d8b04a', 9);
    wing(3, 15, 3.4, 'rgba(255,240,200,.4)', 0.35);
    oval(-4, 0, 10, 4, '#f2c14e'); oval(6, 0, 4.4, 3.9, '#c98f1f');
    ctx.fillStyle = '#6a4508'; for (const x of [-10, -6, -2]) ctx.fillRect(x, -3.3, 1.9, 6.6);
    eyes(8.6, 2.2, 2.1);
  } else if (id === 'race') {
    legs('#8fd4e8', 10, -5, 5);
    oval(-2, 0, 11, 7, '#1c8db0');
    ctx.strokeStyle = '#0b4e66'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(6, 0); ctx.stroke();
    ctx.strokeStyle = '#dff6ff'; ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-10, s * 3.6); ctx.lineTo(4, s * 3.6); ctx.stroke(); }
    oval(8, 0, 4.6, 4.8, '#0f6b88'); eyes(10.4, 2.6, 2);
  } else if (id === 'leak') {
    legs('#8fbf72', 11);
    const g = ctx.createRadialGradient(-5, -4, 1, -2, 0, 12);
    g.addColorStop(0, '#e2f7c4'); g.addColorStop(0.5, '#93cc62'); g.addColorStop(1, '#4e8a34');
    oval(-2, 0, 11.5, 9.6, g); oval(9, 0, 4.2, 4.4, '#5f9a41'); eyes(11, 2.4, 2);
    for (let i = 0; i < 3; i++) { const u = (time * 0.8 + i / 3) % 1; oval(-12 - u * 11, (i - 1) * 4, 2.2 * (1 - u), 2.2 * (1 - u), 'rgba(170,226,120,.8)'); }
  } else if (id === 'feature') {
    // A firefly, lit from behind. Nothing else on the web glows.
    const beat = 0.75 + Math.sin(time * 3) * 0.25, glow = ctx.createRadialGradient(-9, 0, 1, -9, 0, 30);
    glow.addColorStop(0, `rgba(255,226,120,${0.85 * beat})`); glow.addColorStop(0.35, `rgba(255,200,80,${0.3 * beat})`); glow.addColorStop(1, 'rgba(255,200,80,0)');
    oval(-9, 0, 30, 30, glow);
    legs('#c9a56a', 9);
    oval(-8, 0, 7.5, 5, '#ffe27a'); oval(1, 0, 6.5, 4.8, '#5a3a22');
    wing(3, 17, 4.6, 'rgba(255,240,200,.45)', 0.7);
    oval(7.5, 0, 4, 4, '#e8743b'); eyes(9.6, 2.3, 2);
  } else {
    wing(2, 18, 8.5, 'rgba(206,184,255,.5)', 0.95);
    wing(-3, 13, 6.5, 'rgba(176,150,246,.5)', 0.3);
    ctx.strokeStyle = '#d9c9ff'; ctx.lineWidth = 1;
    ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(8, s * 1.5); ctx.quadraticCurveTo(13, s * 3, 15, s * 8); } ctx.stroke();
    oval(-2, 0, 10, 3.7, '#9a7ee6'); oval(7, 0, 3.8, 3.6, '#c7b3ff'); eyes(8.6, 2.1, 1.9);
  }
  ctx.restore();
}

/** The parcel she leaves behind. */
export function drawParcel(ctx: CanvasRenderingContext2D, time: number, amount: number) {
  ctx.save();
  ctx.globalAlpha *= amount;
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 8.5, 0, 0, TAU); ctx.fillStyle = 'rgba(232,240,250,.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,142,170,.75)'; ctx.lineWidth = 0.9;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 4.6, 0, 2.4, 8.2 - Math.abs(i) * 1.3, 0.35 + Math.sin(time * 9 + i) * 0.05, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
