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

/** With `at`, a spot on the screen, it pops up right there, where they are already looking. Without it, it rises from the bottom. */
export function say(text: string, at?: { x: number; y: number }, title = '') {
  const toast = document.querySelector<HTMLElement>('#toast');
  if (!toast) return;
  toast.replaceChildren(...(title ? [Object.assign(document.createElement('b'), { textContent: title }), ' '] : []), text);
  toast.classList.remove('up'); toast.classList.toggle('here', !!at);
  toast.style.left = toast.style.top = '';
  if (at) {
    const half = toast.offsetWidth / 2 + 16, tall = toast.offsetHeight, above = at.y - 62 - tall;
    toast.style.left = `${Math.max(half, Math.min(document.documentElement.clientWidth - half, at.x))}px`;
    toast.style.top = `${above > 76 ? above : at.y + 62}px`;
  }
  void toast.offsetWidth; // So a second one pops again instead of just changing its words.
  toast.classList.add('up');
  clearTimeout(Number(toast.dataset.timer));
  toast.dataset.timer = String(setTimeout(() => toast.classList.remove('up'), 4200));
}

/** Returns true the first time a kind is caught. `at` is where on the screen it happened. */
export function add(id: BugId, quiet = false, at?: { x: number; y: number }) {
  const first = !caught(id);
  tally[id] = caught(id) + 1;
  write(KEY, tally);
  for (const f of listeners) f();
  if (!quiet) {
    if (first && allCaught()) say(copy[lang].allTitle, at);
    else say(`${kinds()}/${bugs.length} ${copy[lang].caughtOf}`, at, bugs.find((b) => b.id === id)!.name[lang]);
  }
  return first;
}
