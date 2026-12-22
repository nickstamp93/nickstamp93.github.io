/** Keeps the web that visitors share, and a couple of live figures from my own products. */

const SHOWN = 60;
const KINDS = ['null', 'offbyone', 'race', 'leak', 'heisen'];
/** A figure older than this is hidden rather than shown as today's. */
const STALE = { fuel: 36 * 3600_000, kino: 12 * 3600_000 };

interface Bug { key: string; kind: string; x: number; y: number }

const isBug = (v: unknown): v is Bug => {
  const b = v as Partial<Bug> | null | undefined;
  const spot = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 1000;
  return typeof b === 'object' && b !== null && typeof b.key === 'string' && /^[0-9a-f-]{36}$/.test(b.key) && KINDS.includes(b.kind as string) && spot(b.x) && spot(b.y);
};

function reply(env: Env, body: unknown, status = 200, cache = 'no-store') {
  return Response.json(body, {
    status,
    headers: { 'access-control-allow-origin': env.SITE, vary: 'Origin', 'cache-control': cache, 'x-content-type-options': 'nosniff' },
  });
}

async function page(url: string) {
  const r = await fetch(url, { headers: { 'user-agent': 'arachne-live-figures' }, signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error(`${url} answered ${r.status}`);
  return r.text();
}

const readers = {
  async fuel() {
    const m = /μέση αμόλυβδη (\d),(\d{3})\s*€/.exec(await page('https://efuel.gr/'));
    const price = m ? Number(`${m[1]}.${m[2]}`) : NaN;
    if (!(price > 0.8 && price < 4)) throw new Error('no believable fuel price on the page');
    return { price };
  },
  async kino() {
    const m = /ΚΙΝΟ - Draw #(\d{7})/.exec(await page('https://www.luckyplay.gr/el'));
    if (!m) throw new Error('no KINO draw on the page');
    return { draw: Number(m[1]) };
  },
};

async function refresh(env: Env) {
  await Promise.all(Object.entries(readers).map(async ([name, read]) => {
    try {
      const value = JSON.stringify(await read());
      await env.DB.prepare('INSERT INTO live (name, value, at) VALUES (?1, ?2, ?3) ON CONFLICT (name) DO UPDATE SET value = ?2, at = ?3').bind(name, value, Date.now()).run();
    } catch (error) {
      console.error(JSON.stringify({ event: 'refresh_failed', name, error: String(error) }));
    }
  }));
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname, searchParams } = new URL(request.url), at = `${request.method} ${pathname}`;
    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: { 'access-control-allow-origin': env.SITE, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
      }
      if (at === 'GET /live') {
        const { results } = await env.DB.prepare('SELECT name, value, at FROM live').all<{ name: keyof typeof STALE; value: string; at: number }>();
        const live: Record<string, unknown> = { fuel: null, kino: null };
        for (const r of results) if (Date.now() - r.at < STALE[r.name]) live[r.name] = JSON.parse(r.value);
        // The timer normally keeps these fresh. If it has slipped, catch up behind this answer.
        const newest = Math.max(0, ...results.map((r) => r.at));
        if (Date.now() - newest > 12 * 60_000 && (await env.WRITES.limit({ key: 'refresh' })).success) {
          if (results.length) ctx.waitUntil(refresh(env)); else { await refresh(env); }
        }
        return reply(env, live, 200, 'public, max-age=120');
      }
      if (at === 'GET /bugs') {
        // Rows are never skipped or removed, so the newest id is also how many there are. `after` keeps the regular check to a row or two.
        const after = Number(searchParams.get('after') ?? 0);
        if (!Number.isSafeInteger(after) || after < 0) return reply(env, { error: 'not a place to start' }, 400);
        const { results } = await env.DB.prepare('SELECT id, kind, x, y FROM bugs WHERE id > ? ORDER BY id DESC LIMIT ?').bind(after, SHOWN).all<{ id: number; kind: string; x: number; y: number }>();
        return reply(env, { count: results[0]?.id ?? after, bugs: results.map((r) => [r.id, r.kind, r.x, r.y]).reverse() });
      }
      if (at === 'POST /bugs') {
        if (request.headers.get('origin') !== env.SITE) return reply(env, { error: 'wrong origin' }, 403);
        const size = Number(request.headers.get('content-length') ?? NaN);
        if (!(size > 0 && size < 200)) return reply(env, { error: 'too big' }, 413);
        // The address is only a key for the limiter, which forgets it within a minute. It is never stored.
        const { success } = await env.WRITES.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
        if (!success) return reply(env, { error: 'slow down' }, 429);
        const bug = await request.json().catch(() => null);
        if (!isBug(bug)) return reply(env, { error: 'not a bug' }, 400);
        const [, mine, newest] = await env.DB.batch<{ id: number }>([
          env.DB.prepare('INSERT INTO bugs (key, kind, x, y) SELECT ?1, ?2, ?3, ?4 WHERE NOT EXISTS (SELECT 1 FROM bugs WHERE key = ?1)').bind(bug.key, bug.kind, bug.x, bug.y),
          env.DB.prepare('SELECT id FROM bugs WHERE key = ?').bind(bug.key),
          env.DB.prepare('SELECT MAX(id) AS id FROM bugs'),
        ]);
        return reply(env, { id: mine.results[0].id, count: newest.results[0].id }, 201);
      }
      return reply(env, { error: 'nothing here' }, 404);
    } catch (error) {
      console.error(JSON.stringify({ event: 'request_failed', at, error: String(error) }));
      return reply(env, { error: 'something snapped' }, 500);
    }
  },
  async scheduled(_event, env): Promise<void> { await refresh(env); },
} satisfies ExportedHandler<Env>;
