// Blog público: /blog (lista) y /blog/<slug> (nota). Se arma en el servidor para que Google y las IA lean el texto completo.
import { getStore } from '@netlify/blobs';
import { publicadas, porSlug, paginaLista, paginaNota } from '../lib/blog-core.mjs';

const html = (status, cuerpo) => new Response(cuerpo, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=300' } });

export default async (req, context) => {
  const store = getStore({ name: 'blog', consistency: 'strong' });
  const slug = (context.params && context.params.slug) || '';
  if (!slug) return html(200, paginaLista(await publicadas(store)));
  const nota = /^[a-z0-9-]{1,80}$/.test(slug) ? await porSlug(store, slug) : null;
  if (!nota) return new Response(null, { status: 302, headers: { location: '/blog' } });
  return html(200, paginaNota(nota));
};

export const config = { path: ['/blog', '/blog/:slug'] };
