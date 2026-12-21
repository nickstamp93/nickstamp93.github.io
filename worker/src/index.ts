/** Keeps the web that visitors share, and a couple of live figures from my own products. */

const SHOWN = 400;
const SHORTEST = 80;
/** A figure older than this is hidden rather than shown as today's. */
const STALE = { fuel: 36 * 3600_000, kino: 12 * 3600_000 };

type Line = [number, number, number, number];

const isLine = (v: unknown): v is Line =>
  Array.isArray(v) && v.length === 4 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= 1000) && Math.hypot(v[2] - v[0], v[3] - v[1]) >= SHORTEST;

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
    const { pathname } = new URL(request.url), at = `${request.method} ${pathname}`;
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
      if (at === 'GET /threads') {
        const [rows, total] = await env.DB.batch<{ x1: number; y1: number; x2: number; y2: number; n: number }>([
          env.DB.prepare('SELECT x1, y1, x2, y2 FROM threads ORDER BY id DESC LIMIT ?').bind(SHOWN),
          env.DB.prepare('SELECT COUNT(*) AS n FROM threads'),
        ]);
        return reply(env, { count: total.results[0].n, lines: rows.results.map((r) => [r.x1, r.y1, r.x2, r.y2]).reverse() }, 200, 'public, max-age=10');
      }
      if (at === 'POST /threads') {
        if (request.headers.get('origin') !== env.SITE) return reply(env, { error: 'wrong origin' }, 403);
        const size = Number(request.headers.get('content-length') ?? NaN);
        if (!(size > 0 && size < 200)) return reply(env, { error: 'too big' }, 413);
        // The address is only a key for the limiter, which forgets it within a minute. It is never stored.
        const { success } = await env.WRITES.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
        if (!success) return reply(env, { error: 'slow down' }, 429);
        const body = await request.json<{ line?: unknown }>().catch(() => null);
        const line = body?.line;
        if (!isLine(line)) return reply(env, { error: 'not a thread' }, 400);
        const [, total] = await env.DB.batch<{ n: number }>([
          env.DB.prepare('INSERT INTO threads (x1, y1, x2, y2) VALUES (?, ?, ?, ?)').bind(...line),
          env.DB.prepare('SELECT COUNT(*) AS n FROM threads'),
        ]);
        return reply(env, { count: total.results[0].n }, 201);
      }
      return reply(env, { error: 'nothing here' }, 404);
    } catch (error) {
      console.error(JSON.stringify({ event: 'request_failed', at, error: String(error) }));
      return reply(env, { error: 'something snapped' }, 500);
    }
  },
  async scheduled(_event, env): Promise<void> { await refresh(env); },
} satisfies ExportedHandler<Env>;
