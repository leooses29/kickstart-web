import { ORIGEN_INTERNO } from '../lib/origen.mjs';
// Todos los lunes a las 8:17 (hora de Córdoba) arma el borrador de noticias de la semana.
export default async () => {
  const origen = ORIGEN_INTERNO;
  if (!origen || !process.env.ADMIN_KEY) return;
  await fetch(`${origen}/.netlify/functions/blog-noticias-background`, { method: 'POST', headers: { 'x-admin-key': process.env.ADMIN_KEY } });
};

export const config = { schedule: '17 11 * * 1' };
