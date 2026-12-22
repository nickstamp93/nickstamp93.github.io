import { bugs, copy, type BugId } from '../data/copy';
import type { Lang } from '../data/projects';

/** What this visitor has caught so far. Kept in their own browser and nowhere else. */
const KEY = 'bugs';
export const lang: Lang = document.documentElement.lang === 'el' ? 'el' : 'en';

export function read<T>(key: string, fallback: T): T {
  try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback; } catch { return fallback; }
}
export function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing: it lasts until the tab closes. */ }
}

const tally: Partial<Record<BugId, number>> = read(KEY, {});
const listeners: (() => void)[] = [];

export const caught = (id: BugId) => tally[id] ?? 0;
export const kinds = () => bugs.filter((b) => caught(b.id) > 0).length;
export const allCaught = () => kinds() === bugs.length;
export const onCatch = (f: () => void) => { listeners.push(f); f(); };

export function say(text: string) {
  const toast = document.querySelector<HTMLElement>('#toast');
  if (!toast) return;
  toast.textContent = text; toast.classList.add('up');
  clearTimeout(Number(toast.dataset.timer));
  toast.dataset.timer = String(setTimeout(() => toast.classList.remove('up'), 4200));
}

/** Returns true the first time a kind is caught. */
export function add(id: BugId, quiet = false) {
  const first = !caught(id);
  tally[id] = caught(id) + 1;
  write(KEY, tally);
  for (const f of listeners) f();
  if (!quiet) {
    const name = bugs.find((b) => b.id === id)!.name[lang];
    say(first && allCaught() ? copy[lang].allTitle : `${name}: ${kinds()}/${bugs.length} ${copy[lang].caughtOf}`);
  }
  return first;
}
