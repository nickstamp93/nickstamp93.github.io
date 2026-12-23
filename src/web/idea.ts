/** "Got an idea?": every answer becomes a thread, and the threads become a plan I can be sent. */
import { email } from '../data/copy';
import { closest, ideaCopy, parts, plan, proof, stages, who, type Line, type Part, type Stage, type Who } from '../data/idea';
import type { Lang } from '../data/projects';
import { ask } from './api';
import { allCaught } from './collection';
import { calm, clamp, fit, player, yarn } from './player';
import type { Footing, Hold, Point } from './silk';
import { sound } from './sound';
import { Spider } from './spider';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const lang = document.documentElement.lang as Lang, t = ideaCopy[lang];
const TAU = Math.PI * 2, RINGS = 6;
/** Round the web from the top, so that things often picked together don't end up side by side. */
const ROUND: Part[] = ['phone', 'pay', 'live', 'media', 'tv', 'country', 'web', 'remind', 'map', 'account'];

/* ---------- the web ---------- */

/** One spoke for each possible part. All of them hold her up, but only the picked ones light. */
class IdeaWeb implements Footing {
  mid: Point = { x: 0, y: 0 }; rx = 1; ry = 1;
  readonly spokes = ROUND.map((id, i) => ({ id, angle: -Math.PI / 2 + (i / ROUND.length) * TAU, lit: 0, on: false, age: 9 }));
  size(w: number, h: number) { this.mid = { x: w / 2, y: h / 2 - 6 }; this.rx = w / 2 - Math.min(70, w * 0.17); this.ry = h / 2 - 46; }
  /** A spot on spoke `i`, 0 at the hub to 1 at its drop. A fresh thread is still ringing. */
  spot(i: number, r: number): Point {
    const s = this.spokes[i % this.spokes.length], x = Math.cos(s.angle) * this.rx * r, y = Math.sin(s.angle) * this.ry * r, d = Math.hypot(x, y) || 1;
    const ring = calm.matches ? 0 : Math.sin(s.age * 34) * Math.exp(-s.age * 2.6) * 11 * Math.sin(Math.PI * clamp(r));
    return { x: this.mid.x + x - (y / d) * ring, y: this.mid.y + y + (x / d) * ring };
  }
  where({ a: ring, b: i, t: u }: Hold): Point {
    const p = this.spot(i, ring / RINGS), q = this.spot(i + 1, ring / RINGS), sag = 1 - 0.2 * u * (1 - u);
    return { x: this.mid.x + (p.x + (q.x - p.x) * u - this.mid.x) * sag, y: this.mid.y + (p.y + (q.y - p.y) * u - this.mid.y) * sag };
  }
  hold(x: number, y: number) {
    let best = { a: 1, b: 0, t: 0, distance: Infinity };
    for (let a = 1; a <= RINGS; a++) for (let b = 0; b < this.spokes.length; b++) for (let k = 0; k < 4; k++) {
      const h = { a, b, t: k / 4 }, p = this.where(h), distance = Math.hypot(p.x - x, p.y - y);
      if (distance < best.distance) best = { ...h, distance };
    }
    return best;
  }
  sway() { return { x: 0, y: 0 }; }
}

const canvas = $<HTMLCanvasElement>('#idea-web'), web = new IdeaWeb(), her = new Spider(web, { x: 0, y: 0 });
const tags = new Map(parts.map((p) => [p.id, p.tag[lang]]));
let placed = '', errand = -1;

const wake = player(canvas, (dt) => {
  const { w, h, ctx } = fit(canvas);
  web.size(w, h);
  her.size = w < 420 ? 0.5 : 0.66; her.still = calm.matches; her.yarn = yarn(); her.green = allCaught();
  if (placed !== `${w} ${h}`) { placed = `${w} ${h}`; her.moveTo(web, web.mid); }
  let busy = false;
  for (const s of web.spokes) {
    s.age += dt;
    s.lit = calm.matches ? Number(s.on) : clamp(s.lit + (s.on ? dt * 2.6 : -dt * 4));
    busy ||= s.age < 2.2 || s.lit !== Number(s.on);
  }
  // Out to the new thread, then home again.
  const goal = errand >= 0 ? web.spot(errand, 0.6) : web.mid;
  her.go(goal.x, goal.y); her.walk(dt, Math.PI / 2); her.update(dt);
  if (errand >= 0 && her.resting) errand = -1;

  const n = web.spokes.length;
  ctx.lineCap = 'round'; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(206,216,200,.2)'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const end = web.spot(i, 1); ctx.moveTo(web.mid.x, web.mid.y); ctx.lineTo(end.x, end.y);
    for (let a = 1; a <= RINGS; a++) for (let k = 0; k <= 6; k++) { const p = web.where({ a, b: i, t: k / 6 }); if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
  }
  ctx.stroke();
  web.spokes.forEach((s, i) => {
    if (!s.lit) return;
    ctx.strokeStyle = '#ece9de'; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let k = 0; k <= 20; k++) { const p = web.spot(i, (k / 20) * s.lit); ctx.lineTo(p.x, p.y); }
    ctx.stroke();
    // Neighbours that are both lit get tied together.
    const tie = Math.min(s.lit, web.spokes[(i + 1) % n].lit);
    if (tie) {
      ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(236,233,222,${0.7 * tie})`; ctx.beginPath();
      for (let a = 1; a <= RINGS; a++) for (let k = 0; k <= 6; k++) { const p = web.where({ a, b: i, t: k / 6 }); if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
      ctx.stroke();
    }
  });
  her.draw(ctx);
  ctx.font = `600 ${w < 420 ? 13.5 : 15}px 'Commissioner Variable', system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  web.spokes.forEach((s, i) => {
    if (s.lit < 0.6) return;
    const p = web.spot(i, 1), text = tags.get(s.id)!, half = ctx.measureText(text).width / 2 + 12, x = clamp(p.x, half + 1, w - half - 1);
    ctx.globalAlpha = (s.lit - 0.6) / 0.4;
    ctx.fillStyle = '#b92a0e'; ctx.beginPath(); ctx.roundRect(x - half, p.y - 15, half * 2, 30, 15); ctx.fill();
    // A dark rim keeps crowded labels apart.
    ctx.strokeStyle = '#040808'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText(text, x, p.y + 1); ctx.globalAlpha = 1;
  });
  return busy || errand >= 0 || !her.resting;
});
addEventListener('resize', wake); addEventListener('yarn', wake); calm.addEventListener('change', wake);

/* ---------- the plan, and sending it ---------- */

const form = $<HTMLFormElement>('#idea-form'), say = $<HTMLInputElement>('#idea-say');
const first = $('#idea-first'), later = $('#idea-later'), status = $('#idea-note');
const post = $<HTMLFormElement>('#idea-send'), address = $<HTMLInputElement>('#idea-email'), button = $<HTMLButtonElement>('#idea-send .primary');
/** One key per idea, kept until it has gone through, so that a retry can't save it twice. */
let key = crypto.randomUUID(), sending = false;
/** Sent as it stands. Any change opens it up again. */
let sent = false;
const ready = () => { sent = false; button.removeAttribute('aria-disabled'); tell(''); };
const items = new Map([...document.querySelectorAll<HTMLElement>('[data-line]')].map((li) => [li.dataset.line as Line, li]));
const show = (kind: string, on: (id: string) => boolean) => { for (const el of document.querySelectorAll<HTMLElement>(`[data-${kind}]`)) el.hidden = !on(el.dataset[kind]!); };

function letter(has: Set<Part>, audience: Who | null, stage: Stage | null) {
  const list = (ask: 'where' | 'needs') => parts.filter((p) => p.ask === ask && has.has(p.id)).map((p) => p.label[lang]).join(', ');
  const answers: [string, string | undefined][] = [
    [t.who, who.find((w) => w.id === audience)?.label[lang]], [t.where, list('where')], [t.needs, list('needs')], [t.stage, stages.find((s) => s.id === stage)?.label[lang]],
  ];
  return [t.hello, '', `${t.mine} ${say.value.trim()}`, '', ...answers.filter(([, a]) => a).map(([q, a]) => `${q} ${a}`), ''].join('\n');
}
const read = () => {
  const data = new FormData(form);
  return { has: new Set([...data.getAll('where'), ...data.getAll('needs')] as Part[]), audience: data.get('who') as Who | null, stage: data.get('stage') as Stage | null };
};

const tell = (words: string, bad = false) => { status.textContent = words; status.classList.toggle('bad', bad); };

function update() {
  const { has, audience, stage } = read();
  for (const s of web.spokes) if (s.on !== has.has(s.id)) {
    s.on = !s.on;
    if (s.on) { s.age = 0; errand = web.spokes.indexOf(s); sound.pluck(errand, 0.8); }
  }
  wake();

  const count = $('#idea-count'), words = has.size === 0 ? t.empty : has.size === 1 ? t.one : t.count.replace('{n}', String(has.size));
  if (count.textContent !== words) count.textContent = words;
  $('#idea-result').hidden = has.size === 0;

  const steps = plan((p) => has.has(p), audience, stage);
  for (const li of items.values()) li.hidden = true;
  for (const [box, ids] of [[first, steps.first], [later, steps.later]] as const) for (const id of ids) { const li = items.get(id)!; li.hidden = false; box.append(li); }
  $('#idea-wait').hidden = steps.later.length === 0;

  const near = closest([...has]);
  show('part', (id) => has.has(id as Part)); show('near', (id) => near.includes(id)); show('next', (id) => id === stage);
  $('#idea-near').hidden = near.length === 0;
  for (const id of near) $(`[data-near="${id}"] .shares span`).textContent = proof.find((p) => p.id === id)!.has.filter((p) => has.has(p)).map((p) => tags.get(p)).join(', ');

  if (!sending) ready();
}
form.addEventListener('input', update);
address.addEventListener('input', () => { if (!sending) ready(); });
form.addEventListener('submit', (e) => e.preventDefault());
post.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sending || sent) return;
  const { has, audience, stage } = read(), to = address.value.trim();
  sending = true; button.setAttribute('aria-disabled', 'true'); tell(t.sending);
  const saved = await ask('/ideas', { key, lang, email: to, idea: say.value.trim(), who: audience, stage, parts: [...has] });
  sending = false; sent = Boolean(saved);
  if (!sent) button.removeAttribute('aria-disabled');
  if (sent) { key = crypto.randomUUID(); tell(t.sent.replace('{email}', () => to)); sound.pluck(12, 0.6); } else tell(t.notSent.replace('{me}', email), true);
});
$('#idea-copy').addEventListener('click', async () => {
  const { has, audience, stage } = read();
  try { await navigator.clipboard.writeText(letter(has, audience, stage)); tell(t.copied); } catch { tell(t.notCopied, true); }
});
// Browsers can bring answers back after a reload.
update();

// A shared link to this section would otherwise stop at the top: smooth scrolling gets cut off while the page loads.
const [arrival] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
if (location.hash === '#idea' && arrival?.type === 'navigate') {
  const land = () => $('#idea').scrollIntoView({ behavior: 'instant' });
  if (document.readyState === 'complete') land(); else addEventListener('load', land, { once: true });
}
