// Blog de Kickstart: notas guardadas en Netlify Blobs (store "blog"), páginas armadas en el servidor
// (para que Google y las IA lean el texto sin JavaScript) y borradores de noticias generados con IA.
import { timingSafeEqual } from 'node:crypto';

export const SITIO = 'https://kickstartmarketing.com.ar';

export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function claveValida(dada) {
  const real = process.env.ADMIN_KEY || '';
  if (real.length < 12 || !dada) return false;
  const a = Buffer.from(String(dada)), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function slugDe(titulo) {
  return String(titulo || 'nota').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'nota';
}

// --- Markdown simple: ## títulos, párrafos, listas, **negrita**, *cursiva*, [links](url) ---
function enLinea(t) {
  let s = esc(t);
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, txt, url) => `<a href="${url}" target="_blank" rel="noopener">${txt}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s;
}

export function markdownAHtml(md) {
  const lineas = String(md || '').replace(/\r/g, '').split('\n');
  const out = []; let parrafo = []; let lista = null;
  const cerrarP = () => { if (parrafo.length) { out.push(`<p>${enLinea(parrafo.join(' '))}</p>`); parrafo = []; } };
  const cerrarL = () => { if (lista) { out.push(`<${lista.tipo}>${lista.items.map(i => `<li>${enLinea(i)}</li>`).join('')}</${lista.tipo}>`); lista = null; } };
  for (const l of lineas) {
    const t = l.trim();
    let m;
    if (!t) { cerrarP(); cerrarL(); continue; }
    if ((m = t.match(/^(#{2,3})\s+(.+)/))) { cerrarP(); cerrarL(); out.push(`<h${m[1].length}>${enLinea(m[2])}</h${m[1].length}>`); continue; }
    if ((m = t.match(/^[-*]\s+(.+)/)) || (m = t.match(/^\d+[.)]\s+(.+)/))) {
      cerrarP();
      const tipo = /^\d/.test(t) ? 'ol' : 'ul';
      if (lista && lista.tipo !== tipo) cerrarL();
      if (!lista) lista = { tipo, items: [] };
      lista.items.push(m[1]); continue;
    }
    if ((m = t.match(/^>\s?(.*)/))) { cerrarP(); cerrarL(); out.push(`<blockquote>${enLinea(m[1])}</blockquote>`); continue; }
    cerrarL(); parrafo.push(t);
  }
  cerrarP(); cerrarL();
  return out.join('\n');
}

export function textoPlano(md, max = 160) {
  const t = String(md || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[#*>_`-]/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : t;
}

// --- Notas ---
// Una nota: { id, slug, titulo, resumen, contenido (markdown), estado: 'borrador'|'publicada', origen: 'manual'|'noticias',
//             fuentes: [{titulo, url}], creada, actualizada, publicada }
export async function listar(store) {
  const { blobs } = await store.list({ prefix: 'nota/' });
  const notas = await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' }).catch(() => null)));
  return notas.filter(Boolean).sort((a, b) => String(b.publicada || b.creada).localeCompare(String(a.publicada || a.creada)));
}

export async function publicadas(store) {
  return (await listar(store)).filter(n => n.estado === 'publicada');
}

export async function porSlug(store, slug) {
  return (await publicadas(store)).find(n => n.slug === slug) || null;
}

async function slugLibre(store, base, id) {
  const todas = await listar(store);
  let s = base, i = 2;
  while (todas.some(n => n.slug === s && n.id !== id)) s = `${base}-${i++}`;
  return s;
}

const MAX = { titulo: 140, resumen: 300, contenido: 40000 };
const recortar = (v, n) => String(v == null ? '' : v).slice(0, n).trim();

export async function guardar(store, datos, ahora = new Date()) {
  const id = /^[a-z0-9]{10}$/.test(datos.id || '') ? datos.id : Math.random().toString(36).slice(2, 12).padEnd(10, '0');
  const previa = await store.get(`nota/${id}`, { type: 'json' }).catch(() => null);
  const titulo = recortar(datos.titulo, MAX.titulo);
  if (!titulo) return { error: 'falta_titulo' };
  const contenido = recortar(datos.contenido, MAX.contenido);
  const nota = {
    ...(previa || {}),
    id, titulo, contenido,
    resumen: recortar(datos.resumen, MAX.resumen) || textoPlano(contenido),
    fuentes: Array.isArray(datos.fuentes) ? datos.fuentes.filter(f => f && /^https?:\/\//.test(f.url || '')).slice(0, 12)
      .map(f => ({ titulo: recortar(f.titulo, 200), url: recortar(f.url, 500) })) : (previa && previa.fuentes) || [],
    origen: (previa && previa.origen) || datos.origen || 'manual',
    estado: (previa && previa.estado) || 'borrador',
    creada: (previa && previa.creada) || ahora.toISOString(),
    actualizada: ahora.toISOString(),
  };
  nota.slug = await slugLibre(store, slugDe(datos.slug || (previa && previa.estado === 'publicada' ? previa.slug : titulo)), id);
  await store.setJSON(`nota/${id}`, nota);
  return { nota };
}

export async function cambiarEstado(store, id, estado, ahora = new Date()) {
  const nota = await store.get(`nota/${id}`, { type: 'json' }).catch(() => null);
  if (!nota) return { error: 'no_existe' };
  if (estado === 'publicada' && !String(nota.contenido || '').trim()) return { error: 'sin_contenido' };
  nota.estado = estado;
  if (estado === 'publicada' && !nota.publicada) nota.publicada = ahora.toISOString();
  nota.actualizada = ahora.toISOString();
  await store.setJSON(`nota/${id}`, nota);
  return { nota };
}

// --- Páginas públicas ---
const fechaLarga = iso => {
  try { return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Argentina/Cordoba' }); }
  catch (e) { return ''; }
};

function pagina({ titulo, descripcion, canonica, cuerpo, jsonld }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#0A0A0A">
<link rel="canonical" href="${esc(canonica)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Kickstart Marketing">
<meta property="og:locale" content="es_AR">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${esc(canonica)}">
<meta property="og:image" content="${SITIO}/images/og-kickstart-2026.jpg">
<meta name="twitter:card" content="summary_large_image">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
<link rel="icon" type="image/svg+xml" href="/images/logo-2026/kickstart-icono.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap">
<link rel="stylesheet" href="/css/style.css?v=20261209b">
</head>
<body>
<div class="page-frame">
  <nav class="site-nav">
    <a href="/" class="brand"><img src="/images/logo-2026/kickstart-logo-nav.svg" alt="Kickstart Marketing" width="466" height="88"></a>
    <div class="nav-links">
      <a href="/">Inicio</a>
      <a href="/quienes-somos.html">Nosotros</a>
      <a href="/clientes.html">Casos de éxito</a>
      <a href="/blog" class="active">Blog</a>
      <a href="/#planes">Planes</a>
    </div>
    <a href="/portal/login.html" class="acceso-agencias mono"><span>ACCESO<span class="long"> AGENCIAS</span></span></a>
    <button class="nav-toggle" aria-label="Abrir menú" aria-expanded="false" onclick="this.setAttribute('aria-expanded', this.parentElement.querySelector('.nav-links').classList.toggle('open'));">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
  </nav>
${cuerpo}
  <section class="section blog-cta">
    <div class="wrap">
      <h2>¿Querés que tu agencia tenga <em>consultas todos los meses</em>?</h2>
      <p>Pedí tu diagnóstico gratis y vemos juntos qué le conviene a tu agencia.</p>
      <a href="https://wa.me/5493541635868?text=Hola%20Leo%2C%20le%C3%AD%20el%20blog%20y%20quiero%20mi%20diagn%C3%B3stico%20gratis" target="_blank" rel="noopener" class="btn btn-primary">Quiero mi diagnóstico gratis</a>
    </div>
  </section>
  <footer class="site-foot">
    <div class="wrap">
      <p class="slogan-foot">Dejamos agencias mejor de lo que las encontramos.</p>
    </div>
  </footer>
</div>
</body>
</html>`;
}

export function paginaLista(notas) {
  const items = notas.map(n => `
      <article class="card blog-item">
        <time datetime="${esc(n.publicada)}">${esc(fechaLarga(n.publicada))}</time>
        <h2><a href="/blog/${esc(n.slug)}">${esc(n.titulo)}</a></h2>
        <p>${esc(n.resumen)}</p>
        <a href="/blog/${esc(n.slug)}" class="mono link-arrow">Leer nota →</a>
      </article>`).join('');
  const cuerpo = `
  <section class="section blog-head">
    <div class="wrap">
      <span class="eyebrow">Blog</span>
      <h1>Marketing para <em>agencias de viajes</em></h1>
      <p class="lead-p">Ideas, novedades de Meta y del turismo, y lo que aprendemos trabajando con agencias todos los días.</p>
    </div>
  </section>
  <section class="section blog-lista-sec">
    <div class="wrap blog-lista">${items || '<p class="blog-vacio">Muy pronto vas a encontrar acá las primeras notas.</p>'}
    </div>
  </section>`;
  return pagina({
    titulo: 'Blog — Kickstart Marketing', descripcion: 'Marketing, publicidad en Meta y ventas para agencias de viajes: notas y novedades de Kickstart Marketing.',
    canonica: `${SITIO}/blog`, cuerpo,
    jsonld: { '@context': 'https://schema.org', '@type': 'Blog', name: 'Blog de Kickstart Marketing', url: `${SITIO}/blog`, inLanguage: 'es-AR',
      publisher: { '@id': `${SITIO}/#organizacion` },
      blogPost: notas.slice(0, 20).map(n => ({ '@type': 'BlogPosting', headline: n.titulo, url: `${SITIO}/blog/${n.slug}`, datePublished: n.publicada })) },
  });
}

export function paginaNota(n) {
  const fuentes = (n.fuentes || []).length ? `
      <div class="blog-fuentes">
        <h2>Fuentes</h2>
        <ul>${n.fuentes.map(f => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo || f.url)}</a></li>`).join('')}</ul>
      </div>` : '';
  const cuerpo = `
  <article class="section blog-nota">
    <div class="wrap blog-texto">
      <a href="/blog" class="mono link-arrow">← Todas las notas</a>
      <time datetime="${esc(n.publicada)}">${esc(fechaLarga(n.publicada))}</time>
      <h1>${esc(n.titulo)}</h1>
      <p class="blog-bajada">${esc(n.resumen)}</p>
      <div class="blog-contenido">
${markdownAHtml(n.contenido)}
      </div>${fuentes}
    </div>
  </article>`;
  return pagina({
    titulo: `${n.titulo} — Kickstart Marketing`, descripcion: n.resumen, canonica: `${SITIO}/blog/${n.slug}`, cuerpo,
    jsonld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: n.titulo, description: n.resumen,
      datePublished: n.publicada, dateModified: n.actualizada, inLanguage: 'es-AR', mainEntityOfPage: `${SITIO}/blog/${n.slug}`,
      author: { '@type': 'Person', name: 'Leo Oses', '@id': `${SITIO}/quienes-somos.html#leo` },
      publisher: { '@id': `${SITIO}/#organizacion` } },
  });
}

export function sitemap(notas) {
  const urls = [`<url><loc>${SITIO}/blog</loc><priority>0.7</priority></url>`]
    .concat(notas.map(n => `<url><loc>${SITIO}/blog/${esc(n.slug)}</loc><lastmod>${esc(String(n.actualizada || n.publicada).slice(0, 10))}</lastmod><priority>0.6</priority></url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls.join('\n  ')}\n</urlset>\n`;
}

// --- Noticias: búsquedas de Google News (sin política) ---
// Para cambiar los temas, editá esta lista.
export const BUSQUEDAS = [
  '"Meta Ads" OR "anuncios de Instagram" OR "publicidad en Facebook"',
  '"marketing digital" tendencias',
  '"agencias de viajes" turismo Argentina',
  '"inteligencia artificial" marketing',
];

export const urlNoticias = q => `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:7d')}&hl=es-419&gl=AR&ceid=AR:es-419`;

const quitarCdata = s => String(s || '').replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
const desescapar = s => String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function leerRss(xml, max = 6) {
  const items = [];
  for (const m of String(xml || '').matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const tag = t => { const r = m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return r ? desescapar(quitarCdata(r[1])) : ''; };
    const titulo = tag('title'), url = tag('link');
    if (titulo && /^https?:\/\//.test(url)) items.push({ titulo, url, fecha: tag('pubDate'), medio: tag('source') });
    if (items.length >= max) break;
  }
  return items;
}

export async function juntarNoticias(fetchImpl = fetch) {
  const vistas = new Set(); const todas = [];
  for (const q of BUSQUEDAS) {
    try {
      const r = await fetchImpl(urlNoticias(q), { headers: { 'user-agent': 'KickstartBlog/1.0' } });
      if (!r.ok) continue;
      for (const n of leerRss(await r.text())) {
        const clave = n.titulo.toLowerCase().slice(0, 60);
        if (!vistas.has(clave)) { vistas.add(clave); todas.push({ ...n, tema: q }); }
      }
    } catch (e) { console.error('Blog noticias: búsqueda falló', q, e.message); }
  }
  return todas;
}

export const INSTRUCCIONES_NOTICIAS = `Sos el editor del blog de Kickstart Marketing, una agencia argentina que hace marketing solo para agencias de viajes
(redes sociales, anuncios en Meta y sistema de ventas). Escribís en español rioplatense con voseo, claro y directo, sin emojis.

Te paso titulares de noticias de la última semana. Elegí las 2 a 4 que más le importan a un dueño de agencia de viajes y escribí UNA nota original:
- No copies ni traduzcas textos de los medios: contá la novedad con tus palabras en una o dos oraciones y dedicá la mayor parte a
  qué significa para una agencia de viajes y qué conviene hacer.
- Solo afirmá lo que dice el titular. Si un dato no está claro, no lo inventes: decí que hay que seguirlo de cerca.
- Nada de política, ni noticias de temas ajenos al marketing, la tecnología aplicada a ventas o el turismo.
- Nunca inventes precios, cifras ni resultados de clientes. No uses la palabra "explotar".
- Cerrá con una invitación a conversar, sin presión de venta.
- Largo: 400 a 700 palabras. Usá subtítulos con "## " y listas con "- " cuando ayuden.

Respondé SOLO con JSON válido, sin texto antes ni después:
{"titulo": "...", "resumen": "una o dos oraciones, máximo 160 caracteres", "contenido": "markdown", "fuentes": [{"titulo": "...", "url": "..."}]}
En "fuentes" poné solo las noticias que usaste, con la url exacta que te pasé.`;

export function pedidoNoticias(noticias) {
  return 'Titulares de la semana:\n\n' + noticias.map((n, i) =>
    `${i + 1}. ${n.titulo}${n.medio ? ' (' + n.medio + ')' : ''}\n   url: ${n.url}\n   fecha: ${n.fecha}`).join('\n');
}

export function leerRespuesta(texto, noticias) {
  const m = String(texto || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  let j; try { j = JSON.parse(m[0]); } catch (e) { return null; }
  if (!j || !j.titulo || !j.contenido) return null;
  const validas = new Set(noticias.map(n => n.url));
  j.fuentes = (Array.isArray(j.fuentes) ? j.fuentes : []).filter(f => f && validas.has(f.url));
  return j;
}
