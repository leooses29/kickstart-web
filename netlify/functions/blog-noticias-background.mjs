// Borrador semanal de noticias (función de fondo: puede tardar varios minutos).
// Junta titulares de Google News (Meta, marketing digital, turismo, IA aplicada al marketing; sin política),
// le pide a Claude una nota original con la mirada de Kickstart y la guarda como BORRADOR. Nada se publica solo:
// Leo la revisa y la publica desde /portal/admin-blog.html.
import { getStore } from '@netlify/blobs';
import { llamarClaude } from '../lib/ia-core.mjs';
import { claveValida, juntarNoticias, INSTRUCCIONES_NOTICIAS, pedidoNoticias, leerRespuesta, guardar } from '../lib/blog-core.mjs';

export default async (req) => {
  if (!claveValida(req.headers.get('x-admin-key'))) return;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) { console.error('Blog noticias: falta ANTHROPIC_API_KEY'); return; }
  const noticias = await juntarNoticias();
  if (noticias.length < 2) { console.error('Blog noticias: muy pocas noticias', noticias.length); return; }
  const { texto } = await llamarClaude({
    apiKey, model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
    pedido: pedidoNoticias(noticias.slice(0, 24)), system: INSTRUCCIONES_NOTICIAS, maxTokens: 4000,
  });
  const nota = leerRespuesta(texto, noticias);
  if (!nota) { console.error('Blog noticias: la respuesta no se pudo leer'); return; }
  const store = getStore({ name: 'blog', consistency: 'strong' });
  await guardar(store, { ...nota, origen: 'noticias' });
};
