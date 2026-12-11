import { ORIGEN_INTERNO } from '../lib/origen.mjs';
// Panel del blog: POST /api/blog-admin con el encabezado x-admin-key = ADMIN_KEY (la misma clave del panel de IA).
// Acciones: "lista" (todas las notas), "guardar" ({nota}), "publicar" / "despublicar" / "borrar" ({id}),
// "noticias" (arma ahora un borrador con las noticias de la semana; tarda uno o dos minutos y aparece en la lista).
import { getStore } from '@netlify/blobs';
import { claveValida, listar, guardar, cambiarEstado } from '../lib/blog-core.mjs';

const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'metodo' });
  if (!claveValida(req.headers.get('x-admin-key'))) return json(401, { error: 'clave' });
  let body = {};
  try { body = await req.json(); } catch (e) {}
  const store = getStore({ name: 'blog', consistency: 'strong' });
  const id = String(body.id || '');
  switch (body.accion) {
    case 'lista': return json(200, { notas: await listar(store) });
    case 'guardar': { const r = await guardar(store, body.nota || {}); return json(r.error ? 400 : 200, r); }
    case 'publicar': { const r = await cambiarEstado(store, id, 'publicada'); return json(r.error ? 400 : 200, r); }
    case 'despublicar': { const r = await cambiarEstado(store, id, 'borrador'); return json(r.error ? 400 : 200, r); }
    case 'borrar': { if (!/^[a-z0-9]{10}$/.test(id)) return json(400, { error: 'id' }); await store.delete(`nota/${id}`); return json(200, { ok: true }); }
    case 'noticias': {
      const origen = ORIGEN_INTERNO;
      const r = await fetch(`${origen}/.netlify/functions/blog-noticias-background`, { method: 'POST', headers: { 'x-admin-key': process.env.ADMIN_KEY } });
      return json(r.status === 202 ? 200 : 502, { ok: r.status === 202 });
    }
    default: return json(400, { error: 'accion' });
  }
};

export const config = { path: '/api/blog-admin' };
