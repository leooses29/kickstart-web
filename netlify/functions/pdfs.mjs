import { ORIGEN_INTERNO } from '../lib/origen.mjs';
// Generador de PDFs del portal: POST /api/pdfs. Acciones (en netlify/lib/pdfs-core.mjs): lista, leer, guardar, borrar,
// ia (deja el pedido y dispara la función de fondo; usa 1 crédito) e ia-estado (¿ya está?). Todas exigen el login de la agencia.
import { getStore } from '@netlify/blobs';
import { verificarAgencia } from '../lib/portal-auth.mjs';
import { manejarPdfs } from '../lib/pdfs-core.mjs';

const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'metodo' });
  let body;
  try { body = await req.json(); } catch (e) { return json(400, { error: 'json' }); }
  const [status, out] = await manejarPdfs(body, {
    store: getStore({ name: 'pdfs', consistency: 'strong' }),
    creditos: getStore({ name: 'generador-guiones', consistency: 'strong' }),
    verificar: (slug, code) => verificarAgencia(slug, code, ORIGEN_INTERNO),
    env: { CREDITOS_MES: process.env.CREDITOS_MES, listo: !!process.env.ANTHROPIC_API_KEY },
    disparar: async id => {
      const r = await fetch(`${ORIGEN_INTERNO}/.netlify/functions/pdf-ia-background`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) });
      if (!r.ok) throw new Error('fondo ' + r.status);
    },
  });
  return json(status, out);
};

export const config = { path: '/api/pdfs' };
