/** Everything under the big web: the silks, the bug case, the shared web and the last thread. */
import type { BugId, SilkKind } from '../data/copy';
import { flags } from '../data/flags';
import { drawBug } from './bugs';
import { caught, allCaught, onCatch } from './collection';
import './guests';
import { showLive } from './live';
import { calm, clamp, fit, player, yarn } from './player';
import type { Footing } from './silk';
import { sound } from './sound';
import { Spider } from './spider';
import { drawStrand, Strand } from './strand';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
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
  $('#all').hidden = !allCaught();
});

if (flags.nightShift) $('#shift').addEventListener('click', () => void import('./night').then((n) => n.openNight()));

/* ---------- the last thread, and the way back up ---------- */

const air: Footing = { hold: () => ({ a: 0, b: 0, t: 0, distance: 99 }), where: () => ({ x: 0, y: 0 }), sway: () => ({ x: 0, y: 0 }) };
{
  const canvas = $<HTMLCanvasElement>('#pull'), s = new Strand();
  const her = new Spider(s, { x: 0, y: 0 });
  let placed = false, rest = 0;
  her.size = 0.72;
  const wake = player(canvas, (dt) => {
    const { w, h, ctx } = fit(canvas); s.len = w; s.y = h / 2; s.step(dt);
    her.still = calm.matches; her.yarn = yarn(); her.green = allCaught();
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
  const paint = () => { const { ctx } = fit(canvas); her.yarn = yarn(); her.green = allCaught(); her.draw(ctx); };
  const place = () => {
    const page = document.documentElement, first = $('#list').offsetTop, room = page.scrollHeight - innerHeight - first;
    const u = clamp((scrollY - first) / (room || 1));
    link.classList.toggle('down', scrollY > first - innerHeight * 0.2 && scrollY < page.scrollHeight - innerHeight * 1.45);
    link.style.setProperty('--drop', `${Math.round(u * (innerHeight - 90))}px`);
  };
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', () => { place(); paint(); }); addEventListener('yarn', paint);
  place(); onCatch(paint);
}

void showLive();
