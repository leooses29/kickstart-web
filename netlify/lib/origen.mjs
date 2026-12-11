// Dirección interna del sitio para que las funciones lean sus propios archivos.
// Usa la de Netlify (no el dominio propio) para no depender de que el dominio esté activo.
export const ORIGEN_INTERNO = process.env.ORIGEN_INTERNO || 'https://kickstart-web.netlify.app';
