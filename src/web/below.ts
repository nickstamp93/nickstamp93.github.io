/** Everything under the big web: the silks, the bug case, the shared web and the last thread. */
import type { BugId, SilkKind } from '../data/copy';
import { ask } from './api';
import { flags } from '../data/flags';
import { drawBug } from './bugs';
import { caught, golden, onCatch, read, write } from './collection';
import { showLive } from './live';
import { seeded, type Footing, type Point } from './silk';
import { sound } from './sound';
import { Spider } from './spider';
import { drawStrand, Strand } from './strand';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const dpr = Math.min(2, devicePixelRatio || 1);

function fit(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth, h = canvas.clientHeight, ctx = canvas.getContext('2d')!;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  return { w, h, ctx };
}

/** Runs a drawing only while it is on screen and still has something to do. */
function player(el: Element, tick: (dt: number) => boolean) {
  let seen = false, on = false, last = 0;
  const loop = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000); last = now;
    on = seen && !document.hidden && tick(dt);
    if (on) requestAnimationFrame(loop);
  };
  const wake = () => { if (!on && seen) { on = true; last = performance.now(); requestAnimationFrame(loop); } };
  new IntersectionObserver((all) => { seen = all[all.length - 1].isIntersecting; wake(); }, { rootMargin: '60px' }).observe(el);
  document.addEventListener('visibilitychange', wake);
  return wake;
}

/* ---------- seven silks ---------- */

document.querySelectorAll<HTMLElement>('[data-silk]').forEach((li, i) => {
  const canvas = li.querySelector('canvas')!, s = new Strand(), kind = li.dataset.silk as SilkKind;
  const wake = player(li, (dt) => {
    s.step(dt);
    const { w, h, ctx } = fit(canvas); s.len = w; s.y = h / 2;
    drawStrand(ctx, s, kind, '#cfd6c8');
    return s.ringing;
  });
  let side = 0;
  const pluck = (e: PointerEvent, force: number) => {
    const b = canvas.getBoundingClientRect();
    sound.pluck(i * 2, clamp(Math.abs(force) / 16, 0.3, 1));
    if (!calm.matches) { s.pluck(clamp((e.clientX - b.left) / b.width, 0.04, 0.96), force); wake(); }
  };
  li.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect(), now = Math.sign(e.clientY - b.top - b.height / 2) || 1;
    if (side && now !== side) pluck(e, clamp(e.movementY * 1.6, -18, 18) || now * 8);
    side = now;
  });
  li.addEventListener('pointerleave', () => { side = 0; });
  li.addEventListener('click', (e) => pluck(e as PointerEvent, 15));
  addEventListener('resize', wake);
});

/* ---------- the bug case ---------- */

onCatch(() => {
  for (const li of document.querySelectorAll<HTMLElement>('[data-bug]')) {
    const id = li.dataset.bug as BugId, n = caught(id), { w, h, ctx } = fit(li.querySelector('canvas')!);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.5); ctx.scale(3.1, 3.1);
    if (!n) ctx.filter = 'grayscale(1) brightness(0.55)';
    ctx.globalAlpha = n ? 1 : 0.5;
    drawBug(ctx, id, 0.4, false); ctx.restore();
    li.classList.toggle('have', n > 0);
    const count = li.querySelector<HTMLElement>('.count')!;
    count.textContent = n ? `${n} ${count.dataset.some}` : count.dataset.none!;
  }
  $('#gold').hidden = !golden();
});

if (flags.nightShift) $('#shift').addEventListener('click', () => void import('./night').then((n) => n.openNight()));

/* ---------- the web everyone shares ---------- */

type Line = [number, number, number, number];
{
  const canvas = $<HTMLCanvasElement>('#guests'), note = $('#guests-note'), button = $<HTMLButtonElement>('#leave');
  let lines: Line[] = [], count = 0, mine = read<Line | null>('thread', null), from: Point | null = null, to: Point | null = null, fresh = 1, asked = false;

  const draw = () => {
    const { w, h, ctx } = fit(canvas), X = (x: number) => (x / 1000) * w, Y = (y: number) => (y / 1000) * h;
    const rand = seeded(12), cx = X(560), cy = Y(470), R = Math.hypot(w, h) * 0.6;
    ctx.strokeStyle = 'rgba(206,216,200,.38)'; ctx.lineWidth = 1;
    const at: number[] = Array.from({ length: 15 }, (_, i) => ((i + rand() * 0.4) / 15) * Math.PI * 2);
    ctx.beginPath(); for (const a of at) { ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R * 1.5, cy + Math.sin(a) * R * 1.5); } ctx.stroke();
    // A bare scaffold of rings, so the first visitor has something to hang a thread on.
    ctx.strokeStyle = 'rgba(206,216,200,.24)'; ctx.beginPath();
    for (let r = 0.09; r < 1; r += 0.105) at.concat(at[0] + Math.PI * 2).forEach((a, i) => {
      const x = cx + Math.cos(a) * r * R, y = cy + Math.sin(a) * r * R;
      if (!i) { ctx.moveTo(x, y); return; }
      const m = (a + (at[i - 1] ?? 0)) / 2; ctx.quadraticCurveTo(cx + Math.cos(m) * r * R * 0.93, cy + Math.sin(m) * r * R * 0.93, x, y);
    });
    ctx.stroke();
    const stroke = (l: Line, style: string, width: number, part = 1) => {
      const x1 = X(l[0]), y1 = Y(l[1]), x2 = x1 + (X(l[2]) - x1) * part, y2 = y1 + (Y(l[3]) - y1) * part;
      ctx.strokeStyle = ctx.fillStyle = style; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + Math.hypot(x2 - x1, y2 - y1) * 0.03, x2, y2); ctx.stroke();
      for (const [x, y] of [[x1, y1], [x2, y2]]) { ctx.beginPath(); ctx.arc(x, y, width + 0.9, 0, 7); ctx.fill(); }
    };
    lines.forEach((l, i) => stroke(l, `rgba(232,232,216,${0.24 + 0.44 * ((i + 1) / lines.length)})`, 1.1));
    if (mine) { stroke(mine, 'rgba(255,108,70,.2)', 7, fresh); stroke(mine, '#ff7a55', 2, fresh); }
    if (from && to) stroke([from.x, from.y, to.x, to.y], '#ffd9c9', 1.6);
  };
  const tell = (offline = false) => {
    const total = count ? `${count.toLocaleString(document.documentElement.lang)} ${count === 1 ? note.dataset.one : note.dataset.count}` : '';
    note.textContent = [mine ? note.dataset.done : '', offline ? note.dataset.offline : total && (mine ? `${total}.` : total)].filter(Boolean).join(' ');
    button.hidden = !!mine; canvas.classList.toggle('done', !!mine);
  };
  const wake = player(canvas, (dt) => { fresh = Math.min(1, fresh + dt * 1.8); draw(); return fresh < 1 || !!from; });

  const leave = async (l: Line) => {
    mine = l; fresh = calm.matches ? 1 : 0; write('thread', l); wake(); tell(); sound.pluck(8, 1);
    const r = await ask<{ count: number }>('/threads', { line: l });
    if (r) count = r.count;
    tell(!r);
  };
  const spot = (e: PointerEvent): Point => { const b = canvas.getBoundingClientRect(); return { x: Math.round(clamp((e.clientX - b.left) / b.width) * 1000), y: Math.round(clamp((e.clientY - b.top) / b.height) * 1000) }; };
  const long = (l: Line) => Math.hypot(l[2] - l[0], l[3] - l[1]) >= 80;
  canvas.addEventListener('pointerdown', (e) => { if (mine || e.button) return; from = to = spot(e); canvas.setPointerCapture(e.pointerId); wake(); });
  canvas.addEventListener('pointermove', (e) => { if (from) to = spot(e); });
  canvas.addEventListener('pointercancel', () => { from = null; wake(); });
  canvas.addEventListener('pointerup', (e) => {
    if (!from) return;
    const p = spot(e), l: Line = [from.x, from.y, p.x, p.y];
    from = null; wake();
    if (long(l)) void leave(l);
  });
  button.addEventListener('click', () => {
    const a = Math.random() * Math.PI, r = 180 + Math.random() * 230, x = 420 + Math.random() * 260, y = 380 + Math.random() * 240;
    void leave([x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r].map((v) => Math.round(clamp(v, 0, 1000))) as Line);
  });
  tell();
  new IntersectionObserver(async ([e], io) => {
    if (!e.isIntersecting || asked) return;
    asked = true; io.disconnect();
    const r = await ask<{ count: number; lines: Line[] }>('/threads');
    if (r) { count = Math.max(count, r.count); lines = r.lines.filter((l) => l.join() !== mine?.join()); wake(); }
    tell();
  }, { rootMargin: '500px' }).observe(canvas);
  addEventListener('resize', wake);
}

/* ---------- the last thread, and the way back up ---------- */

const air: Footing = { hold: () => ({ a: 0, b: 0, t: 0, distance: 99 }), where: () => ({ x: 0, y: 0 }), sway: () => ({ x: 0, y: 0 }) };
const yarn = () => read<number>('no-spiders', 0) === 1;
{
  const canvas = $<HTMLCanvasElement>('#pull'), s = new Strand();
  const her = new Spider(s, { x: 0, y: 0 });
  let placed = false, rest = 0;
  her.size = 0.72;
  const wake = player(canvas, (dt) => {
    const { w, h, ctx } = fit(canvas); s.len = w; s.y = h / 2; s.step(dt);
    her.still = calm.matches; her.yarn = yarn();
    if (!placed) { placed = true; her.moveTo(s, { x: calm.matches ? w * 0.7 : w + 60, y: s.y }); her.go(w * 0.7, s.y); }
    her.walk(dt, Math.PI); her.update(dt);
    drawStrand(ctx, s, 'drag', '#f0431f'); her.draw(ctx);
    rest = her.resting ? rest + dt : 0;
    return s.ringing || rest < 1;
  });
  const run = (e: PointerEvent, force: number) => {
    const b = canvas.getBoundingClientRect(), x = clamp(e.clientX - b.left, 40, b.width - 40);
    if (!calm.matches) s.pluck(x / b.width, force);
    her.go(x, s.y); rest = 0; wake();
  };
  const email = $('.big');
  canvas.addEventListener('pointerdown', (e) => { sound.pluck(3, 1); run(e, 22); });
  email.addEventListener('pointerenter', (e) => run(e, 8));
  email.addEventListener('focus', () => { her.go(40, s.y); rest = 0; wake(); });
  addEventListener('resize', wake); addEventListener('yarn', wake);
}
{
  const link = $('#climber'), canvas = link.querySelector('canvas')!, her = new Spider(air, { x: 32, y: 34 });
  her.size = 0.5; her.heading = Math.PI / 2; her.plant();
  const paint = () => { const { ctx } = fit(canvas); her.yarn = yarn(); her.draw(ctx); };
  const place = () => {
    const page = document.documentElement, first = $('#list').offsetTop, room = page.scrollHeight - innerHeight - first;
    const u = clamp((scrollY - first) / (room || 1));
    link.classList.toggle('down', scrollY > first - innerHeight * 0.2 && scrollY < page.scrollHeight - innerHeight * 1.45);
    link.style.setProperty('--drop', `${Math.round(u * (innerHeight - 90))}px`);
  };
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', () => { place(); paint(); }); addEventListener('yarn', paint);
  place(); paint();
}

void showLive();
