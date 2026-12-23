/** Keeps the web that visitors share, and the ideas they send me. */
import { parts, stages, who } from '../../src/data/idea';

const SHOWN = 60;
const KINDS = ['null', 'offbyone', 'race', 'leak', 'heisen'];

interface Bug { key: string; kind: string; x: number; y: number }

const isBug = (v: unknown): v is Bug => {
  const b = v as Partial<Bug> | null | undefined;
  const spot = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 1000;
  return typeof b === 'object' && b !== null && typeof b.key === 'string' && /^[0-9a-f-]{36}$/.test(b.key) && KINDS.includes(b.kind as string) && spot(b.x) && spot(b.y);
};

interface Idea { key: string; lang: 'en' | 'el'; email: string; idea: string; who: string | null; stage: string | null; parts: string[] }

const isIdea = (v: unknown): v is Idea => {
  const i = v as Partial<Idea> | null | undefined;
  const oneOf = (list: { id: string }[], id: unknown) => list.some((x) => x.id === id);
  return typeof i === 'object' && i !== null && typeof i.key === 'string' && /^[0-9a-f-]{36}$/.test(i.key) && (i.lang === 'en' || i.lang === 'el')
    && typeof i.email === 'string' && i.email.length <= 200 && /^[^\s@]+@[^\s@]+$/.test(i.email) && typeof i.idea === 'string' && i.idea.length <= 160
    && (i.who === null || oneOf(who, i.who)) && (i.stage === null || oneOf(stages, i.stage))
    && Array.isArray(i.parts) && i.parts.length > 0 && i.parts.length <= parts.length && i.parts.every((p) => oneOf(parts, p));
};

/** Both are secrets. Without them, ideas are saved and nobody is told. */
interface Alerts { ALERT_URL?: string; ALERT_TOKEN?: string }

/** Tells me that an idea came in. It leaves out the email and the words, because the page says only I read them. Never throws: the idea is already saved. */
async function tell(env: Alerts, idea: Idea) {
  if (!env.ALERT_URL || !env.ALERT_TOKEN) return;
  const label = (list: { id: string; label: { en: string } }[], id: string | null) => list.find((x) => x.id === id)?.label.en ?? 'not answered';
  const body = [`For: ${label(who, idea.who)}`, `Stage: ${label(stages, idea.stage)}`, `Needs: ${idea.parts.map((p) => label(parts, p)).join(', ')}`, `Language: ${idea.lang === 'el' ? 'Greek' : 'English'}`].join('\n');
  try {
    const response = await fetch(env.ALERT_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.ALERT_TOKEN}` },
      body: JSON.stringify({ key: idea.key, level: 'urgent', title: 'Someone sent you an idea', body }),
      signal: AbortSignal.timeout(10_000),
    });
    await response.body?.cancel();
    if (!response.ok) console.error(JSON.stringify({ event: 'alert_refused', status: response.status }));
  } catch (error) {
    console.error(JSON.stringify({ event: 'alert_failed', error: error instanceof Error ? error.name : 'unknown' }));
  }
}

/** Turns away other sites, oversized bodies and floods. */
async function refuse(request: Request, env: Env, most: number) {
  if (request.headers.get('origin') !== env.SITE) return reply(env, { error: 'wrong origin' }, 403);
  const size = Number(request.headers.get('content-length') ?? NaN);
  if (!(size > 0 && size < most)) return reply(env, { error: 'too big' }, 413);
  // The address is only a key for the limiter, which forgets it within a minute. It is never stored.
  const { success } = await env.WRITES.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
  return success ? null : reply(env, { error: 'slow down' }, 429);
}

function reply(env: Env, body: unknown, status = 200, cache = 'no-store') {
  return Response.json(body, {
    status,
    headers: { 'access-control-allow-origin': env.SITE, vary: 'Origin', 'cache-control': cache, 'x-content-type-options': 'nosniff' },
  });
}

export default {
  async fetch(request, env: Env & Alerts, ctx): Promise<Response> {
    const { pathname, searchParams } = new URL(request.url), at = `${request.method} ${pathname}`;
    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: { 'access-control-allow-origin': env.SITE, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
      }
      if (at === 'GET /bugs') {
        // Rows are never skipped or removed, so the newest id is also how many there are. `after` keeps the regular check to a row or two.
        const after = Number(searchParams.get('after') ?? 0);
        if (!Number.isSafeInteger(after) || after < 0) return reply(env, { error: 'not a place to start' }, 400);
        const { results } = await env.DB.prepare('SELECT id, kind, x, y FROM bugs WHERE id > ? ORDER BY id DESC LIMIT ?').bind(after, SHOWN).all<{ id: number; kind: string; x: number; y: number }>();
        return reply(env, { count: results[0]?.id ?? after, bugs: results.map((r) => [r.id, r.kind, r.x, r.y]).reverse() });
      }
      if (at === 'POST /bugs') {
        const no = await refuse(request, env, 200);
        if (no) return no;
        const bug = await request.json().catch(() => null);
        if (!isBug(bug)) return reply(env, { error: 'not a bug' }, 400);
        const [, mine, newest] = await env.DB.batch<{ id: number }>([
          env.DB.prepare('INSERT INTO bugs (key, kind, x, y) SELECT ?1, ?2, ?3, ?4 WHERE NOT EXISTS (SELECT 1 FROM bugs WHERE key = ?1)').bind(bug.key, bug.kind, bug.x, bug.y),
          env.DB.prepare('SELECT id FROM bugs WHERE key = ?').bind(bug.key),
          env.DB.prepare('SELECT MAX(id) AS id FROM bugs'),
        ]);
        return reply(env, { id: mine.results[0].id, count: newest.results[0].id }, 201);
      }
      if (at === 'POST /ideas') {
        const no = await refuse(request, env, 2000);
        if (no) return no;
        const idea = await request.json().catch(() => null);
        if (!isIdea(idea)) return reply(env, { error: 'not an idea' }, 400);
        // A second try with the same key wins, in case the answers changed after a reply got lost.
        await env.DB.prepare(`INSERT INTO ideas (key, lang, email, idea, who, stage, parts) VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (key) DO UPDATE SET lang = excluded.lang, email = excluded.email, idea = excluded.idea, who = excluded.who, stage = excluded.stage, parts = excluded.parts`)
          .bind(idea.key, idea.lang, idea.email, idea.idea, idea.who, idea.stage, idea.parts.join(',')).run();
        ctx.waitUntil(tell(env, idea));
        return reply(env, { ok: true }, 201);
      }
      return reply(env, { error: 'nothing here' }, 404);
    } catch (error) {
      console.error(JSON.stringify({ event: 'request_failed', at, error: String(error) }));
      return reply(env, { error: 'something snapped' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
