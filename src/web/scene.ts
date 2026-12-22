/**
 * The forest behind the page: how its layers slide, where the moon is, how dark it gets,
 * and what looks back when your light passes over it.
 */
import { read } from './collection';
import { seeded } from './silk';

const scene = document.querySelector<HTMLElement>('#scene')!;
const canvas = scene.querySelector<HTMLCanvasElement>('.air')!, ctx = canvas.getContext('2d')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const touch = matchMedia('(hover: none)').matches;

const glow = scene.querySelector<HTMLElement>('.lamp')!;
let lit = '';
let w = 0, h = 0, page = 0, time = 0, before = 0, last = scrollY, running = false;
const lamp = { x: innerWidth * 0.62, y: innerHeight * 0.45, tx: innerWidth * 0.62, ty: innerHeight * 0.45, seen: 0, shown: 0 };

/* Writing a value that has not changed would still make the browser restyle every layer, so it doesn't. */
const written = new Map<string, string>();
const set = (name: string, value: number, unit = '', digits = 1) => {
  const text = value.toFixed(digits) + unit;
  if (written.get(name) !== text) { written.set(name, text); scene.style.setProperty(name, text); }
};

/**
 * Hangs the moon. The big web steers it, so it is always rising behind her; other pages leave it where it is.
 * `walked` is how far we have come into the clearing, `gone` how far the web has left the top of the screen.
 */
export function moon(x: number, y: number, r: number, light: number, walked: number, gone: number) {
  set('--moon-x', x, 'px'); set('--moon-y', y - gone * 0.62, 'px'); set('--moon-s', r / 300, '', 4); set('--moon-light', light, '', 3);
  set('--plate-y', Math.max(innerHeight * 0.3, y - gone * 0.2), 'px'); set('--in', walked, '', 3); set('--lift', gone, 'px', 0);
}
const steered = !!document.querySelector('#stage');

/*
 * The layers are stretched well past their own size and change scale as you scroll. Left as images, the browser redraws
 * them at screen size, tile by tile, on every frame, and a tile that comes late blinks. As a canvas each one is a single
 * picture that the graphics chip only has to move.
 */
for (const img of scene.querySelectorAll('img')) {
  const swap = async () => {
    await img.decode();
    // The swap must not cut the fade-in short, or start it again.
    await Promise.all(img.getAnimations().map((a) => a.finished));
    const c = document.createElement('canvas');
    c.className = img.className; c.width = img.naturalWidth; c.height = img.naturalHeight; c.style.animation = 'none';
    c.getContext('2d')!.drawImage(img, 0, 0);
    // An image taken out of its <picture> goes and fetches the desktop file, so the two leave together.
    const whole = img.closest('picture') ?? img;
    // One frame with both, so there is never one with neither.
    whole.after(c); requestAnimationFrame(() => requestAnimationFrame(() => whole.remove()));
  };
  // If anything goes wrong the image simply stays.
  swap().catch(() => {});
}
/** Soft round light and shade, painted once and stretched. */
function paint(where: string, stops: [at: number, color: string][], beyond = 'transparent') {
  const c = scene.querySelector<HTMLCanvasElement>(where)!, g = c.getContext('2d')!, r = c.width / 2, fill = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [at, color] of [...stops, [1, beyond] as const]) fill.addColorStop(at, color);
  g.fillStyle = fill; g.fillRect(0, 0, c.width, c.height);
}
paint('.halo', [[0, 'rgb(214 206 172 / 0.42)'], [0.38, 'rgb(214 206 172 / 0.42)'], [0.6, 'rgb(176 180 152 / 0.16)']], 'rgb(176 180 152 / 0)');
paint('.gloom', [[0, 'rgb(3 7 7 / 0)'], [24 / 156, 'rgb(3 7 7 / 0)'], [44 / 156, 'rgb(3 7 7 / 0.5)'], [78 / 156, 'rgb(3 7 7 / 0.86)']], 'rgb(3 7 7 / 0.86)');

/* Dust in the light. */
const speck = document.createElement('canvas');
speck.width = speck.height = 32;
{
  const g = speck.getContext('2d')!, c = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  c.addColorStop(0, 'rgba(240,236,214,1)'); c.addColorStop(0.25, 'rgba(226,228,204,.5)'); c.addColorStop(1, 'rgba(210,220,200,0)');
  g.fillStyle = c; g.fillRect(0, 0, 32, 32);
}
const rand = seeded(31);
const motes = Array.from({ length: innerWidth < 760 ? 22 : 48 }, () => ({ x: rand(), y: rand(), z: 0.25 + rand() ** 2 * 0.75, p: rand() * 7 }));

/*
 * A wolf spider's eyes throw light straight back at you, which is how people find them at night.
 * So these are only ever seen where the lamp falls, and they shut if it comes too close.
 */
const EYES = [[-1.5, 0, 1.25], [1.5, 0, 1.25], [-4.6, -2.8, 0.95], [4.6, -2.8, 0.95], [-5.2, 3, 0.55], [-1.8, 3.4, 0.6], [1.8, 3.4, 0.6], [5.2, 3, 0.55]];
interface Watcher { x: number; y: number; s: number; tilt: number; glow: number; hidden: number }
let watchers: Watcher[] = [];

function fit() {
  w = innerWidth; h = innerHeight; page = document.documentElement.scrollHeight;
  canvas.width = w; canvas.height = h;
  const r = seeded(5);
  // They live in the trees, so they scroll at the trees' speed and there are always a few within reach.
  const tall = h + (page - h) * 0.35;
  watchers = Array.from({ length: Math.round((w * tall) / 110000) }, () => ({ x: r() * w, y: r() * tall, s: 0.8 + r() * 0.9, tilt: (r() - 0.5) * 0.7, glow: 0, hidden: 0 }));
  dim();
}

/* How dark it is behind each part of the page, blended as one hands over to the next. */
const parts = [...document.querySelectorAll<HTMLElement>('[data-veil]')];
function dim() {
  let sum = 0, all = 0;
  for (const p of parts) {
    const b = p.getBoundingClientRect(), share = Math.max(0, Math.min(b.bottom, h) - Math.max(b.top, 0));
    sum += share * Number(p.dataset.veil); all += share;
  }
  set('--veil', all ? sum / all : 0.5, '', 3);
  set('--p', calm.matches ? 0 : clamp(scrollY / (page - h || 1)), '', 4);
  // On the story pages the moon simply rises out of view as you read.
  if (!steered) { const y = h * (w < 760 ? 0.2 : 0.34); set('--moon-x', w * (w < 760 ? 0.62 : 0.79), 'px'); set('--moon-y', y - scrollY * 0.5, 'px'); set('--moon-s', Math.min(h * 0.24, w * 0.32) / 300, '', 4); set('--plate-y', Math.max(h * 0.26, y - scrollY * 0.12), 'px'); set('--lift', scrollY, 'px', 0); }
}

function draw(dt: number) {
  time += dt;
  const moved = calm.matches ? 0 : scrollY - last; last = scrollY;
  lamp.x += (lamp.tx - lamp.x) * Math.min(1, dt * 5); lamp.y += (lamp.ty - lamp.y) * Math.min(1, dt * 5);
  lamp.shown += ((time - lamp.seen < 7 || touch ? 1 : 0.35) - lamp.shown) * Math.min(1, dt * 2);
  if (touch && !calm.matches) { lamp.tx = w * (0.5 + Math.sin(time * 0.31) * 0.42); lamp.ty = h * (0.45 + Math.sin(time * 0.23 + 2) * 0.34); }
  if (!touch) {
    glow.style.transform = `translate3d(${lamp.x.toFixed(1)}px, ${lamp.y.toFixed(1)}px, 0)`;
    const shown = lamp.shown.toFixed(2); if (shown !== lit) { lit = shown; glow.style.opacity = shown; }
  }

  ctx.clearRect(0, 0, w, h);
  for (const m of motes) {
    if (!calm.matches) {
      m.x += (Math.sin(time * 0.23 + m.p) * 0.006 + 0.003) * m.z * dt; m.y += (Math.cos(time * 0.17 + m.p) * 0.005 - 0.004) * m.z * dt - (moved * m.z * 0.4) / h;
      m.x -= Math.floor(m.x); m.y -= Math.floor(m.y);
    }
    const x = m.x * w, y = m.y * h, near = clamp(1 - Math.hypot(x - lamp.x, y - lamp.y) / 380);
    ctx.globalAlpha = (0.1 + near * 0.55 * lamp.shown) * (0.7 + 0.3 * Math.sin(time * 0.9 + m.p));
    const r = 1.6 + m.z * 4.4; ctx.drawImage(speck, x - r, y - r, r * 2, r * 2);
  }

  if (!read<number>('no-spiders', 0)) {
    const shift = scrollY * 0.35;
    for (const e of watchers) {
      const y = e.y - shift;
      if (y < -20 || y > h + 20) { e.glow = 0; continue; }
      const d = Math.hypot(e.x - lamp.x, y - lamp.y);
      if (d < 64) e.hidden = time + 3.5;
      const want = e.hidden > time ? 0 : clamp((300 - d) / 170) * lamp.shown;
      e.glow += (want - e.glow) * Math.min(1, dt * (want < e.glow ? 14 : 3));
      if (e.glow < 0.02) continue;
      ctx.save(); ctx.translate(e.x, y); ctx.rotate(e.tilt); ctx.scale(e.s, (time + e.x) % 5.3 < 0.12 ? e.s * 0.15 : e.s);
      for (const [ex, ey, er] of EYES) {
        ctx.globalAlpha = e.glow * 0.35; ctx.drawImage(speck, ex - er * 3.4, ey - er * 3.4, er * 6.8, er * 6.8);
        ctx.globalAlpha = e.glow; ctx.fillStyle = '#e3f0c4'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

function loop(now: number) {
  if (!running) return;
  // Dust drifts slowly enough that phones can draw it at half speed.
  if (!touch || now - before > 28) { draw(Math.min(0.05, (now - before) / 1000)); before = now; }
  requestAnimationFrame(loop);
}
function sync() {
  const should = !document.hidden && !document.querySelector('dialog[open]');
  if (should && !running) { running = true; before = performance.now(); requestAnimationFrame(loop); }
  running = should;
}

addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { lamp.tx = e.clientX; lamp.ty = e.clientY; lamp.seen = time; } }, { passive: true });
addEventListener('scroll', dim, { passive: true });
addEventListener('resize', fit);
addEventListener('load', fit);
addEventListener('night', sync);
document.addEventListener('visibilitychange', sync);
fit(); sync();
