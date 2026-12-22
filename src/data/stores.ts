import type { Lang, Link, Project, Text } from './projects';

/** Each store by its own mark. Used by the pages and by the card on the web, so both always match. */
const marks: Record<Link['store'], string> = {
  play: '<path fill="#4285f4" d="M1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087z"/><path fill="#ea4335" d="M12.504 12.022l4.298-4.271L3.45.195A1.466 1.466 0 0 0 1.337.924z"/><path fill="#fbbc04" d="M22.018 13.298l-5.216 2.952-4.298-4.228 4.298-4.271 5.216 2.953a1.49 1.49 0 0 1 0 2.594z"/><path fill="#34a853" d="M12.504 12.022L1.349 23.109a1.48 1.48 0 0 0 2.101.697l13.352-7.556z"/>',
  ios: '<path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>',
  web: '<g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c5.5 5.6 5.5 14.4 0 20M12 2c-5.5 5.6-5.5 14.4 0 20"/></g>',
};
const lead: Record<Link['store'], Text> = {
  play: { en: 'Get it on', el: 'Απόκτησέ το στο' },
  ios: { en: 'Download on the', el: 'Λήψη από το' },
  web: { en: 'See it at', el: 'Δες το στο' },
};

export const mark = (store: Link['store']) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${marks[store]}</svg>`;

/** Every way to get a project, as badges, or a tag saying why there is none yet. */
export function badges(p: Project, lang: Lang) {
  const order = ['play', 'ios', 'web'];
  const links = p.links.toSorted((a, b) => order.indexOf(a.store) - order.indexOf(b.store)).map((l) =>
    `<a class="store" data-store="${l.store}" href="${l.href}" target="_blank" rel="noreferrer">${mark(l.store)}<span><small>${lead[l.store][lang]}</small> <b>${l.label}</b></span><span class="sr">: ${p.name}</span></a>`);
  return (p.status ? `<span class="status">${p.status[lang]}</span>` : '') + links.join('');
}
