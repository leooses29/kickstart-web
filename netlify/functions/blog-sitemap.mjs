// Mapa del sitio del blog para Google: /sitemap-blog.xml (está declarado en robots.txt).
import { getStore } from '@netlify/blobs';
import { publicadas, sitemap } from '../lib/blog-core.mjs';

export default async () => {
  const notas = await publicadas(getStore({ name: 'blog', consistency: 'strong' }));
  return new Response(sitemap(notas), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=600' } });
};

export const config = { path: '/sitemap-blog.xml' };
