/** A tiny Worker keeps the shared web and takes the ideas people send. The rest of the site works without it. */
export const API = import.meta.env.DEV ? 'http://localhost:8791' : 'https://arachne.nickstamp93.workers.dev';

export async function ask<T>(where: string, body?: unknown): Promise<T | null> {
  try {
    const r = await fetch(API + where, {
      signal: AbortSignal.timeout(6000),
      ...(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    return r.ok ? ((await r.json()) as T) : null;
  } catch { return null; }
}
