/** Night shift: sixty seconds of spinning threads and catching bugs. */
import { bugs, copy, type BugId } from '../data/copy';
import { drawBug, drawParcel } from './bugs';
import { allCaught, add, lang, read, say, write } from './collection';
import type { Footing, Hold, Point } from './silk';
import { sound } from './sound';
import { Spider } from './spider';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

const SHIFT = 60, THREAD_LIFE = 11, FULL = 100;
/** When each kind clocks in, in seconds. */
const ARRIVES: [BugId, number][] = [['null', 0], ['offbyone', 7], ['race', 15], ['leak', 23], ['heisen', 31]];

interface Thread { a: Point; b: Point; len: number; age: number; bow: number; vel: number; torn: number; drawn: number }
interface Bug {
  id: BugId; x: number; y: number; vx: number; vy: number; turn: number; scale: number; alpha: number; seed: number;
  state: 'fly' | 'stuck' | 'wrapped' | 'gone'; on: number; at: number; t: number; hops: number; ignore: number; mate: Bug | null;
}

class Strands implements Footing {
  threads: Thread[] = [];
  constructor(private field: () => Point) {}

  spot(i: number, t: number): Point {
    const s = this.threads[i];
    if (!s) return { x: 0, y: 0 };
    const nx = -(s.b.y - s.a.y) / s.len, ny = (s.b.x - s.a.x) / s.len, off = s.bow * Math.sin(Math.PI * t);
    return { x: s.a.x + (s.b.x - s.a.x) * t + nx * off, y: s.a.y + (s.b.y - s.a.y) * t + ny * off };
  }
  alive(s: Thread) { return !s.torn && s.age < THREAD_LIFE; }

  /** Closest live thread to a point. */
  near(x: number, y: number, skip = -1) {
    let best = { i: -1, t: 0, distance: Infinity };
    this.threads.forEach((s, i) => {
      if (i === skip || !this.alive(s)) return;
      const ux = s.b.x - s.a.x, uy = s.b.y - s.a.y;
      const t = clamp(((x - s.a.x) * ux + (y - s.a.y) * uy) / (s.len * s.len)), p = this.spot(i, t);
      const distance = Math.hypot(p.x - x, p.y - y);
      if (distance < best.distance) best = { i, t, distance };
    });
    return best;
  }
  hold(x: number, y: number): Hold & { distance: number } {
    const n = this.near(x, y);
    return { a: n.i, b: n.i, t: n.t, distance: n.distance };
  }
  where(h: Hold) { return h.a < 0 ? this.field() : this.spot(h.a, h.t); }
  sway() { return { x: 0, y: 0 }; }
}

const dialog = $<HTMLDialogElement>('#night'), canvas = $<HTMLCanvasElement>('#night-field'), ctx = canvas.getContext('2d')!;
const panel = $('#night-panel'), t = copy[lang].game;
const strands = new Strands(() => ({ ...spider.pos }));
const spider = new Spider(strands, { x: 0, y: 0 });

let w = 0, h = 0, dpr = 1, clock = 0, left = SHIFT, playing = false, running = false, before = 0;
let swarm: Bug[] = [], pops: { x: number; y: number; text: string; t: number }[] = [];
let silk = FULL, score = 0, streak = 0, lastCatch = -9, spawnIn = 0;
let got: Partial<Record<BugId, number>> = {};
let from: Point | null = null, eye: Point | null = null, byKey = false;
const held = new Set<string>();

/** Pixels of thread a full spool gives. Scaled so a phone and a desktop feel the same. */
const perSilk = () => Math.hypot(w, h) * 0.0078;

function size() {
  w = dialog.clientWidth; h = dialog.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * dpr; canvas.height = h * dpr;
  spider.size = w < 760 ? 0.72 : 0.95;
}

function start() {
  size();
  strands.threads = []; swarm = []; pops = []; got = {};
  silk = FULL; score = 0; streak = 0; lastCatch = -9; left = SHIFT; spawnIn = 0.2; from = null; eye = null;
  spider.yarn = read<number>('no-spiders', 0) === 1; spider.green = allCaught();
  spider.still = false;
  spider.moveTo(strands, { x: w / 2, y: h * 0.42 });
  playing = true; panel.hidden = true;
  $('#night-score').hidden = $('#night-list').hidden = $('#night-share').hidden = true;
  canvas.focus({ preventScroll: true });
}

function invite() {
  const age = SHIFT - left, about = ARRIVES.filter(([, at]) => age >= at);
  // Whoever has just clocked in goes first, then it's a mix that leans towards the newer kinds.
  const fresh = about.find(([id]) => !swarm.some((b) => b.id === id) && !met.has(id));
  const id = fresh ? fresh[0] : about[Math.floor(Math.random() ** 0.8 * about.length)][0];
  met.add(id);
  const side = Math.floor(Math.random() * 4), m = 40, u = 0.15 + Math.random() * 0.7;
  const [x, y] = side === 0 ? [-m, u * h] : side === 1 ? [w + m, u * h] : side === 2 ? [u * w, -m] : [u * w, h + m];
  const tx = w * (0.25 + Math.random() * 0.5), ty = h * (0.25 + Math.random() * 0.5), d = Math.hypot(tx - x, ty - y);
  const pace = (id === 'leak' ? 58 : id === 'heisen' ? 105 : 125) * (0.8 + age / 110) * clamp(Math.hypot(w, h) / 1300, 0.68, 1.2);
  const make = (ox: number, oy: number): Bug => ({
    id, x: x + ox, y: y + oy, vx: ((tx - x) / d) * pace, vy: ((ty - y) / d) * pace, turn: Math.atan2(ty - y, tx - x),
    scale: id === 'leak' ? 0.65 : 1, alpha: 1, seed: Math.random() * 9, state: 'fly', on: -1, at: 0, t: 0, hops: id === 'offbyone' ? 1 : 0, ignore: -1, mate: null,
  });
  if (id === 'race') {
    const gap = Math.min(46, w * 0.09), nx = (-(ty - y) / d) * gap, ny = ((tx - x) / d) * gap, a = make(nx, ny), b = make(-nx, -ny);
    b.seed = a.seed; a.mate = b; b.mate = a; swarm.push(a, b);
  } else swarm.push(make(0, 0));
}
const met = new Set<BugId>();

/* ---------- spinning ---------- */

function reach(to: Point): Point {
  if (!from) return to;
  const d = Math.hypot(to.x - from.x, to.y - from.y), most = silk * perSilk(), k = d > most ? most / d : 1;
  return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
}

function spin() {
  if (!from || !eye) return;
  const a = from, b = reach(eye), len = Math.hypot(b.x - a.x, b.y - a.y);
  from = null;
  if (len < 36) return;
  silk = Math.max(0, silk - len / perSilk());
  strands.threads.push({ a, b, len, age: 0, bow: 0, vel: 260, torn: 0, drawn: 0 });
  sound.pluck(Math.round(clamp(1 - len / (Math.hypot(w, h) * 0.5)) * 12), 0.7);
  if (!swarm.some((x) => x.state === 'stuck')) { const m = strands.spot(strands.threads.length - 1, 0.5); spider.go(m.x, m.y); }
}

const local = (e: PointerEvent): Point => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
canvas.addEventListener('pointerdown', (e) => { if (!playing || e.button) return; byKey = false; from = eye = local(e); canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { byKey = false; eye = local(e); });
canvas.addEventListener('pointerup', (e) => { eye = local(e); if (playing) spin(); if (e.pointerType !== 'mouse') eye = null; });
canvas.addEventListener('pointercancel', () => { from = null; eye = null; });
dialog.addEventListener('keydown', (e) => {
  if (!playing) return;
  if (e.key.startsWith('Arrow')) { held.add(e.key); if (!byKey || !eye) { byKey = true; eye ??= { x: w / 2, y: h / 2 }; } e.preventDefault(); }
  if (e.key === ' ' && e.target === canvas) { e.preventDefault(); if (e.repeat) return; byKey = true; eye ??= { x: w / 2, y: h / 2 }; if (from) spin(); else from = { ...eye }; }
});
dialog.addEventListener('keyup', (e) => held.delete(e.key));

/* ---------- each frame ---------- */

function collect(b: Bug) {
  b.state = 'wrapped'; b.t = 0;
  if (!playing) return;
  if (b.mate && b.mate.state !== 'wrapped') return;
  const worth = bugs.find((x) => x.id === b.id)!.points;
  streak = clock - lastCatch < 1.9 ? streak + 1 : 1; lastCatch = clock;
  const points = worth * Math.min(5, streak);
  score += points; silk = Math.min(FULL, silk + 10);
  got[b.id] = (got[b.id] ?? 0) + 1;
  add(b.id, true);
  pops.push({ x: b.x, y: b.y - 26, text: streak > 1 ? `+${points}  ${streak} ${t.combo}` : `+${points}`, t: 0 });
  sound.pluck(4 + Math.min(10, streak * 2), 1); spider.hop = 1;
}

function tear(i: number) {
  strands.threads[i].torn = 0.001;
  for (const b of swarm) if (b.state === 'stuck' && b.on === i) loosen(b);
  sound.pluck(0, 1);
}
function loosen(b: Bug) { b.state = 'fly'; b.ignore = b.on; b.on = -1; b.t = 0; b.vy -= 20; }

function step(dt: number) {
  clock += dt;
  if (playing) {
    left -= dt; silk = Math.min(FULL, silk + dt * 3);
    if (byKey && eye) {
      const v = 520 * dt;
      eye = {
        x: clamp(eye.x + (Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))) * v, 0, w),
        y: clamp(eye.y + (Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'))) * v, 0, h),
      };
    }
    spawnIn -= dt;
    if (spawnIn < 0 && left > 3) { invite(); spawnIn = 1.45 - (SHIFT - left) * 0.013; }
    if (left <= 0) { finish(); return; }
  }

  for (const s of strands.threads) {
    s.age += dt; s.drawn = Math.min(1, s.drawn + dt * 7);
    if (s.torn) s.torn += dt * 2.6;
    s.vel += (-s.bow * 420 - s.vel * 3.4) * dt; s.bow += s.vel * dt;
  }

  let prey: Bug | null = null, best = Infinity;
  for (const b of swarm) {
    b.t += dt;
    if (b.id === 'heisen' && b.state !== 'wrapped') {
      const seen = eye && Math.hypot(eye.x - b.x, eye.y - b.y) < 115;
      b.alpha += ((seen ? 0.05 : 1) - b.alpha) * Math.min(1, dt * 10);
    }
    if (b.state === 'fly') {
      b.x += b.vx * dt; b.y += b.vy * dt;
      const wob = b.id === 'null' ? 0 : Math.sin(clock * 5 + b.seed) * 26;
      b.x += (-b.vy / Math.hypot(b.vx, b.vy)) * wob * dt; b.y += (b.vx / Math.hypot(b.vx, b.vy)) * wob * dt;
      b.turn = Math.atan2(b.vy, b.vx);
      if (b.id === 'leak') b.scale = Math.min(2.7, b.scale + dt * 0.24);
      const n = strands.near(b.x, b.y, b.ignore);
      if (n.distance < 11 * b.scale && b.alpha > 0.4) {
        if (b.hops > 0) {
          // Over the thread and a little to one side.
          b.hops--; b.ignore = n.i;
          const v = Math.hypot(b.vx, b.vy); b.x += (b.vx / v) * 34; b.y += (b.vy / v) * 34;
          strands.threads[n.i].vel += 160;
        } else if (b.id === 'leak' && b.scale > 1.9) { tear(n.i); b.ignore = n.i; } else {
          b.state = 'stuck'; b.on = n.i; b.at = n.t; b.t = 0;
          const s = strands.threads[n.i];
          s.vel += (b.vx * (-(s.b.y - s.a.y)) + b.vy * (s.b.x - s.a.x)) / s.len * 2;
          s.age = Math.min(s.age, THREAD_LIFE - 5);
          sound.pluck(6, 0.6);
        }
      }
      if (b.x < -90 || b.x > w + 90 || b.y < -90 || b.y > h + 90) b.state = 'gone';
    } else if (b.state === 'stuck') {
      const p = strands.spot(b.on, b.at);
      b.x = p.x; b.y = p.y; b.turn += Math.sin(clock * 21 + b.seed) * dt * 3;
      if (!strands.alive(strands.threads[b.on])) { loosen(b); continue; }
      strands.threads[b.on].vel += Math.sin(clock * 24 + b.seed) * 90 * dt;
      if (b.id === 'leak') { b.scale += dt * 0.35; if (b.scale > 2.7) { tear(b.on); continue; } }
      // Half a race is no race: alone, it works itself free.
      if (b.mate && b.mate.state !== 'stuck' && b.mate.state !== 'wrapped' && b.t > 1.7) { loosen(b); continue; }
      const waiting = b.mate && b.mate.state === 'fly';
      const d = Math.hypot(b.x - spider.pos.x, b.y - spider.pos.y);
      if (d < 24 && !waiting) { collect(b); continue; }
      if (d < best && !waiting) { best = d; prey = b; }
    } else if (b.state === 'wrapped') {
      if (b.t > 0.55) b.alpha -= dt * 3;
      if (b.alpha <= 0) b.state = 'gone';
    }
  }
  swarm = swarm.filter((b) => b.state !== 'gone');
  if (prey) spider.go(prey.x, prey.y);
  spider.look = prey ?? eye;
  spider.walk(dt, Math.PI / 2); spider.update(dt);
  for (const p of pops) p.t += dt;
  pops = pops.filter((p) => p.t < 1.2);
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = 'round';
  strands.threads.forEach((s, i) => {
    const fade = s.torn ? 1 - s.torn : clamp((THREAD_LIFE - s.age) / 1.6);
    if (fade <= 0) return;
    ctx.beginPath();
    const end = s.torn ? 0.5 * (1 - s.torn) : s.drawn;
    for (let k = 0; k <= 14; k++) { const p = strands.spot(i, (k / 14) * end); if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
    if (s.torn) for (let k = 0; k <= 14; k++) { const p = strands.spot(i, 1 - (k / 14) * end); if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
    ctx.strokeStyle = `rgba(226,237,252,${0.18 * fade})`; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = `rgba(236,243,253,${0.92 * fade})`; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = `rgba(240,246,255,${0.8 * fade})`;
    for (const p of [s.a, s.b]) { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); }
  });
  if (from && eye) {
    const to = reach(eye), short = Math.hypot(to.x - eye.x, to.y - eye.y) > 2;
    ctx.setLineDash([6, 6]); ctx.lineWidth = 1.8; ctx.strokeStyle = short ? '#ff8a66' : '#eef3fa';
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke(); ctx.setLineDash([]);
  }
  if (byKey && eye) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(eye.x, eye.y, 11, 0, 7); ctx.moveTo(eye.x - 17, eye.y); ctx.lineTo(eye.x + 17, eye.y); ctx.moveTo(eye.x, eye.y - 17); ctx.lineTo(eye.x, eye.y + 17); ctx.stroke();
  }
  const base = w < 760 ? 0.95 : 1.2;
  for (const b of swarm) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.turn); ctx.scale(b.scale * base, b.scale * base); ctx.globalAlpha = clamp(b.alpha);
    if (b.state === 'wrapped') drawParcel(ctx, clock, Math.min(1, b.t * 6)); else drawBug(ctx, b.id, clock + b.seed);
    ctx.restore();
  }
  spider.draw(ctx);
  ctx.textAlign = 'center'; ctx.font = '650 20px "Commissioner Variable", sans-serif';
  for (const p of pops) { ctx.globalAlpha = clamp(2.4 - p.t * 2); ctx.fillStyle = '#ffd9c9'; ctx.fillText(p.text, clamp(p.x, 70, w - 70), Math.max(112, p.y) - p.t * 34); }
  ctx.globalAlpha = 1;
  $('#hud-score').textContent = String(score);
  $('#hud-time').textContent = String(Math.max(0, Math.ceil(left)));
  $('#hud-silk').style.transform = `scaleX(${(silk / FULL).toFixed(3)})`;
}

function loop(now: number) {
  if (!running) return;
  const dt = Math.min(0.04, (now - before) / 1000 || 0.016);
  before = now; requestAnimationFrame(loop); step(dt); draw();
}

/* ---------- the panel ---------- */

function finish() {
  playing = false; from = null; left = 0; held.clear();
  const total = Object.values(got).reduce((a, b) => a + b, 0), best = read<number>('best', 0), record = score > best;
  if (record) write('best', score);
  panel.hidden = false;
  const title = $('#night-title');
  title.textContent = title.dataset.over!;
  const text = $('#night-text');
  text.hidden = total > 0; text.textContent = text.dataset.none!;
  $('#night-keys').hidden = true;
  $('#night-score').hidden = false;
  $('#night-score').innerHTML = '';
  $('#night-score').append(Object.assign(document.createElement('b'), { textContent: String(score) }), ` ${record && score ? t.newBest : `${t.best}: ${Math.max(best, score)}`}`);
  const list = $('#night-list');
  list.hidden = !total;
  list.replaceChildren(...bugs.filter((b) => got[b.id]).map((b) => Object.assign(document.createElement('li'), { textContent: `${got[b.id]} × ${b.name[lang]}` })));
  const again = $('#night-start'); again.textContent = again.dataset.again!;
  $('#night-share').hidden = !total;
  title.focus({ preventScroll: true });
}

/** Draws the card people can pass on. */
export async function scoreCard(points = score, tally = got): Promise<Blob> {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const g = c.getContext('2d')!;
  const sky = g.createRadialGradient(760, 470, 40, 760, 470, 1150);
  sky.addColorStop(0, '#3a4640'); sky.addColorStop(0.5, '#121c1a'); sky.addColorStop(1, '#050909');
  g.fillStyle = sky; g.fillRect(0, 0, 1080, 1350);
  const cx = 770, cy = 440;
  const disc = new Image(); disc.src = '/scene/moon.webp';
  await disc.decode().then(() => { g.globalAlpha = 0.85; g.drawImage(disc, cx - 300, cy - 300, 600, 600); g.globalAlpha = 1; }).catch(() => {});
  const thread = g.createRadialGradient(cx, cy, 0, cx, cy, 300);
  thread.addColorStop(0.96, 'rgba(7,12,11,.8)'); thread.addColorStop(1, 'rgba(222,228,212,.42)');
  g.strokeStyle = thread; g.lineWidth = 2;
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1300, cy + Math.sin(a) * 1300); g.stroke(); }
  for (let r = 50; r < 1100; r += 44) {
    g.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI * 2, m = a - Math.PI / 18, q = r + (i / 18) * 44;
      if (i) g.quadraticCurveTo(cx + Math.cos(m) * q * 0.93, cy + Math.sin(m) * q * 0.93, cx + Math.cos(a) * q, cy + Math.sin(a) * q); else g.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
    }
    g.stroke();
  }
  const air: Footing = { hold: () => ({ a: 0, b: 0, t: 0, distance: 99 }), where: () => ({ x: 0, y: 0 }), sway: () => ({ x: 0, y: 0 }) };
  const her = new Spider(air, { x: cx, y: cy }); her.size = 4.2; her.reach = 1.22; her.yarn = spider.yarn; her.plant(); her.update(0.3); her.draw(g);
  const face = '"Commissioner Variable", sans-serif';
  g.fillStyle = 'rgba(5,9,9,.84)'; g.fillRect(0, 800, 1080, 550);
  g.fillStyle = '#ece9de'; g.textAlign = 'left';
  g.font = `650 54px ${face}`; g.fillText(t.title, 72, 896);
  g.font = `680 210px ${face}`; g.fillText(String(points), 62, 1082);
  let x = 92;
  for (const b of bugs) {
    if (!tally[b.id]) continue;
    g.save(); g.translate(x, 1176); g.scale(2.1, 2.1); drawBug(g, b.id, 1, false); g.restore();
    g.font = `640 40px ${face}`; g.fillText(`×${tally[b.id]}`, x + 46, 1190); x += 192;
  }
  g.font = `560 38px ${face}`; g.fillStyle = '#ffb59f'; g.fillText(location.host, 72, 1290);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}

async function share() {
  const total = Object.values(got).reduce((a, b) => a + b, 0);
  const file = new File([await scoreCard()], 'night-shift.png', { type: 'image/png' });
  const text = t.shareText.replace('{n}', String(total)).replace('{s}', String(score));
  const data = { files: [file], text, url: `${location.origin}${location.pathname}` };
  if (navigator.canShare?.(data)) { try { await navigator.share(data); } catch { /* They changed their mind. */ } return; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  say(t.saved);
}

export function openNight() {
  const title = $('#night-title'), text = $('#night-text'), go = $('#night-start');
  title.textContent = title.dataset.ready!; text.textContent = text.dataset.ready!; text.hidden = false;
  $('#night-keys').hidden = matchMedia('(hover: none)').matches;
  $('#night-score').hidden = $('#night-list').hidden = $('#night-share').hidden = true;
  go.textContent = go.dataset.start!;
  panel.hidden = false; playing = false; swarm = []; strands.threads = []; pops = []; score = 0; left = SHIFT; silk = FULL;
  dialog.showModal(); dispatchEvent(new Event('night'));
  size();
  spider.yarn = read<number>('no-spiders', 0) === 1; spider.green = allCaught();
  spider.moveTo(strands, { x: w / 2, y: Math.max(90, h * 0.16) });
  go.focus({ preventScroll: true });
  running = true; before = performance.now(); requestAnimationFrame(loop);
}
$('#night-start').addEventListener('click', start);
$('#night-share').addEventListener('click', () => void share());
$('#night-leave').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { running = false; playing = false; held.clear(); dispatchEvent(new Event('night')); });
document.addEventListener('visibilitychange', () => {
  // Time stops while the tab is away.
  if (!dialog.open) return;
  running = !document.hidden;
  if (running) { before = performance.now(); requestAnimationFrame(loop); }
});
addEventListener('resize', () => { if (dialog.open) size(); });

if (import.meta.env.DEV) {
  Object.assign(window, { __night: { step, draw, strands, spider, finish, scoreCard, stop() { running = false; }, get swarm() { return swarm; }, get state() { return { score, silk, left, streak, got, playing }; }, set left(v: number) { left = v; },
    spin(a: Point, b: Point) { from = a; eye = b; spin(); eye = null; } } });
}
