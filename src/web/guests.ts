/** The web everyone shares. Visitors let a bug go, and she catches every one. */
import { bugs as kinds, type BugId } from '../data/copy';
import { ask } from './api';
import { drawBug, drawParcel } from './bugs';
import { allCaught, read, write } from './collection';
import { calm, clamp, fit, player, yarn } from './player';
import { seeded, type Footing, type Hold, type Point } from './silk';
import { sound } from './sound';
import { Spider } from './spider';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const TAU = Math.PI * 2, SPOKES = 15, SHOWN = 60;

/** What this visitor left, kept in their own browser. `id` arrives once the Worker has saved it. */
interface Mine { key: string; kind: BugId; x: number; y: number; id?: number }
interface Guest { id: number; kind: BugId; x: number; y: number; mine: boolean; state: 'coming' | 'stuck' | 'wrapped'; t: number; from: Point }
type Row = [number, BugId, number, number];

/** An orb web in the open part of the section. Bugs and feet both hold on to its real threads. */
class Orb implements Footing {
  mid: Point = { x: 0, y: 0 }; box = { x: 0, y: 0, w: 1, h: 1 };
  private far = 1; private gap = 1;
  private readonly at: number[];
  constructor() { const rand = seeded(12); this.at = Array.from({ length: SPOKES }, (_, i) => ((i + rand() * 0.4) / SPOKES) * TAU); }

  size(w: number, h: number, box: Orb['box']) {
    this.box = box; this.mid = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    this.far = Math.hypot(w, h); this.gap = clamp(Math.min(box.w, box.h) / 10, 32, 58);
  }
  private spoke(i: number) { return this.at[i % SPOKES] + (i >= SPOKES ? TAU : 0); }
  where({ a: ring, b: i, t }: Hold): Point {
    const r = ring * this.gap, a = this.spoke(i), b = this.spoke(i + 1), m = (a + b) / 2, q = 1 - t;
    const mix = (f: (n: number) => number) => r * (q * q * f(a) + 2 * q * t * f(m) * 0.93 + t * t * f(b));
    return { x: this.mid.x + mix(Math.cos), y: this.mid.y + mix(Math.sin) };
  }
  hold(x: number, y: number) {
    const dx = x - this.mid.x, dy = y - this.mid.y;
    let a = Math.atan2(dy, dx); while (a < this.at[0]) a += TAU;
    let i = SPOKES - 1; while (i > 0 && this.at[i] > a) i--;
    const t = clamp((a - this.spoke(i)) / (this.spoke(i + 1) - this.spoke(i)));
    // The threads sag inwards between spokes, so measure where this one really runs.
    const one = this.where({ a: 1, b: i, t }), reach = Math.hypot(one.x - this.mid.x, one.y - this.mid.y) || 1;
    const h = { a: Math.max(1, Math.round(Math.hypot(dx, dy) / reach)), b: i, t }, p = this.where(h);
    return { ...h, distance: Math.hypot(p.x - x, p.y - y) };
  }
  sway() { return { x: 0, y: 0 }; }
  /** Where a saved bug sits: its spot in the open box, moved on to the nearest thread. */
  spot(b: { x: number; y: number }) { return this.where(this.hold(this.box.x + (b.x / 1000) * this.box.w, this.box.y + (b.y / 1000) * this.box.h)); }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number, stacked: boolean) {
    const { x: cx, y: cy } = this.mid;
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(206,216,200,.4)'; ctx.beginPath();
    for (const a of this.at) { ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * this.far, cy + Math.sin(a) * this.far); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(206,216,200,.3)'; ctx.beginPath();
    for (let ring = 1; ring * this.gap < this.far; ring++) for (let i = 0; i < SPOKES; i++) {
      const r = ring * this.gap, a = this.spoke(i), b = this.spoke(i + 1), m = (a + b) / 2;
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.quadraticCurveTo(cx + Math.cos(m) * r * 0.93, cy + Math.sin(m) * r * 0.93, cx + Math.cos(b) * r, cy + Math.sin(b) * r);
    }
    ctx.stroke();
    // Fade it out behind the words. The bugs are drawn afterwards, so they stay whole on their way over.
    const edge = stacked ? this.box.y : this.box.x;
    const fade = stacked ? ctx.createLinearGradient(0, edge - 70, 0, edge + 30) : ctx.createLinearGradient(edge - 160, 0, edge + 40, 0);
    fade.addColorStop(0, 'rgba(0,0,0,.14)'); fade.addColorStop(1, '#000');
    ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = fade; ctx.fillRect(0, 0, w, h);
    const ends = ctx.createLinearGradient(0, 0, 0, h);
    ends.addColorStop(0, 'rgba(0,0,0,0)'); ends.addColorStop(0.16, '#000'); ends.addColorStop(0.86, '#000'); ends.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ends; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
}

/** Each kind wrapped up, drawn once. Its colour still shows through the silk. */
const parcels = Object.fromEntries(kinds.map(({ id }) => {
  const c = document.createElement('canvas'); c.width = c.height = 144;
  const g = c.getContext('2d')!; g.translate(72, 72); g.scale(3, 3);
  drawBug(g, id, 0.4, false); drawParcel(g, 0, 0.74);
  return [id, c];
})) as Record<BugId, HTMLCanvasElement>;

const canvas = $<HTMLCanvasElement>('#guests'), section = canvas.parentElement!, words = $('.guests-text'), note = $('#guests-note');
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-leave]')];
const orb = new Orb(), her = new Spider(orb, { x: 0, y: 0 });
let mine = read<Mine | null>('bug', null), guests: Guest[] = [], count = 0, newest = 0;
let clock = 0, scale = 1, stacked = false, placed = false, silent = false, sending = false;

const next = () => guests.find((g) => g.state === 'stuck');

function layout(w: number, h: number) {
  // Everything beside the words belongs to the web. On a phone, that is everything below them.
  stacked = words.offsetWidth > w * 0.8;
  const edge = stacked ? words.offsetTop + words.offsetHeight : words.offsetLeft + words.offsetWidth, m = stacked ? 30 : 56;
  orb.size(w, h, stacked ? { x: m, y: edge + 34, w: w - m * 2, h: h - edge - 34 - m } : { x: edge + 20, y: m + 20, w: w - edge - 20 - m * 1.5, h: h - m * 2 - 20 });
  scale = stacked ? 0.92 : clamp(orb.box.w / 440, 0.9, 1.5); her.size = stacked ? 0.6 : 0.62 + scale * 0.24;
}

const wake = player(section, (dt) => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  clock += dt; layout(w, h);
  her.still = calm.matches; her.yarn = yarn(); her.green = allCaught();
  if (!placed) { placed = true; her.moveTo(orb, orb.mid); }

  const prey = next(), goal = prey ? orb.spot(prey) : orb.mid;
  her.go(goal.x, goal.y); her.walk(dt, Math.PI / 2); her.update(dt);
  for (const g of guests) {
    if (g.state === 'wrapped') { g.t = Math.min(1, g.t + dt * 2.4); continue; }
    g.t += dt;
    if (g.state === 'coming' && g.t >= FLIGHT) { g.state = 'stuck'; g.t = 0; sound.pluck(9, 0.7); }
  }
  if (prey && prey.t > 0.35 && her.resting) {
    prey.state = 'wrapped'; prey.t = 0; her.hop = 1; sound.pluck(4, 1); tell();
  }

  const { ctx } = fit(canvas);
  orb.draw(ctx, w, h, stacked);
  for (const g of guests) paint(ctx, g);
  her.draw(ctx);
  return guests.some((g) => g.state !== 'wrapped' || g.t < 1) || !her.resting || her.hop > 0;
});

const FLIGHT = 1.15;
function paint(ctx: CanvasRenderingContext2D, g: Guest) {
  const to = orb.spot(g), lean = ((g.x * 7 + g.y * 13) % 628) / 100;
  ctx.save();
  if (g.state === 'coming') {
    const u = g.t / FLIGHT, e = u * u * (3 - 2 * u), dx = to.x - g.from.x, dy = to.y - g.from.y, far = Math.hypot(dx, dy) || 1;
    const weave = Math.sin(u * Math.PI) * (Math.sin(u * 11) * 18 - far * 0.14);
    ctx.translate(g.from.x + dx * e - (dy / far) * weave, g.from.y + dy * e + (dx / far) * weave);
    ctx.rotate(Math.atan2(dy, dx) + Math.sin(u * 14) * 0.3); ctx.scale(scale * 1.25, scale * 1.25); drawBug(ctx, g.kind, clock);
  } else if (g.state === 'stuck') {
    ctx.translate(to.x, to.y); ctx.rotate(lean + Math.sin(clock * 26) * 0.16); ctx.scale(scale * 1.25, scale * 1.25);
    if (g.kind === 'heisen') ctx.globalAlpha = 0.55 + Math.sin(clock * 9) * 0.35;
    drawBug(ctx, g.kind, clock);
  } else {
    const s = 48 * scale * (1.25 - 0.25 * g.t);
    ctx.translate(to.x, to.y);
    if (g.mine) {
      const r = 34 * scale, glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
      glow.addColorStop(0, 'rgba(255,108,70,.5)'); glow.addColorStop(1, 'rgba(255,108,70,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    }
    ctx.rotate(lean);
    if (g.t < 1) { ctx.save(); ctx.globalAlpha = 1 - g.t; ctx.scale(scale * 1.25, scale * 1.25); drawBug(ctx, g.kind, clock, false); ctx.restore(); ctx.globalAlpha = g.t; }
    ctx.drawImage(parcels[g.kind], -s / 2, -s / 2, s, s);
    if (g.mine) { ctx.strokeStyle = '#ff7a55'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, 0, 18 * scale, 12.5 * scale, 0, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
}

function tell() {
  const own = guests.find((g) => g.mine), done = own?.state === 'wrapped' ? note.dataset.done! : '';
  // One that is still loose isn't caught yet.
  const caught = Math.max(0, count - guests.filter((g) => g.state !== 'wrapped' && (g.id || mine?.id)).length);
  const total = caught === 1 ? note.dataset.one! : caught ? note.dataset.many!.replace('{n}', caught.toLocaleString(document.documentElement.lang)) : note.dataset.none!;
  // Until the web has answered there is no number to give, and "none yet" would be a guess.
  const text = [done, silent ? (mine && !mine.id ? note.dataset.offline! : '') : newest || count || heard ? total : ''].filter(Boolean).join(' ');
  if (note.textContent !== text) note.textContent = text;
  for (const b of buttons) if (mine) { b.setAttribute('aria-disabled', 'true'); b.classList.toggle('mine', b.dataset.leave === mine.kind); }
}

function put(b: { kind: BugId; x: number; y: number }, id: number, own: boolean, from: Point | null) {
  const moving = from && !calm.matches;
  guests.push({ id, kind: b.kind, x: b.x, y: b.y, mine: own, state: moving ? 'coming' : 'wrapped', t: moving ? 0 : 1, from: from ?? { x: 0, y: 0 } });
  while (guests.length > SHOWN) guests.splice(guests.findIndex((g) => !g.mine), 1);
}

/** The roomiest of a few random spots, clear of where she sits. */
function space() {
  const taken = [...guests.map((g) => orb.spot(g)), orb.mid, orb.mid];
  let best = { x: 500, y: 200 }, room = -1;
  for (let i = 0; i < 24; i++) {
    const p = { x: Math.round(Math.random() * 1000), y: Math.round(Math.random() * 1000) }, at = orb.spot(p);
    const clear = Math.min(...taken.map((q) => Math.hypot(q.x - at.x, q.y - at.y)));
    if (clear > room) { room = clear; best = p; }
  }
  return best;
}

async function send() {
  if (!mine || mine.id || sending) return;
  sending = true;
  const { key, kind, x, y } = mine, r = await ask<{ id: number; count: number }>('/bugs', { key, kind, x, y });
  sending = false; silent = !r;
  if (r) {
    mine.id = r.id; write('bug', mine); count = Math.max(count, r.count);
    guests = guests.filter((g) => g.mine || g.id !== r.id);
  }
  tell();
}

for (const b of buttons) {
  const { w, h, ctx } = fit(b.querySelector('canvas')!);
  ctx.translate(w / 2, h / 2); ctx.rotate(-0.5); ctx.scale(h / 41, h / 41); drawBug(ctx, b.dataset.leave as BugId, 0.4, false);
  b.addEventListener('click', () => {
    if (mine) return;
    const icon = b.querySelector('canvas')!.getBoundingClientRect(), base = canvas.getBoundingClientRect();
    layout(canvas.clientWidth, canvas.clientHeight);
    mine = { key: crypto.randomUUID(), kind: b.dataset.leave as BugId, ...space() }; write('bug', mine);
    put(mine, 0, true, { x: icon.x + icon.width / 2 - base.x, y: icon.y + icon.height / 2 - base.y });
    sound.pluck(12, 0.6); wake(); tell(); void send(); soon(SOONEST);
  });
}

/* She keeps an ear on the web while it is on screen: every few seconds, and less often when nothing happens. */
const SOONEST = 4000, LATEST = 30_000;
let heard = false, near = false, wait = SOONEST, timer = 0;

function soon(ms: number) { clearTimeout(timer); wait = ms; if (near && !document.hidden) timer = window.setTimeout(() => void listen(), ms); }

async function listen() {
  clearTimeout(timer);
  if (sending) { soon(SOONEST); return; }
  if (mine && !mine.id) await send();
  const r = await ask<{ count: number; bugs: Row[] }>(`/bugs?after=${newest}`);
  silent = !r;
  if (r) {
    const fresh = r.bugs.filter(([id]) => id > newest && id !== mine?.id), first = !heard;
    heard = true; count = Math.max(count, r.count); newest = Math.max(newest, r.count);
    // A crowd arriving at once would keep her running for a minute, so only the last few are seen flying in.
    fresh.forEach(([id, kind, x, y], i) => put({ kind, x, y }, id, false, first || i < fresh.length - 4 ? null : { x: canvas.clientWidth + 40, y: Math.random() * canvas.clientHeight }));
    if (fresh.length) wake();
    soon(fresh.length && !first ? SOONEST : Math.min(LATEST, wait * 1.25));
  } else soon(Math.min(LATEST, wait * 2));
  tell();
}

if (mine) put(mine, 0, true, null);
tell(); void send();
new IntersectionObserver((all) => {
  near = all[all.length - 1].isIntersecting;
  if (near) { wait = SOONEST; void listen(); } else clearTimeout(timer);
}, { rootMargin: '300px' }).observe(section);
document.addEventListener('visibilitychange', () => { if (near && !document.hidden) { wait = SOONEST; void listen(); } });
addEventListener('online', () => void send());
addEventListener('resize', wake); addEventListener('yarn', wake);
