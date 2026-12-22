import type { APIRoute } from 'astro';
import { path } from '../data/copy';
import { stories } from '../data/stories';

export const GET: APIRoute = ({ site }) => {
  const full = (lang: 'en' | 'el', to: string) => new URL(path(lang, to), site).href;
  const urls = ['', 'work/', ...stories.map((s) => `work/${s.id}/`)].flatMap((to) => (['en', 'el'] as const).map((lang) =>
    `<url><loc>${full(lang, to)}</loc><xhtml:link rel="alternate" hreflang="en" href="${full('en', to)}"/><xhtml:link rel="alternate" hreflang="el" href="${full('el', to)}"/></url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
};
