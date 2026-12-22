/** Small things every drawing under the big web needs. */
import { read } from './collection';

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const dpr = Math.min(2, devicePixelRatio || 1);

export function fit(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth, h = canvas.clientHeight, ctx = canvas.getContext('2d')!;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  return { w, h, ctx };
}

/** Runs a drawing only while it is on screen and still has something to do. */
export function player(el: Element, tick: (dt: number) => boolean) {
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

export const yarn = () => read<number>('no-spiders', 0) === 1;
