import { ask } from './api';
import { lang } from './collection';

interface Live { fuel: { price: number } | null; kino: { draw: number } | null }

/** Fills in today's figures from the products themselves. Anything missing simply stays hidden. */
export async function showLive() {
  const live = await ask<Live>('/live');
  if (!live) return;
  const price = live.fuel && new Intl.NumberFormat(lang === 'el' ? 'el-GR' : 'en-IE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 3 }).format(live.fuel.price);
  const text = { fuel: price, kino: live.kino && `#${live.kino.draw}` };
  for (const el of document.querySelectorAll<HTMLElement>('[data-live]')) {
    const value = text[el.dataset.live as keyof typeof text];
    if (!value) continue;
    el.querySelector('b')!.textContent = value; el.hidden = false;
  }
  for (const [id, value] of [['efuel', text.fuel], ['kino', text.kino]]) {
    if (!value) continue;
    document.querySelector(`#drops [data-id="${id}"] span`)?.append(Object.assign(document.createElement('small'), { textContent: value }));
  }
}
