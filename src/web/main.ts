import { bugs, copy, path } from '../data/copy';
import { groups, projects, type GroupId, type Project } from '../data/projects';
import { stories } from '../data/stories';
import { badges } from '../data/stores';
import { add, allCaught, kinds, lang, onCatch, read, say, write } from './collection';
import { beadSprite, lens } from './dew';
import { handoff, hangAt, SMALL, travels } from './handoff';
import { moon } from './scene';
import { seeded, Silk, TURNS, type Point } from './silk';
import { sound } from './sound';
import { Spider } from './spider';
import { Visitors } from './visitors';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (x: number, a: number, b: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const wrap = $('#top'), stage = $('#stage'), canvas = $<HTMLCanvasElement>('#silk');
const ctx = canvas.getContext('2d')!;
const dropLayer = $('#drops'), card = $('#card'), hero = $('#hero');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const bead = beadSprite();
/** The soft shadow under each drop, drawn once. */
const shade = document.createElement('canvas');
{
  shade.width = shade.height = 128;
  const g = shade.getContext('2d')!, c = g.createRadialGradient(64, 64, 19, 64, 64, 64);
  c.addColorStop(0, 'rgba(4,8,8,.55)'); c.addColorStop(1, 'rgba(4,8,8,0)');
  g.fillStyle = c; g.fillRect(0, 0, 128, 128);
}

/* The opening: she drops in, throws the radials, then lays the spiral. Seconds. */
const LAND = 0.85, RAYS = 1.95, DONE = 5.1;

interface Drop {
  project: Project; node: number; r: number; button: HTMLButtonElement;
  art: HTMLCanvasElement | null; grown: number; swell: number;
}
interface Tether { el: HTMLElement; node: number; rest: number; life: number; snapped: boolean; x: number; y: number }

let w = 0, h = 0, dpr = 1, compact = false;
/** The opening words sit under the moon instead of beside it: phones, and tablets held upright. The stylesheet has the same line. */
let low = false;
const upright = matchMedia('(max-width: 1099px) and (max-aspect-ratio: 7/8)');
let silk: Silk, spider: Spider, visitors: Visitors;
let drops: Drop[] = [];
let tethers: Tether[] = [];
let beads: { a: number; b: number; t: number; r: number; hue: number }[] = [];
let rayOrder: number[] = [];
let clock = 0, time = 0, scroll = 0, dawn = 0;
const cam = { x: 0, y: 0, s: 1, nudgeX: 0, nudgeY: 0, zoom: 1 };
const light = { x: 0, y: 0, a: 0 };
let pointer: (Point & { at: number; touch: boolean }) | null = null;
let drag: { node: number; x: number; y: number; moved: number } | null = null;
let lastString = -1;
let lit: GroupId | null = null, litAmount = 0, litDrawn: GroupId | null = null;
/** The drop under a mouse that moved there. One that merely slid under a resting mouse while scrolling doesn't count. */
let hovered: Drop | null = null;
let selected: Drop | null = null, opener: HTMLElement | null = null;
let homeAt = Infinity;
/** Leaving for the hanging thread, or coming back from it. `rim` and `tied` are the two ends of that walk. */
let route: 'out' | 'home' | null = null, fullSize = 1;
let rim: Point = { x: 0, y: 0 }, tied: Point = { x: 0, y: 0 };

const built = () => clock >= DONE;
const toWorld = (sx: number, sy: number): Point => ({ x: (sx - cam.x) / cam.s, y: (sy - cam.y) / cam.s });
const local = (e: PointerEvent) => { const b = stage.getBoundingClientRect(); return toWorld(e.clientX - b.left, e.clientY - b.top); };

/* ---------- layout ---------- */

for (const project of projects) {
  const button = dropLayer.querySelector<HTMLButtonElement>(`[data-id="${project.id}"]`)!;
  const drop: Drop = { project, node: 0, r: 20, button, art: null, grown: 0, swell: 0 };
  drops.push(drop);
  button.addEventListener('pointerleave', () => { if (hovered === drop) hovered = null; if (!selected) lit = null; });
  button.addEventListener('focus', () => touch(drop));
  button.addEventListener('blur', () => { if (!selected) lit = null; });
  button.addEventListener('click', () => select(drop));
}

const names = groups.map((g) => ({ ...g, el: stage.querySelector<HTMLElement>(`[data-thread="${g.id}"]`)! }));

function layout() {
  const nw = stage.clientWidth, nh = stage.clientHeight;
  if (!nw || !nh || (nw === w && Math.abs(nh - h) < 2)) return;
  w = nw; h = nh; compact = w < 760; low = compact || upright.matches; dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * dpr; canvas.height = h * dpr;

  silk = new Silk(Math.min(w * 0.42, h * 0.56), Math.min(h * 0.385, w * (compact ? 0.8 : 0.66)), compact ? 20 : 26);
  if (spider) spider.moveTo(silk, { x: 0, y: 0 }); else spider = new Spider(silk, { x: 0, y: 0 });
  spider.size = fullSize = compact ? 0.86 : clamp(h / 720, 1, 1.35);
  route = null;
  tieThread();
  spider.plant();
  visitors ??= new Visitors(spider, (x, y, f) => {
    if (!calm.matches) silk.strike(x, y, (Math.random() - 0.5) * f, (Math.random() - 0.3) * f, 60);
  }, (n) => sound.pluck(n, 0.6), rip, (id, x, y) => {
    if (id === 'feature') { say(copy[lang].feature[1], onScreen(x, y), copy[lang].feature[0]); return; }
    add(id, false, onScreen(x, y));
    if (!calm.matches) $('#tally').animate([{ scale: 1 }, { scale: 1.3, background: '#b92a0e', color: '#fff' }, { scale: 1 }], { duration: 900, easing: 'ease-out' });
  });
  visitors.clear();

  const taken = new Set<number>();
  for (const d of drops) {
    const [degrees, reach] = d.project.at, a = (degrees * Math.PI) / 180;
    const [fx, fy] = compact ? d.project.phone : [Math.cos(a) * reach, Math.sin(a) * reach];
    d.node = silk.pick(fx * silk.width, fy * silk.height, taken);
    d.r = compact ? (d.project.flagship ? 25 : 18) : Math.round((d.project.flagship ? 0.044 : 0.03) * clamp(h, 640, 1100));
    d.button.style.setProperty('--r', `${d.r}px`);
    d.art = null;
    const r = d.r;
    void lens(d.project, r * 1.15, dpr).then((art) => { if (d.r === r) d.art = art; }).catch(() => {});
  }

  const rand = seeded(7);
  beads = [];
  const every = compact ? 15 : 13;
  for (const s of silk.spiral) {
    const chord = Math.hypot(silk.rx[s.a] - silk.rx[s.b], silk.ry[s.a] - silk.ry[s.b]);
    const k = Math.floor(chord / every);
    for (let i = 0; i < k; i++) {
      beads.push({ a: s.a, b: s.b, t: (i + 0.5 + (rand() - 0.5) * 0.5) / k, r: 0.9 + rand() ** 3 * 2.9, hue: rand() });
    }
  }
  // Opposite radials go up in turn, to keep the tension even. Real spiders do this too.
  rayOrder = Array.from({ length: silk.n }, (_, i) => ((i % 2 ? i + silk.n / 2 : i) % silk.n) / silk.n);

  aim(true);
  const used = new Set<number>();
  // On a wide screen, only the word that ends each line is tied, wherever the lines happen to break.
  const words = [...hero.querySelectorAll<HTMLElement>(low ? '[data-tether-small]' : '[data-tether]')];
  const line = (el: HTMLElement) => Math.round(el.getBoundingClientRect().bottom / 20);
  const ends = low ? words : words.filter((el, i) => !words[i + 1] || line(words[i + 1]) !== line(el));
  tethers = ends.map((el) => {
    const p = tie(el);
    let node = 0, best = Infinity;
    for (let i = 0; i < silk.n; i++) {
      const k = silk.id(i, silk.m - 1), d = Math.hypot(silk.rx[k] - p.x, silk.ry[k] - p.y);
      if (d < best && !used.has(k)) { best = d; node = k; }
    }
    used.add(node);
    return { el, node, rest: best, life: 0, snapped: scroll > 0.1, x: p.x, y: p.y };
  });
}

/** Finds where the web's right-hand mooring crosses the line she hangs on. */
function tieThread() {
  const line = $('#climber').offsetLeft + 32, x = line - w * 0.5;
  const { knot, far } = silk.corners.reduce((a, b) => (b.knot.x > a.knot.x ? b : a));
  if (knot.x < x) {
    const t = Math.min(1, (x - knot.x) / (far.x - knot.x));
    rim = knot; tied = { x, y: knot.y + (far.y - knot.y) * t };
  } else { tied = { x, y: (knot.y * x) / knot.x }; rim = tied; }
  handoff.knot = { x: line, y: tied.y + h * 0.535 };
}

/** Where a thread is tied to the headline, in web coordinates. */
function tie(el: HTMLElement): Point {
  const b = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
  return low
    ? toWorld(r.left + r.width * 0.5 - b.left, r.top + r.height * Number(el.dataset.tetherSmall) - b.top)
    : toWorld(r.right - b.left + 4, r.top + r.height * 0.56 - b.top);
}

function aim(jump = false) {
  const t = ramp(scroll, 0.03, 0.56);
  const from = low ? { x: 0.5 * w, y: 0.31 * h, s: 0.8 } : { x: 0.735 * w, y: 0.5 * h, s: 0.94 };
  const to = compact ? { x: 0.5 * w, y: 0.555 * h, s: 1 } : { x: 0.5 * w, y: 0.535 * h, s: 1 };
  const open = card.dataset.open === 'true';
  const nx = open && !compact ? -Math.min(190, w * 0.13) : 0, // On a phone the card covers the lower half, so bring the open drop up above it.
    ny = open && compact && selected ? Math.min(0, 0.33 * h - (to.y + silk.ry[selected.node] * 0.8)) : 0;
  const nz = open ? (compact ? 0.8 : 0.86) : 1;
  const k = jump || calm.matches ? 1 : 0.09;
  cam.nudgeX += (nx - cam.nudgeX) * k; cam.nudgeY += (ny - cam.nudgeY) * k; cam.zoom += (nz - cam.zoom) * k;
  cam.x = mix(from.x, to.x, t) + cam.nudgeX; cam.y = mix(from.y, to.y, t) + cam.nudgeY; cam.s = mix(from.s, to.s, t) * cam.zoom;
}

/** The moon hangs right behind the hub, so she is always a shape against it. */
const MOON = () => (compact ? 0.62 : 0.74);
function hangMoon() {
  moon(cam.x, cam.y, silk.height * MOON() * mix(cam.s, 1, 0.5), mix(0.62, 0.8, dawn), ramp(scroll, 0, 0.8), Math.max(0, -stage.getBoundingClientRect().top));
}

function readScroll() {
  const range = wrap.offsetHeight - h;
  scroll = clamp(-wrap.getBoundingClientRect().top / (range || 1));
  dawn = ramp(scroll, 0.14, 0.62);
  stage.style.setProperty('--dawn', dawn.toFixed(3));
  // The headline lets go of the web and fades before it can slide under the header.
  stage.parentElement!.style.setProperty('--hero', (1 - ramp(scroll, 0.09, 0.24)).toFixed(3));
  const ready = scroll > 0.48;
  if (dropLayer.inert === ready) { dropLayer.inert = !ready; if (!ready) close(false); }
}

/** Places a bug shouldn't land: under a drop, on top of her, or behind the headline. */
function blocked(x: number, y: number) {
  const sx = cam.x + x * cam.s, sy = cam.y + y * cam.s;
  if (sx < 30 || sx > w - 30 || sy < 80 || sy > h - 70) return true;
  if (scroll < 0.25 && (low ? sy > h * 0.55 : sx < w * 0.46)) return true;
  if (Math.hypot(x, y) < 80) return true;
  return drops.some((d) => d.grown > 0.1 && Math.hypot(silk.rx[d.node] - x, silk.ry[d.node] - y) < d.r + 34);
}

/** Where a spot on the web is in the window right now. */
function onScreen(x: number, y: number): Point {
  const b = stage.getBoundingClientRect();
  return { x: b.left + cam.x + x * cam.s, y: b.top + cam.y + y * cam.s };
}

/* ---------- damage, and putting it right ---------- */

/** A leak that was left to grow takes a piece of the web with it. */
function rip(x: number, y: number) {
  silk.tear(x, y, clamp(silk.height * 0.25, 56, 100), [...drops.map((d) => d.node), ...tethers.map((t) => t.node)]);
  [1, 0].forEach((n, i) => sound.pluck(n, 1, i * 0.12));
  say(copy[lang].webTorn, onScreen(x, y), bugs.find((b) => b.id === 'leak')!.name[lang]);
}

/** Leaves the hole on show for a while, then circles it laying the threads again, unless something else needs her. */
function repair(dt: number) {
  for (const hole of silk.holes) hole.age += dt;
  const hole = silk.holes[0];
  if (!hole || hole.age < 6 || homeAt < Infinity || visitors.hunting || selected || route || drag || handoff.away) return;
  const a = hole.mended * Math.PI * 2, r = calm.matches ? 0 : hole.r * 0.7;
  const x = hole.x + Math.cos(a) * r, y = hole.y + Math.sin(a) * r;
  spider.go(x, y);
  if (Math.hypot(x - spider.pos.x, y - spider.pos.y) > 34) return;
  const before = Math.floor(hole.mended * 8);
  const done = silk.mend(hole, dt / 3.4);
  if (Math.floor(hole.mended * 8) > before) sound.pluck(4 + before, 0.5);
  if (done) homeAt = time + 0.8;
}

/* ---------- touching the web ---------- */

function touch(d: Drop) {
  if (selected && selected !== d) return;
  lit = d.project.group;
  sound.pluck(silk.m - 1 - (d.node % (silk.m + 1)), 0.7);
  if (calm.matches) return;
  for (const o of drops) {
    if (o.project.group !== lit) continue;
    const f = o === d ? 260 : 130;
    silk.strike(silk.px[o.node], silk.py[o.node], (Math.random() - 0.5) * f, f, 50);
  }
}

function summon(x: number, y: number, stay = 3200) {
  route = null;
  spider.go(x, y);
  homeAt = time + stay / 1000 + Math.hypot(x - spider.pos.x, y - spider.pos.y) / 500;
}

function select(d: Drop) {
  selected = null; route = null; touch(d);
  selected = d; opener = d.button;
  const x = silk.rx[d.node], y = silk.ry[d.node], len = Math.hypot(x, y) || 1;
  const gap = d.r + 40 * spider.size;
  spider.go(x - (x / len) * gap, y - (y / len) * gap);
  homeAt = Infinity;
  fill(d.project);
  for (const o of drops) o.button.setAttribute('aria-expanded', String(o === d));
  card.dataset.open = 'true'; card.inert = false; stage.classList.add('opened');
  $('#card-name').focus({ preventScroll: true });
}

function close(refocus = true) {
  if (card.dataset.open !== 'true') return;
  card.dataset.open = 'false'; card.inert = true; stage.classList.remove('opened');
  selected = null; lit = null; homeAt = time + 0.4;
  for (const o of drops) o.button.setAttribute('aria-expanded', 'false');
  if (refocus) opener?.focus({ preventScroll: true });
}

function fill(p: Project) {
  $<HTMLImageElement>('#card-icon').src = `/icons/${p.id}.webp`;
  $('#card-icon').style.background = p.bg;
  $('#card-name').textContent = p.name;
  $('#card-group').textContent = groups.find((g) => g.id === p.group)!.name[lang];
  $('#card-blurb').textContent = p.blurb[lang];
  $('#card-facts').replaceChildren(...p.facts[lang].map((f) => Object.assign(document.createElement('li'), { textContent: f })));
  $('#card-links').innerHTML = badges(p, lang);
  const story = $<HTMLAnchorElement>('#card-story');
  story.hidden = !stories.some((s) => s.id === p.id);
  story.href = path(lang, `work/${p.id}/`);
  const kin = projects.filter((o) => o.group === p.group && o !== p);
  $('#card-kin').hidden = !kin.length;
  $('#card-kin-list').replaceChildren(...kin.map((o) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: o.name });
    b.addEventListener('click', () => select(drops.find((d) => d.project === o)!));
    return b;
  }));
}

let mouse = { x: -1, y: -1 };
window.addEventListener('pointermove', (e) => {
  if (!silk) return;
  const moved = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) >= 1; mouse = { x: e.clientX, y: e.clientY };
  const over = moved && !drag && drops.find((d) => d.button.contains(e.target as Node));
  if (over && over !== hovered && over.grown > 0.9) { hovered = over; touch(over); }
  const now = local(e), before = pointer;
  pointer = { ...now, at: time, touch: e.pointerType === 'touch' };
  if (drag) {
    drag.moved += before ? Math.hypot(now.x - before.x, now.y - before.y) : 0;
    if (!calm.matches) silk.grab(drag.node, now.x, now.y);
    return;
  }
  if (!before || calm.matches || clock < RAYS) return;
  const vx = now.x - before.x, vy = now.y - before.y;
  if (Math.hypot(vx, vy) < 1) return;
  silk.strike(now.x, now.y, clamp(vx * 7, -190, 190), clamp(vy * 7, -190, 190), 54);
  const { node, distance } = silk.nearest(now.x, now.y);
  const string = distance < 26 ? node % (silk.m + 1) : -1;
  if (string >= 0 && string !== lastString) sound.pluck(silk.m - 1 - string, clamp(Math.hypot(vx, vy) / 40, 0.15, 0.6));
  lastString = string;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { pointer = null; });

canvas.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  if (!built()) skip();
  const p = local(e);
  pointer = { ...p, at: time, touch: e.pointerType === 'touch' };
  if (visitors.tap(p.x, p.y, silk, blocked)) { homeAt = Infinity; return; }
  const { node, distance } = silk.nearest(p.x, p.y);
  if (distance < 70) { drag = { node, x: p.x, y: p.y, moved: 0 }; canvas.setPointerCapture(e.pointerId); }
  if (card.dataset.open === 'true') close(false);
});
const letGo = (e: PointerEvent) => {
  if (!drag) return;
  const p = local(e), pulled = drag.moved > 8, node = drag.node;
  drag = null;
  const stretch = silk.release();
  if (e.type === 'pointercancel') return;
  const onHer = !handoff.away && Math.hypot(p.x - spider.pos.x, p.y - spider.pos.y) < 34 * spider.size;
  if (onHer && !pulled) { spider.hop = 1; }
  if (!calm.matches && !pulled) silk.strike(p.x, p.y, (Math.random() - 0.5) * 300, 420, 70);
  sound.pluck(silk.m - 1 - Math.min(silk.m - 1, node % (silk.m + 1)), pulled ? clamp(stretch / 60, 0.4, 1) : 0.7);
  if (!onHer) summon(silk.rx[node], silk.ry[node]);
};
canvas.addEventListener('pointerup', letGo);
canvas.addEventListener('pointercancel', letGo);

window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
$('#card-close').addEventListener('click', () => close());
$('#sound').addEventListener('click', (e) => (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(sound.toggle())));

const yarnButton = $('#yarn');
function setYarn(on: boolean) {
  spider.yarn = on; yarnButton.setAttribute('aria-pressed', String(on));
  write('no-spiders', on ? 1 : 0); dispatchEvent(new CustomEvent('yarn'));
}
yarnButton.addEventListener('click', () => { setYarn(!spider.yarn); });

/* ---------- off to the thread and back ---------- */

function travel(dt: number) {
  const top = stage.getBoundingClientRect().top, tiedAt = handoff.knot.y + top;
  if (handoff.away) {
    // The knot has come back down to her, so she can step across.
    if (travels() && tiedAt < hangAt()) return;
    const from = handoff.giveBack(), at = toWorld(from.x, from.y - top);
    spider.size = from.size / cam.s; spider.heading = from.heading;
    spider.moveTo(silk, at);
    route = 'home';
  }
  if (travels() && scroll > 0.97) { route = 'out'; homeAt = Infinity; } else if (route === 'out') route = 'home';

  const out = spider.pos.x > rim.x - 40;
  if (route === 'out') {
    const to = out ? tied : rim;
    spider.go(to.x, to.y);
    const x = cam.x + spider.pos.x * cam.s, y = cam.y + spider.pos.y * cam.s + top;
    if (out && spider.resting && tiedAt < hangAt()) handoff.take({ x, y, size: spider.size * cam.s, heading: spider.heading });
    else if (y < -60 * spider.size) handoff.take(null);
  } else if (route === 'home') {
    if (spider.pos.x > rim.x + 40) spider.go(rim.x, rim.y);
    else { route = null; spider.go(0, 0); }
  }
  const size = route === 'out' && out ? SMALL / cam.s : fullSize;
  spider.size += (size - spider.size) * Math.min(1, dt * 3.5);
}

/* ---------- each frame ---------- */

function frame(dt: number) {
  time += dt; clock += dt;
  readScroll();
  aim();
  hangMoon();
  if (scroll > 0.25 && !built()) skip();
  silk.wind = calm.matches ? 0 : 1;
  spider.still = calm.matches;
  if (calm.matches && !built()) skip();

  if (built()) {
    const hunted = visitors.hunting;
    visitors.step(dt, silk, card.dataset.open !== 'true' && !drag, pointer && time - pointer.at < 6 ? pointer : null, blocked, calm.matches);
    if (visitors.hunting && route === 'home') route = null;
    if (hunted && !visitors.hunting) homeAt = time + 1.6;
    if (homeAt < time) { homeAt = Infinity; spider.go(0, 0); }
    repair(dt);
    travel(dt);
    const near = pointer && time - pointer.at < 2.5 ? Math.hypot(pointer.x - spider.pos.x, pointer.y - spider.pos.y) : Infinity;
    spider.look = near < 340 ? pointer : selected ? { x: silk.px[selected.node], y: silk.py[selected.node] } : null;
    spider.threaten(near < 95 * spider.size && spider.resting && !drag && !calm.matches);
    if (!handoff.away) spider.walk(dt, Math.PI / 2);
  } else open();

  for (const d of drops) {
    d.grown = ramp(scroll, 0.26 + (d.node % 7) * 0.014, 0.46 + (d.node % 7) * 0.014);
    silk.weight[d.node] = calm.matches ? 0 : d.grown * d.r * 130;
    const want = d === selected ? 0.16 : d === hovered || d.button.matches(':focus-visible') ? 0.1 : 0;
    d.swell += (want - d.swell) * Math.min(1, dt * 12);
  }
  if (lit) litDrawn = lit;
  litAmount += ((lit ? 1 : 0) - litAmount) * Math.min(1, dt * 9);

  pullTethers(dt);
  silk.step(dt, time);
  if (!handoff.away) spider.update(dt);

  const on = pointer && time - pointer.at < 4;
  light.x += ((on ? pointer!.x : 0) - light.x) * Math.min(1, dt * 7);
  light.y += ((on ? pointer!.y : 0) - light.y) * Math.min(1, dt * 7);
  draw();
}

/** Finish the web at once and let her walk home from wherever she had got to. */
function skip() { clock = DONE; spider.go(0, 0); }

/** The first five seconds. She is on rails, but her feet are still finding real threads. */
function open() {
  const top = -cam.y / cam.s - 60;
  if (clock < LAND) {
    const t = clock / LAND, e = 1 - (1 - t) ** 3;
    spider.pos = { x: 0, y: top * (1 - e) + Math.sin(t * Math.PI) * 26 };
    spider.heading = Math.PI / 2;
  } else if (clock < RAYS) {
    spider.pos = { x: 0, y: 0 };
    spider.heading = Math.PI / 2 + (clock - LAND) * 5.2;
  } else {
    const u = ramp(clock, RAYS, DONE) * 0.35 + clamp((clock - RAYS) / (DONE - RAYS)) * 0.65;
    const a = -Math.PI / 2 + u * TURNS * Math.PI * 2, r = 0.96 * (1 - u) ** 0.9;
    const x = Math.cos(a) * r * silk.width, y = Math.sin(a) * r * silk.height;
    // Swing out from the hub to the rim before the first turn.
    const out = ramp(clock, RAYS - 0.05, RAYS + 0.3);
    const next = { x: x * out, y: y * out };
    if (u < 0.97) spider.heading = Math.atan2(next.y - spider.pos.y, next.x - spider.pos.x);
    spider.pos = next;
  }
  spider.target = { ...spider.pos };
}

function pullTethers(dt: number) {
  for (const t of tethers) {
    const p = tie(t.el);
    t.x = p.x; t.y = p.y;
    const ex = p.x - silk.px[t.node], ey = p.y - silk.py[t.node], len = Math.hypot(ex, ey) || 1;
    if (!t.snapped && len > t.rest * 1.3 + 70) {
      t.snapped = true; t.life = 1;
      if (!calm.matches) silk.strike(silk.px[t.node], silk.py[t.node], (-ex / len) * 520, (-ey / len) * 520, 90);
      sound.pluck(2, 0.9);
    } else if (t.snapped && len < t.rest * 1.1 + 20) { t.snapped = false; t.life = 0; }
    t.life = t.snapped ? Math.max(0, t.life - dt * 3.2) : Math.min(1, t.life + (clock > RAYS ? dt * 1.6 : 0));
    if (!t.snapped && !calm.matches && len > t.rest) {
      const f = Math.min(900, (len - t.rest) * 9) * dt;
      silk.vx[t.node] += (ex / len) * f; silk.vy[t.node] += (ey / len) * f;
    }
  }
}

/** A torn thread: loose ends hanging off whatever still holds, or the part she has laid back so far. */
function frayed(path: Path2D, a: number, b: number, part: number) {
  const { px, py } = silk;
  if (part > 0) { path.moveTo(px[a], py[a]); path.lineTo(mix(px[a], px[b], part), mix(py[a], py[b], part)); return; }
  for (const [p, q] of [[a, b], [b, a]]) {
    if (!silk.attached(p)) continue;
    const x = px[p], y = py[p], ex = (px[q] - x) * 0.3, sway = calm.matches ? 0 : Math.sin(time * 1.7 + p) * 2.5;
    path.moveTo(x, y); path.quadraticCurveTo(x + ex, y + (py[q] - y) * 0.2, x + ex * 0.8 + sway, y + 9 + (p % 5) * 2.5);
  }
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(cam.x, cam.y); ctx.scale(cam.s, cam.s);
  const { px, py, n, m, hub } = silk;

  const frameIn = ramp(clock, LAND + 0.35, RAYS + 0.2);
  const strong = new Path2D(), fine = new Path2D();
  for (let i = 0; i < n; i++) {
    const t = ramp(clock, LAND + rayOrder[i] * 0.7, LAND + rayOrder[i] * 0.7 + 0.4) * (m + 1);
    if (t <= 0) continue;
    strong.moveTo(px[hub], py[hub]);
    let qx = px[hub], qy = py[hub];
    for (let j = 0; j <= m && j < t; j++) {
      const k = silk.id(i, j), part = Math.min(1, t - j) * (j ? silk.whole(k - 1, k) : 1);
      if (part < 1 && built()) frayed(strong, k - 1, k, part);
      else strong.lineTo(qx + (px[k] - qx) * part, qy + (py[k] - qy) * part);
      qx = px[k]; qy = py[k];
      if (part < 1) strong.moveTo(qx, qy);
    }
  }
  const progress = clamp((clock - RAYS) / (DONE - RAYS));
  const laid = built() ? 2 : ramp(progress, 0, 1) * 0.35 + progress * 0.65;
  for (const s of silk.spiral) {
    if (s.at > laid) break;
    const part = silk.whole(s.a, s.b);
    if (part < 1) { frayed(fine, s.a, s.b, part); continue; }
    const mx = (px[s.a] + px[s.b]) / 2, my = (py[s.a] + py[s.b]) / 2;
    fine.moveTo(px[s.a], py[s.a]);
    fine.quadraticCurveTo(mx + (px[hub] - mx) * 0.055, my + (py[hub] - my) * 0.055, px[s.b], py[s.b]);
  }
  const rim = new Path2D();
  silk.frame.forEach((f, i) => {
    const p = 'node' in f ? { x: px[f.node], y: py[f.node] } : silk.corners[f.corner].knot;
    if (i) rim.lineTo(p.x, p.y); else rim.moveTo(p.x, p.y);
  });
  rim.closePath();
  const guys = new Path2D();
  for (const c of silk.corners) { guys.moveTo(c.knot.x, c.knot.y); guys.lineTo(c.far.x, c.far.y); }

  const base = mix(0.27, 0.42, dawn);
  const tint = '222,228,212';
  const reach = compact ? 190 : 330;
  const torch = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, reach);
  torch.addColorStop(0, `rgba(${tint},.95)`); torch.addColorStop(0.4, `rgba(${tint},.42)`); torch.addColorStop(1, `rgba(${tint},0)`);
  // Against the moon a thread is a dark line; against the dark it is a pale one.
  const disc = (silk.height * MOON() * mix(cam.s, 1, 0.5)) / cam.s;
  const thread = (alpha: number) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, disc);
    g.addColorStop(0, `rgba(7,12,11,${alpha + 0.42})`); g.addColorStop(0.955, `rgba(7,12,11,${alpha + 0.36})`); g.addColorStop(1, `rgba(${tint},${alpha})`);
    return g;
  };
  ctx.lineWidth = 0.9; ctx.strokeStyle = thread(base); ctx.stroke(fine);
  ctx.lineWidth = 1.1; ctx.strokeStyle = thread(base + 0.1); ctx.stroke(strong);
  ctx.globalAlpha = frameIn; ctx.lineWidth = 1.3; ctx.stroke(rim);
  // Kept faint behind the headline so it never crosses out the text.
  ctx.globalAlpha = frameIn * mix(0.25, 1, ramp(scroll, 0.15, 0.4)); ctx.stroke(guys); ctx.globalAlpha = 1;
  // Only while there is a pointer to light the way: a phone at rest skips all of this.
  if (pointer && time - pointer.at < 6) {
  ctx.save();
  const dark = new Path2D(); dark.rect(-w * 2, -h * 2, w * 4, h * 4); dark.arc(0, 0, disc, 0, Math.PI * 2);
  ctx.clip(dark, 'evenodd');
  ctx.strokeStyle = torch; ctx.lineWidth = 1.1; ctx.stroke(fine); ctx.lineWidth = 1.25; ctx.stroke(strong);
  ctx.restore();
  }

  if (clock < RAYS) {
    ctx.globalAlpha = 1 - ramp(clock, RAYS - 0.4, RAYS);
    ctx.strokeStyle = 'rgba(230,240,255,.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -cam.y / cam.s); ctx.lineTo(spider.pos.x, spider.pos.y - 10); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  for (const t of tethers) {
    if (t.life <= 0) continue;
    const ax = px[t.node], ay = py[t.node];
    ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(230,232,216,${0.62 * t.life})`;
    ctx.beginPath();
    if (t.snapped) {
      // Both ends curl back after the snap.
      const k = t.life * 0.5;
      ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax + (t.x - ax) * k * 0.5, ay + (t.y - ay) * k * 0.5 + 24 * (1 - t.life), ax + (t.x - ax) * k, ay + (t.y - ay) * k);
      ctx.moveTo(t.x, t.y); ctx.quadraticCurveTo(t.x + (ax - t.x) * k * 0.5, t.y + (ay - t.y) * k * 0.5 + 30 * (1 - t.life), t.x + (ax - t.x) * k, t.y + (ay - t.y) * k);
    } else {
      const g = t.life, sag = 9;
      const ex = ax + (t.x - ax) * g, ey = ay + (t.y - ay) * g;
      ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + ex) / 2, (ay + ey) / 2 + sag, ex, ey);
    }
    ctx.stroke();
  }

  if (litAmount > 0.01 && litDrawn) {
    ctx.lineJoin = 'round';
    for (const [width, alpha] of [[7, 0.16], [1.9, 0.95]]) {
      ctx.strokeStyle = `rgba(255,108,70,${alpha * litAmount})`; ctx.lineWidth = width;
      ctx.beginPath();
      for (const d of drops) {
        if (d.project.group !== litDrawn) continue;
        const i = Math.floor(d.node / (m + 1));
        ctx.moveTo(px[d.node], py[d.node]);
        for (let j = (d.node % (m + 1)) - 1; j >= 0; j--) {
          const k = silk.id(i, j);
          if (silk.whole(k, k + 1) < 1) ctx.moveTo(px[k], py[k]); else ctx.lineTo(px[k], py[k]);
        }
        ctx.lineTo(px[hub], py[hub]);
      }
      ctx.stroke();
    }
  }

  if (dawn > 0.02) {
    for (const b of beads) {
      const show = clamp((dawn - b.hue * 0.6) / 0.4);
      if (show <= 0 || silk.whole(b.a, b.b) < 1) continue;
      const u = 1 - b.t, mx = (px[b.a] + px[b.b]) / 2, my = (py[b.a] + py[b.b]) / 2;
      const cx = mx + (px[hub] - mx) * 0.055, cy = my + (py[hub] - my) * 0.055;
      const x = u * u * px[b.a] + 2 * u * b.t * cx + b.t * b.t * px[b.b];
      const y = u * u * py[b.a] + 2 * u * b.t * cy + b.t * b.t * py[b.b];
      const twinkle = b.r > 2 && !calm.matches ? 1 + Math.max(0, Math.sin(time * 1.4 + b.hue * 40)) ** 8 * 0.5 : 1;
      const r = b.r * show * twinkle;
      ctx.drawImage(bead, x - r, y - r, r * 2, r * 2);
    }
  }

  for (const d of drops) {
    const x = px[d.node], y = py[d.node];
    d.button.style.transform = `translate(${(cam.x + x * cam.s).toFixed(1)}px, ${(cam.y + y * cam.s).toFixed(1)}px)`;
    const dim = litDrawn && d.project.group !== litDrawn ? 1 - litAmount * 0.5 : 1;
    d.button.style.opacity = (d.grown * dim).toFixed(2);
    if (d.grown < 0.01) continue;
    const jelly = calm.matches ? 0 : clamp(silk.vy[d.node] / 900, -0.12, 0.12);
    const r = d.r * d.grown * (1 + d.swell);
    ctx.save();
    ctx.translate(x, y); ctx.globalAlpha = dim;
    ctx.drawImage(shade, -r * 1.7, -r * 1.2, r * 3.4, r * 3.4);
    ctx.scale(1 - jelly, 1.03 + jelly);
    if (d.art) ctx.drawImage(d.art, -r, -r, r * 2, r * 2);
    else { ctx.fillStyle = d.project.bg; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(0, 0, Math.max(0, r - 0.5), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  for (const t of names) {
    const a = (t.at * Math.PI) / 180;
    const half = t.el.offsetWidth / 2 + 14;
    const x = clamp(cam.x + Math.cos(a) * silk.width * (t.out ?? 1.2) * cam.s, half, w - half);
    const y = clamp(cam.y + Math.sin(a) * silk.height * (t.out ?? 1.17) * cam.s, 96, h - 26);
    t.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    t.el.classList.toggle('lit', lit === t.id);
  }

  visitors.draw(ctx, time, spider.size, calm.matches);
  if (!handoff.away) spider.draw(ctx);
}

/* ---------- running ---------- */

let running = false, visible = true, before = 0;
function loop(now: number) {
  if (!running) return;
  const dt = Math.min(0.04, (now - before) / 1000 || 0.016);
  before = now;
  // Ask for the next frame first: if one frame ever fails, the web must not freeze with it.
  requestAnimationFrame(loop);
  frame(dt);
}
function sync() {
  const should = visible && !document.hidden && !document.querySelector('dialog[open]');
  if (should && !running) { running = true; before = performance.now(); requestAnimationFrame(loop); }
  running = should;
}

readScroll();
layout();
setYarn(read<number>('no-spiders', 0) === 1);
if (scroll > 0.05) clock = DONE;
addEventListener('resize', layout);
document.addEventListener('visibilitychange', sync);
addEventListener('night', sync);
onCatch(() => { const t = $('#tally'); t.hidden = !kinds(); t.querySelector('b')!.textContent = String(kinds()); });
// The fifth kind changes her. Whoever already has all five meets her green.
onCatch(() => {
  if (allCaught() && spider && !spider.green) spider.moult(() => {
    if (!calm.matches) silk.strike(spider.pos.x, spider.pos.y, 0, 900, 90);
    [2, 5, 9, 12].forEach((n, i) => sound.pluck(n, 0.9, 0.02 + i * 0.1));
  });
});
// The last entry is the current one, and merely touching the edge of the screen is not being on it.
new IntersectionObserver((all) => { visible = all[all.length - 1].intersectionRatio > 0; sync(); }, { threshold: [0, 0.01] }).observe(stage);
// The headline moves when its typeface arrives, so tie the threads again.
void document.fonts.ready.then(() => { const keep = clock; w = 0; layout(); clock = keep; });
sync();

if (import.meta.env.DEV) {
  Object.assign(window, { __web: { frame, get silk() { return silk; }, get spider() { return spider; }, get drops() { return drops; }, get tethers() { return tethers; }, get visitors() { return visitors; }, get clock() { return clock; }, set clock(v) { clock = v; }, cam } });
}
