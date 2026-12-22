import { ask } from './api';

interface Live { kino: { draw: number } | null }

/** Fills in the latest KINO draw from the product itself. If it is missing, its line simply stays hidden. */
export async function showLive() {
  const live = await ask<Live>('/live');
  if (!live?.kino) return;
  const draw = `#${live.kino.draw}`;
  for (const el of document.querySelectorAll<HTMLElement>('[data-live="kino"]')) { el.querySelector('b')!.textContent = draw; el.hidden = false; }
  document.querySelector('#drops [data-id="kino"] span')?.append(Object.assign(document.createElement('small'), { textContent: draw }));
}
