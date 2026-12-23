/**
 * The Christmas tree. Hover, focus or a tap opens its countdown, whose clock runs only while it is open. A tap also
 * lights the tree from the bottom up and throws snowballs. The same tree as on ellada.live.
 */
import { copy } from '../data/copy';
import { lang } from './collection';

const t = copy[lang].xmas;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** The midnight it counts down to on the visitor's own clock, or the wish of the day. */
function season(now: Date): { until: Date; label: string } | { wish: string } {
  const year = now.getFullYear(), day = now.getDate();
  if (now.getMonth() !== 11) return { wish: t.happy };
  if (day === 25 || day === 26) return { wish: t.merry };
  return day < 25 ? { until: new Date(year, 11, 25), label: t.christmas } : { until: new Date(year + 1, 0, 1), label: t.newYear };
}

const BALLS = 9, CRUMBS = 6;
/** Snowballs from the star across the page, each leaving a splat that slides down. */
function throwSnowballs(star: Element) {
  const layer = document.createElement('div');
  layer.className = 'snowballs'; layer.ariaHidden = 'true';
  document.body.append(layer);
  const thrown: Promise<Animation>[] = [];
  const play = (name: string, frames: Keyframe[], delay: number, duration: number, easing = 'ease-out') => {
    const part = document.createElement('i');
    part.className = name; layer.append(part);
    thrown.push(part.animate(frames, { delay, duration, easing }).finished);
  };
  const at = (x: number, y: number, scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;
  const from = star.getBoundingClientRect(), x = from.x + from.width / 2, y = from.y + from.height / 2;
  for (let i = 0; i < BALLS; i++) {
    // Spread over the width of the screen, in a shuffled order, and stop short of the edges.
    const column = (((i * 4) % BALLS) + 0.2 + Math.random() * 0.6) / BALLS;
    const toX = 24 + column * (innerWidth - 48), toY = y + 90 + Math.random() * Math.min(420, innerHeight * 0.55);
    const size = 0.75 + Math.random() * 0.6, delay = 900 + i * 110, duration = 620 + Math.random() * 260, landed = delay + duration;
    // The path of a throw: even sideways, faster and faster down.
    play('snowball', Array.from({ length: 9 }, (_, step) => {
      const u = step / 8;
      return { transform: at(x + (toX - x) * u, y + (toY - y) * u * u - 70 * u * (1 - u), size * (0.4 + 0.6 * u)), opacity: 1 };
    }), delay, duration, 'linear');
    play('splat', [
      { transform: at(toX, toY, size * 0.6), opacity: 1 },
      { transform: at(toX, toY, size * 1.5), opacity: 0.95, offset: 0.15 },
      { transform: at(toX, toY + 5, size * 1.5), opacity: 0.8, offset: 0.6 },
      { transform: at(toX, toY + 14, size * 1.35), opacity: 0 },
    ], landed, 1100);
    for (let crumb = 0; crumb < CRUMBS; crumb++) {
      const angle = ((crumb + Math.random()) / CRUMBS) * Math.PI * 2, reach = 22 + Math.random() * 26;
      play('crumb', [
        { transform: at(toX, toY, size), opacity: 1 },
        { transform: at(toX + Math.cos(angle) * reach, toY + Math.sin(angle) * reach + 14, size * 0.4), opacity: 0 },
      ], landed, 520);
    }
  }
  return Promise.allSettled(thrown).then(() => layer.remove());
}

/** Dark, then the lights from the bottom up, the star, the presents and the snowballs: under four seconds. */
function light(tree: HTMLElement) {
  const star = tree.querySelector('[data-star]')!;
  const at = (delay: number, duration: number): KeyframeAnimationOptions => ({ delay, duration, easing: 'ease-out', fill: 'backwards' });
  tree.querySelectorAll('[data-branch]').forEach((branch, i) => {
    const own = getComputedStyle(branch).fill;
    branch.animate([{ fill: own }, { fill: '#0a2a1c', offset: 0.3 }, { fill: '#0a2a1c', offset: 0.6 }, { fill: own }], { duration: 700 + i * 170, easing: 'ease-in-out' });
  });
  tree.querySelector('.tinsel')!.animate([{ opacity: 0 }, { opacity: 0.85 }], at(700, 400));
  for (const bulb of tree.querySelectorAll('circle')) {
    bulb.animate([{ opacity: 0.1, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(2)', offset: 0.35 }, { opacity: 1, transform: 'none' }], at(300 + (50 - bulb.cy.baseVal.value) * 19, 520));
  }
  star.animate([
    { transform: 'scale(.8)', opacity: 0.35 },
    { transform: 'scale(1.9) rotate(72deg)', opacity: 1, offset: 0.4 },
    { transform: 'rotate(144deg)', opacity: 1 },
  ], at(950, 800));
  tree.querySelector('svg')!.animate([{ filter: 'none' }, { filter: 'brightness(1.3) drop-shadow(0 0 9px #ffd65c)', offset: 0.3 }, { filter: 'brightness(1) drop-shadow(0 0 0 #ffd65c00)' }], at(1000, 1600));
  const gifts = [...tree.querySelectorAll('[data-gift]')].map((gift, i) => gift.animate([
    { transform: 'none' }, { transform: 'scale(1.12, .8)', offset: 0.15 }, { transform: `translateY(-11px) rotate(${i ? -9 : 9}deg)`, offset: 0.45 },
    { transform: 'scale(1.12, .86)', offset: 0.75 }, { transform: 'none' },
  ], at(1050 + i * 120, 620)).finished);
  return Promise.allSettled([...gifts, throwSnowballs(star)]);
}

const tree = document.querySelector<HTMLElement>('[data-tree]');
if (tree && 'xmas' in document.documentElement.dataset) {
  const tip = tree.querySelector<HTMLElement>('.tree-tip')!, label = tip.querySelector('.tree-for')!, tiles = tip.querySelectorAll('b');
  let closing = 0, ticking = 0, lit = false;

  const tick = () => {
    const now = new Date(), s = season(now);
    tip.toggleAttribute('data-wish', 'wish' in s);
    label.textContent = 'wish' in s ? s.wish : s.label;
    if ('wish' in s) return s.wish;
    const left = Math.ceil((s.until.getTime() - now.getTime()) / 1000);
    const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
    parts.forEach((n, i) => { tiles[i].textContent = i ? String(n).padStart(2, '0') : String(n); });
    return `${parts.slice(0, 3).map((n, i) => `${n} ${t.units[i]}`).join(', ')} ${s.label}`;
  };
  const shown = () => 'open' in tree.dataset || tree.matches(':hover, :focus-visible');
  const run = () => {
    clearInterval(ticking);
    tree.ariaLabel = `${t.tree}. ${tick()}`;
    ticking = window.setInterval(() => { if (shown()) tick(); else clearInterval(ticking); }, 1000);
  };
  const close = () => { clearTimeout(closing); delete tree.dataset.open; };

  run();
  tree.addEventListener('pointerenter', run);
  tree.addEventListener('focus', run);
  tree.addEventListener('click', () => {
    clearTimeout(closing); closing = window.setTimeout(close, 7000);
    tree.dataset.open = ''; run();
    // One scene at a time, however often it is tapped.
    if (lit || calm.matches) return;
    lit = true;
    void light(tree).finally(() => { lit = false; });
  });
  document.addEventListener('click', (e) => { if (!tree.contains(e.target as Node)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
