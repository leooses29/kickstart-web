// Función de fondo del Generador de PDFs: arma el contenido con IA (puede tardar más de 30 segundos).
// Solo recibe el número de un trabajo que ya dejó guardado /api/pdfs después de verificar a la agencia.
import { getStore } from '@netlify/blobs';
import { llamarClaude } from '../lib/ia-core.mjs';
import { trabajarPdf } from '../lib/pdfs-core.mjs';

export default async (req) => {
  let body = {};
  try { body = await req.json(); } catch (e) { return; }
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
  await trabajarPdf(body.id, {
    store: getStore({ name: 'pdfs', consistency: 'strong' }),
    creditos: getStore({ name: 'generador-guiones', consistency: 'strong' }),
    env: { ANTHROPIC_MODEL: model },
    ia: (pedido, extra) => llamarClaude({ apiKey: process.env.ANTHROPIC_API_KEY, model, pedido, ...extra }),
  });
};
