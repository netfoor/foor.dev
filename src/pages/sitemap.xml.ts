import type { APIRoute } from 'astro';
import { logros, proyectos } from '../lib/contenido.ts';
import { IDIOMAS } from '../lib/idiomas.ts';

export const GET: APIRoute = async ({ site }) => {
  const rutas = ['', 'about/', 'projects/', 'achievements/', 'photos/',
    ...(await proyectos()).map((f) => `projects/${f.id}/`), ...(await logros()).map((f) => `achievements/${f.id}/`)];
  const url = (i: string, r: string) => new URL(`/${i}/${r}`, site).href;
  const entradas = rutas.flatMap((r) => IDIOMAS.map((i) =>
    `<url><loc>${url(i, r)}</loc>${IDIOMAS.map((o) => `<xhtml:link rel="alternate" hreflang="${o}" href="${url(o, r)}"/>`).join('')}</url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entradas.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
