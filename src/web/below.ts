/** Everything under the big web: the silks, the bug case, the shared web and the last thread. */
import type { BugId, SilkKind } from '../data/copy';
import { flags } from '../data/flags';
import { drawBug } from './bugs';
import { caught, allCaught, onCatch } from './collection';
import './guests';
import { handoff, hangAt, SMALL, travels } from './handoff';
import { calm, clamp, fit, player, yarn } from './player';
import type { Footing } from './silk';
import { sound } from './sound';
import { Spider } from './spider';
import { Cover } from './spin';
import { drawStrand, Strand } from './strand';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
/* ---------- what I build with, one thread each ---------- */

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
  // Pressing it: she dashes the length of the address while a web grows behind it.
  const silk = document.createElement('canvas'); silk.ariaHidden = 'true'; email.append(silk);
  const cover = new Cover(silk, { hub: 0.5, size: 0.45, alone: true, run: 1.2, stay: 1.3 });
  email.addEventListener('click', () => {
    cover.start(); if (!calm.matches) s.pluck(0.3, 22);
    her.go(40, s.y); her.hop = 1; rest = 0; wake();
    setTimeout(() => { her.go(clamp(email.offsetWidth, 40, canvas.clientWidth - 40), s.y); rest = 0; wake(); }, calm.matches ? 0 : 650);
  });
  email.addEventListener('focus', () => { her.go(40, s.y); rest = 0; wake(); });
  addEventListener('resize', wake); addEventListener('yarn', wake);
}
{
  const link = $('#climber'), canvas = link.querySelector('canvas')!, her = new Spider(air, { x: 0, y: 0 });
  let goal = 0, size = SMALL, on = false, last = 0, idle = 0;
  her.size = SMALL; her.heading = Math.PI / 2;
  const line = () => link.offsetLeft + 32;
  const paint = () => {
    const { w, h, ctx } = fit(canvas), wrap = $('#top'), tied = handoff.knot.y - Math.max(0, scrollY - (wrap.offsetHeight - innerHeight));
    her.yarn = yarn(); her.green = allCaught();
    ctx.translate(w / 2 - her.pos.x, h / 2 - her.pos.y); her.draw(ctx);
    link.style.transform = `translate(${(her.pos.x - line()).toFixed(1)}px, ${(her.pos.y - 35).toFixed(1)}px)`;
    link.style.setProperty('--thread', travels() ? `${clamp(her.pos.y - tied, 0, innerHeight + 200).toFixed(1)}px` : '100vh');
  };
  const tick = (dt: number) => {
    const gap = goal - her.pos.y, pace = clamp(gap * 7, -1100, 1100);
    her.pos.y += pace * dt; her.pos.x += (line() - her.pos.x) * Math.min(1, dt * 10);
    // Head first whichever way she is going, and head down once she stops.
    const face = gap < -14 ? -Math.PI / 2 : Math.PI / 2, off = face - her.heading;
    her.heading += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * 9);
    size += (SMALL - size) * Math.min(1, dt * 3.5); her.size = size;
    her.update(dt); paint();
    idle = Math.abs(gap) < 0.5 ? idle + dt : 0;
  };
  const loop = (now: number) => {
    if (!on) return;
    tick(Math.min(0.04, (now - last) / 1000)); last = now;
    on = idle < 1.2 && !document.hidden && travels() && handoff.away;
    if (on) requestAnimationFrame(loop);
  };
  const wake = () => { idle = 0; if (!on) { on = true; last = performance.now(); requestAnimationFrame(loop); } };
  const place = () => {
    const page = document.documentElement, first = $('#list').offsetTop, room = page.scrollHeight - innerHeight - first;
    const u = clamp((scrollY - first) / (room || 1)), roams = travels();
    goal = Math.round(hangAt() + u * (innerHeight - 56 - hangAt()));
    // The web is gone and she never made it to the knot: she comes down the thread from above instead.
    if (roams && !handoff.away && scrollY > first - innerHeight * 0.03) handoff.take(null);
    const before = scrollY < page.scrollHeight - innerHeight * 1.45;
    link.classList.toggle('swap', roams && scrollY < first);
    link.classList.toggle('down', before && (roams ? handoff.away : scrollY > first - innerHeight * 0.2));
    if (roams) { if (handoff.away) wake(); } else { her.size = size = SMALL; her.heading = Math.PI / 2; her.moveTo(air, { x: line(), y: goal }); paint(); }
  };
  handoff.take = (from) => {
    handoff.away = true;
    size = her.size = from?.size ?? SMALL; her.heading = from?.heading ?? Math.PI / 2;
    her.moveTo(air, from ?? { x: line(), y: -60 });
    place(); paint();
  };
  handoff.giveBack = () => {
    handoff.away = false; link.classList.add('swap'); link.classList.remove('down');
    return { ...her.pos, size, heading: her.heading };
  };
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); addEventListener('yarn', paint);
  calm.addEventListener('change', place); document.addEventListener('visibilitychange', place);
  place(); onCatch(paint);
}
