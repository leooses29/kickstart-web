// Lógica del Generador de Guiones del portal: créditos mensuales por agencia, llamada a la IA y registro de usos.
// Las dependencias (almacenamiento, verificación de la agencia, llamada a la IA) se inyectan para poder probarla.
import { INSTRUCCIONES } from './instrucciones.mjs';
import { INSTRUCCIONES_FLYER, INSTRUCCIONES_ENCUADRE } from './instrucciones-flyer.mjs';
import { INSTRUCCIONES_HOOKS_HISTORIA } from './instrucciones-historias.mjs';
import { INSTRUCCIONES_CARRUSEL } from './instrucciones-carrusel.mjs';
import { INSTRUCCIONES_COTIZACION } from './instrucciones-cotizacion.mjs';
import { extraerCotizacion } from './cotizador-core.mjs';

export const CREDITOS_POR_DEFECTO = 40;
const MAX = { destino: 80, paquete: 900, precio: 160, publico: 120, palabra: 24, extra: 400, ajuste: 300 };

export function mesActual(d = new Date()) {
  // Mes en hora de Argentina (UTC-3), para que el reinicio sea el 1° a las 00:00 de Argentina
  const ar = new Date(d.getTime() - 3 * 3600 * 1000);
  return ar.toISOString().slice(0, 7);
}

const recortar = (s, n) => String(s == null ? '' : s).trim().slice(0, n);

export function limpiarFormulario(f = {}) {
  return {
    destino: recortar(f.destino, MAX.destino),
    paquete: recortar(f.paquete, MAX.paquete),
    precio: recortar(f.precio, MAX.precio),
    publico: recortar(f.publico, MAX.publico),
    palabra: recortar(f.palabra, MAX.palabra).toUpperCase().replace(/[^A-ZÁÉÍÓÚÑ0-9]/g, ''),
    extra: recortar(f.extra, MAX.extra),
  };
}

export function armarPedido(form, agencia, ajuste, anterior, archivo = null) {
  const l = [`Agencia: ${agencia}`, `Destino: ${form.destino || (archivo ? 'sacalo del archivo adjunto' : 'no informado')}`,
    `Paquete (qué incluye, noches, salida y fechas): ${form.paquete || (archivo ? 'sacalo del archivo adjunto' : 'no informado')}`,
    `Precio: ${form.precio || (archivo ? 'sacalo del archivo adjunto' : 'no informado')}`];
  if (form.publico) l.push(`Público: ${form.publico}`);
  if (form.palabra) l.push(`Palabra clave para el CTA: ${form.palabra}`);
  if (form.extra) l.push(`Indicaciones de la agencia: ${form.extra}`);
  let txt = 'Escribí un guion para este anuncio.' +
    (archivo ? ' La información del paquete está en el archivo adjunto (flyer, captura o PDF). Lo que la agencia escribió abajo tiene prioridad sobre el archivo.' : '') +
    '\n\n' + l.join('\n');
  if (anterior) {
    txt += `\n\nVersión anterior (no repitas sus hooks):\n${JSON.stringify(anterior)}`;
    txt += `\n\nLa agencia pide este cambio: ${ajuste || 'otra versión distinta, con otro hook principal'}`;
  }
  if (!archivo) return txt;
  return [bloqueArchivo(archivo), { type: 'text', text: txt }];
}

// Archivo adjunto (imagen o PDF) que manda la agencia: se valida y se pasa a la IA como bloque.
const TIPOS_ARCHIVO = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
const MAX_ARCHIVO_B64 = 5_500_000;
const MAX_ADJ_COT = 5;   // adjuntos por cotización (el total entra en MAX_ARCHIVO_B64)
export function limpiarArchivo(a) {
  if (!a || !a.datos) return { archivo: null };
  const tipo = String(a.tipo || '');
  const datos = String(a.datos).replace(/^data:[^,]*,/, '');
  if (!TIPOS_ARCHIVO.includes(tipo)) return { error: 'tipo_archivo' };
  if (datos.length > MAX_ARCHIVO_B64 || !/^[A-Za-z0-9+/=\s]+$/.test(datos.slice(0, 2000))) return { error: 'archivo_grande' };
  return { archivo: { tipo, datos } };
}
export function bloqueArchivo(archivo) {
  return archivo.tipo === 'application/pdf'
    ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: archivo.datos } }
    : { type: 'image', source: { type: 'base64', media_type: archivo.tipo, data: archivo.datos } };
}
const metaArchivo = (a) => a ? { tipo: a.tipo, kb: Math.round(a.datos.length * 0.75 / 1024) } : null;

export function extraerJSON(texto) {
  const a = texto.indexOf('{'), b = texto.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('respuesta_invalida');
  const o = JSON.parse(texto.slice(a, b + 1));
  if (!o.hookPrincipal || !Array.isArray(o.guion) || !o.guion.length) throw new Error('respuesta_invalida');
  o.hooksAlternativos = Array.isArray(o.hooksAlternativos) ? o.hooksAlternativos.slice(0, 3) : [];
  o.datosFaltantes = Array.isArray(o.datosFaltantes) ? o.datosFaltantes : [];
  o.destino = recortar(o.destino, MAX.destino);
  return o;
}

// pedido: texto, o lista de bloques (texto, imagen, PDF). system: instrucciones (por defecto, las del Generador de Guiones).
export async function llamarClaude({ apiKey, model, pedido, system = INSTRUCCIONES, maxTokens = 4000, fetchImpl = fetch }) {
  const r = await fetchImpl('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model, max_tokens: maxTokens,
      // Sin razonamiento previo y con esfuerzo bajo: el guion es corto, así sale más rápido y más barato.
      // (Sonnet no acepta "disabled"; "between_tools" equivale a no pensar cuando no hay herramientas.)
      thinking: { type: /haiku/.test(model) ? 'disabled' : 'between_tools' },
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: pedido }],
    }),
  });
  if (!r.ok) {
    const detalle = await r.text().catch(() => '');
    const err = new Error('ia_error'); err.status = r.status; err.detalle = detalle.slice(0, 500); throw err;
  }
  const j = await r.json();
  const texto = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  if (j.stop_reason && j.stop_reason !== 'end_turn') console.error('Generador de guiones: stop_reason', j.stop_reason);
  return { texto, uso: j.usage || {} };
}

// --- Generador de flyers: ordenar la información de un paquete ---
export const MAX_FLYER = { texto: 8000, archivoB64: MAX_ARCHIVO_B64 };

export function limpiarEntradaFlyer(body = {}) {
  const texto = recortar(body.texto, MAX_FLYER.texto);
  const { archivo, error } = limpiarArchivo(body.archivo);
  if (error) return { error };
  if (!texto && !archivo) return { error: 'vacio' };
  return { texto, archivo };
}

export function armarPedidoFlyer({ texto, archivo }) {
  const bloques = [];
  if (archivo) bloques.push(bloqueArchivo(archivo));
  bloques.push({ type: 'text', text: 'Ordená esta información para el flyer.' + (archivo ? ' La información principal está en el archivo adjunto.' : '') +
    (texto ? `\n\nInformación del paquete que cargó la agencia:\n${texto}` : '') });
  return bloques;
}

const LIM_FLYER = { destino: 40, pais: 14, fecha: 22, incluye: 60, cta: 18, precio: 14, aclaracion: 34, fechaLarga: 32, recorrido: 110, etiqueta: 24, promo1: 30, promo2: 26, promo3: 40 };
export function extraerFlyer(texto) {
  const a = texto.indexOf('{'), b = texto.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('respuesta_invalida');
  const o = JSON.parse(texto.slice(a, b + 1));
  const s = (k) => String(o[k] == null ? '' : o[k]).trim().slice(0, LIM_FLYER[k]);
  const lista = (x) => (Array.isArray(x) ? x : []).map(v => String(v).trim()).filter(Boolean).slice(0, 12).map(v => v.slice(0, 200));
  const moneda = String(o.moneda || '').toLowerCase().trim();
  const num = (k, n) => String(o[k] == null ? '' : o[k]).replace(/[^0-9.,]/g, '').slice(0, n);
  const entrega = num('entrega', 14), cuotas = num('cuotas', 2), valorCuota = num('valorCuota', 14);
  return {
    destino: s('destino').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 2).join('\n'),
    pais: s('pais'), fecha: s('fecha'), incluye: s('incluye'), cta: s('cta'),
    precio: s('precio').replace(/[^0-9.,]/g, ''),
    moneda: ['usd', 'ars', 'eur'].includes(moneda) ? moneda : '',
    aclaracion: s('aclaracion'),
    // Solo los usan las plantillas que tienen esos campos (GF Travel)
    fechaLarga: s('fechaLarga') || s('fecha'), recorrido: s('recorrido'), etiqueta: s('etiqueta'),
    promo1: s('promo1'), promo2: s('promo2'), promo3: s('promo3'),
    entrega, cuotas, valorCuota, forma: entrega && cuotas && valorCuota ? 'Entrega + cuotas' : 'Precio',
    descartado: lista(o.descartado), dudas: lista(o.dudas),
  };
}

// --- Secuencia de historias: hooks para la historia 1 ---
const MAX_HOOKS = { destino: 80, fecha: 40, incluye: 300, precio: 80, publico: 120, previos: 20, previo: 160 };
export function limpiarEntradaHooks(body = {}) {
  const f = body.paquete || {};
  const previos = (Array.isArray(body.previos) ? body.previos : []).map(x => recortar(x, MAX_HOOKS.previo)).filter(Boolean).slice(-MAX_HOOKS.previos);
  return {
    destino: recortar(f.destino, MAX_HOOKS.destino).replace(/\s+/g, ' '),
    fecha: recortar(f.fecha, MAX_HOOKS.fecha), incluye: recortar(f.incluye, MAX_HOOKS.incluye),
    precio: recortar(f.precio, MAX_HOOKS.precio), publico: recortar(body.publico, MAX_HOOKS.publico), previos,
  };
}
export function armarPedidoHooks(e, agencia) {
  const l = [`Agencia: ${agencia}`, `Destino: ${e.destino}`, `Fecha: ${e.fecha || 'no informada'}`, `Qué incluye: ${e.incluye || 'no informado'}`, `Precio: ${e.precio || 'no informado'}`];
  if (e.publico) l.push(`Público: ${e.publico}`);
  let txt = 'Escribí los hooks para la secuencia de historias de este paquete.\n\n' + l.join('\n');
  if (e.previos.length) txt += '\n\nHooks ya mostrados (no los repitas ni hagas variantes casi iguales):\n- ' + e.previos.join('\n- ');
  return txt;
}
export function extraerHooks(texto) {
  const a = texto.indexOf('{'), b = texto.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('respuesta_invalida');
  const o = JSON.parse(texto.slice(a, b + 1));
  const hooks = (Array.isArray(o.hooks) ? o.hooks : []).map(h => typeof h === 'string' ? { formula: '', hook: h } : h)
    .filter(h => h && typeof h.hook === 'string' && h.hook.trim())
    .map(h => ({ formula: String(h.formula || '').trim().slice(0, 40), hook: h.hook.trim().replace(/\.$/, '').slice(0, 140) })).slice(0, 5);
  if (!hooks.length) throw new Error('respuesta_invalida');
  const cta = (Array.isArray(o.cta) ? o.cta : []).filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().replace(/\.$/, '').slice(0, 100)).slice(0, 3);
  return { hooks, cta };
}

// --- Carrusel: textos de los 8 slides ---
export function limpiarEntradaCarrusel(body = {}) {
  const { archivo, error } = limpiarArchivo(body.archivo);
  if (error) return { error };
  const destino = recortar(body.destino, 80).replace(/\s+/g, ' ');
  if (!destino && !archivo) return { error: 'falta_destino' };
  return { destino, paquete: recortar(body.paquete, 1500), archivo };
}
export function armarPedidoCarrusel(e, agencia) {
  const texto = `Escribí los textos del carrusel.\n\nAgencia: ${agencia}\nDestino: ${e.destino || 'sacalo del archivo adjunto'}\nDatos del paquete: ${e.paquete || (e.archivo ? 'sacalos del archivo adjunto' : 'no informados')}`;
  return e.archivo ? [bloqueArchivo(e.archivo), { type: 'text', text: texto }] : texto;
}
const ICONOS_CARRUSEL = ['sol', 'barco', 'ocaso', 'luna', 'cafe', 'camara', 'montana', 'compras', 'avion'];
// Corta en la última palabra entera y no deja un *asterisco* sin cerrar
function cortarTexto(v, n) {
  let s = String(v == null || typeof v === 'object' ? '' : v).replace(/\s+/g, ' ').trim();
  if (s.length > n) { s = s.slice(0, n + 1); const i = s.lastIndexOf(' '); s = (i > n * .5 ? s.slice(0, i) : s.slice(0, n)).replace(/[\s,;:]+$/, ''); }
  return (s.match(/\*/g) || []).length % 2 ? s + '*' : s;
}
export function extraerCarrusel(texto) {
  const a = texto.indexOf('{'), b = texto.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('respuesta_invalida');
  const o = JSON.parse(texto.slice(a, b + 1)), g = (s, k, n) => cortarTexto((o[s] || {})[k], n);
  const items = (s, n, campos) => (Array.isArray((o[s] || {}).items) ? o[s].items : []).slice(0, n).map(x => Object.fromEntries(Object.entries(campos).map(([k, m]) => [k, cortarTexto((x || {})[k], m)])));
  const textos = {
    hook: { titulo: g('hook', 'titulo', 90) },
    numero: { grande: cortarTexto((o.numero || {}).grande, 7), titulo: g('numero', 'titulo', 60), items: items('numero', 3, { n: 24, t: 46 }) },
    momento: { titulo: g('momento', 'titulo', 70) }, lugar: { titulo: g('lugar', 'titulo', 60) },
    dia: { titulo: g('dia', 'titulo', 40), items: items('dia', 4, { i: 10, h: 18, t: 38 }).map(x => ({ ...x, i: ICONOS_CARRUSEL.includes(x.i) ? x.i : 'sol' })) },
    dato: { titulo: g('dato', 'titulo', 50), items: items('dato', 2, { n: 7, u: 10, t: 24, d: 80 }) },
    viaje: { titulo: g('viaje', 'titulo', 50), incluye: (Array.isArray((o.viaje || {}).incluye) ? o.viaje.incluye : []).map(x => cortarTexto(x, 34)).filter(Boolean).slice(0, 4).join('\n') },
    cierre: { titulo: g('cierre', 'titulo', 44), palabra: cortarTexto((o.cierre || {}).palabra, 12).toLocaleUpperCase('es').split(' ')[0] },
  };
  if (!textos.hook.titulo) throw new Error('respuesta_invalida');
  return { destino: cortarTexto(o.destino, 30), textos, verificar: (Array.isArray(o.verificar) ? o.verificar : []).map(x => cortarTexto(x, 160)).filter(Boolean).slice(0, 8) };
}

// --- Encuadre automático ---
export const MAX_ENCUADRES = 400;
export function extraerPersonas(texto) {
  const a = texto.indexOf('{'), b = texto.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('respuesta_invalida');
  const o = JSON.parse(texto.slice(a, b + 1));
  const caja = c => Array.isArray(c) && c.length === 4 && c.every(n => Number.isFinite(+n))
    ? c.map(n => Math.max(0, Math.min(1000, Math.round(+n)))) : null;
  return (Array.isArray(o.personas) ? o.personas : []).slice(0, 6).map(p => {
    const cuerpo = caja(p.cuerpo); if (!cuerpo || cuerpo[2] <= cuerpo[0] || cuerpo[3] <= cuerpo[1]) return null;
    return { cuerpo, cara: caja(p.cara) };
  }).filter(Boolean);
}

// --- Créditos ---
export async function leerCreditos(store, slug, mes) {
  return (await store.get(`creditos/${slug}/${mes}`, { type: 'json' })) || { usados: 0, extra: 0 };
}

export function limiteDe(datos, c, env) {
  const base = Number(datos && datos.creditosIA) > 0 ? Number(datos.creditosIA) : (Number(env.CREDITOS_MES) || CREDITOS_POR_DEFECTO);
  return base + (Number(c.extra) || 0);
}

export function resumenCreditos(datos, c, env, mes) {
  const limite = limiteDe(datos, c, env);
  return { mes, usados: c.usados || 0, limite, restantes: Math.max(0, limite - (c.usados || 0)) };
}

// --- Acciones de la agencia ---
export async function manejar(body, deps) {
  const { store, verificar, env, ia, ahora = new Date() } = deps;
  const { accion, slug, code } = body || {};
  const datos = await verificar(slug, code);
  if (!datos) return [401, { error: 'sesion' }];
  const agencia = (datos.empresa && datos.empresa.nombre) || '';
  const mes = mesActual(ahora);
  const c = await leerCreditos(store, slug, mes);

  if (accion === 'estado') {
    const lista = await store.list({ prefix: `registros/${mes}/` });
    const mios = [];
    for (const b of lista.blobs || []) {
      if (!b.key.endsWith(`-${slug}`)) continue;
      const r = await store.get(b.key, { type: 'json' });
      if (r) mios.push({ id: b.key.split('/').pop(), fecha: r.fecha, destino: r.form.destino, form: r.form, titulo: r.salida && r.salida.titulo, resultado: r.salida, voto: r.voto || 0 });
    }
    mios.sort((a, b) => b.fecha.localeCompare(a.fecha));
    return [200, { creditos: resumenCreditos(datos, c, env, mes), historial: mios.slice(0, 20) }];
  }

  if (accion === 'generar') {
    const form = limpiarFormulario(body.form);
    const adj = limpiarArchivo(body.archivo);
    if (adj.error) return [400, { error: adj.error }];
    const archivo = adj.archivo;
    if (!form.destino && !archivo) return [400, { error: 'falta_destino' }];
    const limite = limiteDe(datos, c, env);
    if ((c.usados || 0) >= limite) return [402, { error: 'sin_creditos', creditos: resumenCreditos(datos, c, env, mes) }];
    let anterior = null;
    if (body.baseId) {
      const prev = await store.get(`registros/${mes}/${String(body.baseId).replace(/[^a-z0-9-]/gi, '')}`, { type: 'json' });
      if (prev && prev.slug === slug) anterior = prev.salida;
    }
    const ajuste = recortar(body.ajuste, MAX.ajuste);
    const pedido = armarPedido(form, agencia, ajuste, anterior, archivo);
    let salida, uso;
    try {
      const r = await ia(pedido);
      uso = r.uso;
      try { salida = extraerJSON(r.texto); }
      catch (e) { e.detalle = String(r.texto || '').slice(0, 300); throw e; }
    } catch (e) {
      console.error('Generador de guiones:', e.message, e.status || '', e.detalle || '');
      return [502, { error: 'ia', creditos: resumenCreditos(datos, c, env, mes) }];
    }
    // El crédito se descuenta solo si el guion salió bien
    const c2 = await leerCreditos(store, slug, mes);
    c2.usados = (c2.usados || 0) + 1;
    await store.setJSON(`creditos/${slug}/${mes}`, c2);
    // Si el destino salió del archivo, se guarda en el formulario para el historial y el panel interno
    if (!form.destino) form.destino = salida.destino || salida.titulo || 'Paquete';
    const id = `${ahora.getTime()}-${slug}`;
    await store.setJSON(`registros/${mes}/${id}`, {
      fecha: ahora.toISOString(), slug, agencia, form, ajuste: anterior ? (ajuste || 'otra versión') : '', baseId: anterior ? body.baseId : '',
      archivo: metaArchivo(archivo), // solo tipo y tamaño, no el archivo
      salida, modelo: env.ANTHROPIC_MODEL || '', uso: uso || {}, voto: 0, comentario: '',
    });
    return [200, { id, resultado: salida, form, creditos: resumenCreditos(datos, c2, env, mes) }];
  }

  if (accion === 'flyer') {
    const entrada = limpiarEntradaFlyer(body);
    if (entrada.error) return [400, { error: entrada.error }];
    const limite = limiteDe(datos, c, env);
    if ((c.usados || 0) >= limite) return [402, { error: 'sin_creditos', creditos: resumenCreditos(datos, c, env, mes) }];
    let salida, uso;
    try {
      const r = await ia(armarPedidoFlyer(entrada), { system: INSTRUCCIONES_FLYER, maxTokens: 1500 });
      uso = r.uso;
      try { salida = extraerFlyer(r.texto); }
      catch (e) { e.detalle = String(r.texto || '').slice(0, 300); throw e; }
    } catch (e) {
      console.error('Ordenar flyer:', e.message, e.status || '', e.detalle || '');
      return [502, { error: 'ia', creditos: resumenCreditos(datos, c, env, mes) }];
    }
    const c2 = await leerCreditos(store, slug, mes);
    c2.usados = (c2.usados || 0) + 1;
    await store.setJSON(`creditos/${slug}/${mes}`, c2);
    // Registro sin el archivo (solo tipo y tamaño), para el panel de Kickstart
    await store.setJSON(`flyers/${mes}/${ahora.getTime()}-${slug}`, {
      fecha: ahora.toISOString(), slug, agencia, texto: entrada.texto.slice(0, 2000),
      archivo: entrada.archivo ? { tipo: entrada.archivo.tipo, kb: Math.round(entrada.archivo.datos.length * 0.75 / 1024) } : null,
      salida, modelo: env.ANTHROPIC_MODEL || '', uso: uso || {},
    });
    return [200, { resultado: salida, creditos: resumenCreditos(datos, c2, env, mes) }];
  }

  if (accion === 'hooks') {
    // Secuencia de historias: 5 hooks (mismo criterio que el Generador de Guiones) + 3 frases de llamado a la acción. Usa 1 crédito.
    const entrada = limpiarEntradaHooks(body);
    if (!entrada.destino) return [400, { error: 'falta_destino' }];
    const limite = limiteDe(datos, c, env);
    if ((c.usados || 0) >= limite) return [402, { error: 'sin_creditos', creditos: resumenCreditos(datos, c, env, mes) }];
    let salida, uso;
    try {
      const r = await ia(armarPedidoHooks(entrada, agencia), { system: INSTRUCCIONES_HOOKS_HISTORIA, maxTokens: 1200 });
      uso = r.uso;
      try { salida = extraerHooks(r.texto); }
      catch (e) { e.detalle = String(r.texto || '').slice(0, 300); throw e; }
    } catch (e) {
      console.error('Hooks de historias:', e.message, e.status || '', e.detalle || '');
      return [502, { error: 'ia', creditos: resumenCreditos(datos, c, env, mes) }];
    }
    const c2 = await leerCreditos(store, slug, mes);
    c2.usados = (c2.usados || 0) + 1;
    await store.setJSON(`creditos/${slug}/${mes}`, c2);
    await store.setJSON(`historias/${mes}/${ahora.getTime()}-${slug}`, {
      fecha: ahora.toISOString(), slug, agencia, entrada, salida, modelo: env.ANTHROPIC_MODEL || '', uso: uso || {},
    });
    return [200, { resultado: salida, creditos: resumenCreditos(datos, c2, env, mes) }];
  }

  if (accion === 'carrusel') {
    // Carrusel orgánico: textos de los 8 slides, sin precio. Usa 1 crédito. Los revisa una persona antes de bajarlos.
    const entrada = limpiarEntradaCarrusel(body);
    if (entrada.error) return [400, { error: entrada.error }];
    if ((c.usados || 0) >= limiteDe(datos, c, env)) return [402, { error: 'sin_creditos', creditos: resumenCreditos(datos, c, env, mes) }];
    let salida, uso;
    try {
      const r = await ia(armarPedidoCarrusel(entrada, agencia), { system: INSTRUCCIONES_CARRUSEL, maxTokens: 2500 });
      uso = r.uso;
      try { salida = extraerCarrusel(r.texto); }
      catch (e) { e.detalle = String(r.texto || '').slice(0, 300); throw e; }
    } catch (e) {
      console.error('Carrusel:', e.message, e.status || '', e.detalle || '');
      return [502, { error: 'ia', creditos: resumenCreditos(datos, c, env, mes) }];
    }
    const c2 = await leerCreditos(store, slug, mes);
    c2.usados = (c2.usados || 0) + 1;
    await store.setJSON(`creditos/${slug}/${mes}`, c2);
    await store.setJSON(`carruseles/${mes}/${ahora.getTime()}-${slug}`, {
      fecha: ahora.toISOString(), slug, agencia, entrada: { ...entrada, archivo: metaArchivo(entrada.archivo) }, salida, modelo: env.ANTHROPIC_MODEL || '', uso: uso || {},
    });
    return [200, { resultado: salida, creditos: resumenCreditos(datos, c2, env, mes) }];
  }

  if (accion === 'cotizacion') {
    // Cotizador: ordena el material del mayorista (texto, imágenes o PDF) y escribe los textos de venta. Usa 1 crédito.
    // Acepta varios adjuntos (ej. captura de vuelos + captura de servicios terrestres); "archivo" suelto sigue funcionando.
    const crudos = Array.isArray(body.archivos) ? body.archivos.slice(0, MAX_ADJ_COT) : body.archivo ? [body.archivo] : [];
    const archivos = [];
    for (const a of crudos) { const x = limpiarArchivo(a); if (x.error) return [400, { error: x.error }]; if (x.archivo) archivos.push(x.archivo); }
    if (archivos.reduce((s, a) => s + a.datos.length, 0) > MAX_ARCHIVO_B64) return [400, { error: 'archivo_grande' }];
    const entrada = { texto: String(body.texto || '').trim().slice(0, MAX_FLYER.texto), archivos };
    if (!entrada.texto && !archivos.length) return [400, { error: 'vacio' }];
    const limite = limiteDe(datos, c, env);
    if ((c.usados || 0) >= limite) return [402, { error: 'sin_creditos', creditos: resumenCreditos(datos, c, env, mes) }];
    let salida, uso;
    try {
      const n = archivos.length;
      const bloques = [...archivos.map(bloqueArchivo), { type: 'text', text: 'Armá la cotización con esta información.' +
        (n === 1 ? ' La información principal está en el archivo adjunto.' : '') +
        (n > 1 ? ` La información está repartida en ${n} archivos adjuntos (por ejemplo, los vuelos en una captura y los servicios terrestres u hoteles en otra): combinalos en una sola cotización, sin repetir datos.` : '') +
        (entrada.texto ? `\n\nInformación que cargó la agencia:\n${entrada.texto}` : '') }];
      const r = await ia(bloques, { system: INSTRUCCIONES_COTIZACION, maxTokens: 5000 });
      uso = r.uso;
      try { salida = extraerCotizacion(r.texto); }
      catch (e) { e.detalle = String(r.texto || '').slice(0, 300); throw e; }
    } catch (e) {
      console.error('Cotizador:', e.message, e.status || '', e.detalle || '');
      return [502, { error: 'ia', creditos: resumenCreditos(datos, c, env, mes) }];
    }
    const c2 = await leerCreditos(store, slug, mes);
    c2.usados = (c2.usados || 0) + 1;
    await store.setJSON(`creditos/${slug}/${mes}`, c2);
    await store.setJSON(`cotizador/${mes}/${ahora.getTime()}-${slug}`, {
      fecha: ahora.toISOString(), slug, agencia, texto: entrada.texto.slice(0, 2000),
      archivo: archivos[0] ? { tipo: archivos[0].tipo, kb: Math.round(archivos[0].datos.length * 0.75 / 1024) } : null,
      archivos: archivos.map(a => ({ tipo: a.tipo, kb: Math.round(a.datos.length * 0.75 / 1024) })),
      salida: { titulo: salida.titulo, dudas: salida.dudas }, modelo: env.ANTHROPIC_MODEL || '', uso: uso || {},
    });
    return [200, { resultado: salida, creditos: resumenCreditos(datos, c2, env, mes) }];
  }

  if (accion === 'encuadre') {
    // Encuadre automático: no descuenta créditos, pero tiene un tope mensual propio por agencia
    const datosImg = String(body.imagen || '').replace(/^data:[^,]*,/, '');
    if (!datosImg || datosImg.length > 600_000 || !/^[A-Za-z0-9+/=\s]+$/.test(datosImg.slice(0, 2000))) return [400, { error: 'imagen' }];
    const clave = `encuadres/${slug}/${mes}`;
    const usados = (await store.get(clave, { type: 'json' })) || { n: 0 };
    if (usados.n >= MAX_ENCUADRES) return [429, { error: 'tope' }];
    let personas;
    try {
      const r = await ia([{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: datosImg } },
        { type: 'text', text: 'Detectá las personas de esta foto.' }], { system: INSTRUCCIONES_ENCUADRE, maxTokens: 500 });
      personas = extraerPersonas(r.texto);
    } catch (e) {
      console.error('Encuadre:', e.message, e.status || '');
      return [502, { error: 'ia' }];
    }
    await store.setJSON(clave, { n: usados.n + 1 });
    return [200, { personas }];
  }

  // Guiones que Kickstart mandó al planificador de esta agencia (los manda el panel interno, ver manejarAdmin)
  if (accion === 'planificador') {
    return [200, { guiones: await guionesPlanificador(store, slug) }];
  }
  if (accion === 'grabado') {
    const key = `planificador/${slug}/${String(body.id || '').replace(/[^a-z0-9-]/gi, '')}`;
    const g = await store.get(key, { type: 'json' });
    if (!g || g.slug !== slug) return [404, { error: 'no_encontrado' }];
    g.estado = body.grabado ? 'grabado' : 'para_grabar';
    g.grabado = body.grabado ? ahora.toISOString() : '';
    await store.setJSON(key, g);
    return [200, { ok: true, guion: g }];
  }

  if (accion === 'voto') {
    const id = String(body.id || '').replace(/[^a-z0-9-]/gi, '');
    const key = `registros/${mes}/${id}`;
    const r = await store.get(key, { type: 'json' });
    if (!r || r.slug !== slug) return [404, { error: 'no_encontrado' }];
    r.voto = body.voto === 1 ? 1 : body.voto === -1 ? -1 : 0;
    r.comentario = recortar(body.comentario, 500);
    await store.setJSON(key, r);
    return [200, { ok: true }];
  }

  return [400, { error: 'accion' }];
}

// Igual que idUsuario() en portal/js/portal.js
export function normUsuario(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
export async function idUsuario(usuario) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kickstart-portal|' + normUsuario(usuario)));
  return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

// --- Guiones en el planificador de la agencia ---
// planificador/<slug>/<id del guion>: copia del guion (para que no dependa del mes en que se generó), el mes del
// planificador donde va, y el estado (para_grabar / grabado) que marca la agencia.
export async function guionesPlanificador(store, slug) {
  const prefijo = slug ? `planificador/${slug}/` : 'planificador/';
  const lista = await store.list({ prefix: prefijo });
  const out = [];
  for (const b of lista.blobs || []) { const g = await store.get(b.key, { type: 'json' }); if (g) out.push(g); }
  out.sort((a, b) => (b.mes || '').localeCompare(a.mes || '') || (b.enviado || '').localeCompare(a.enviado || ''));
  return out;
}
const mesValido = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m || '');

// --- Panel de Kickstart (protegido con ADMIN_KEY) ---
export async function manejarAdmin(body, deps) {
  const { store, ahora = new Date() } = deps;
  const mes = /^\d{4}-\d{2}$/.test(body.mes || '') ? body.mes : mesActual(ahora);
  // Mandar un guion generado al planificador de su agencia (solo Kickstart). id = id del guion en registros/.
  if (body.accion === 'plan_mandar') {
    const id = String(body.id || '').replace(/[^a-z0-9-]/gi, '');
    const slug = id.split('-').slice(1).join('-');
    if (!/^[a-f0-9]{32}$/.test(slug)) return [400, { error: 'id' }];
    // Se busca en el mes que diga el pedido y, si no, en el actual y los dos anteriores
    const meses = [body.mesRegistro, mesActual(ahora), mesActual(new Date(ahora.getFullYear(), ahora.getMonth() - 1, 15)), mesActual(new Date(ahora.getFullYear(), ahora.getMonth() - 2, 15))].filter(mesValido);
    let r = null;
    for (const m of meses) { r = await store.get(`registros/${m}/${id}`, { type: 'json' }); if (r) break; }
    if (!r || r.slug !== slug || !r.salida) return [404, { error: 'no_encontrado' }];
    const key = `planificador/${slug}/${id}`;
    const previo = await store.get(key, { type: 'json' });
    const g = {
      id, slug, agencia: r.agencia, mes: mesValido(body.mes) ? body.mes : mesActual(ahora),
      destino: (r.form && r.form.destino) || r.salida.destino || '', titulo: r.salida.titulo || '', salida: r.salida,
      enviado: (previo && previo.enviado) || ahora.toISOString(), estado: (previo && previo.estado) || 'para_grabar', grabado: (previo && previo.grabado) || '',
    };
    await store.setJSON(key, g);
    return [200, { ok: true, guion: g }];
  }
  if (body.accion === 'plan_quitar') {
    const id = String(body.id || '').replace(/[^a-z0-9-]/gi, '');
    const slug = id.split('-').slice(1).join('-');
    if (!/^[a-f0-9]{32}$/.test(slug)) return [400, { error: 'id' }];
    await store.delete(`planificador/${slug}/${id}`);
    return [200, { ok: true }];
  }
  if (body.accion === 'plan_lista') {
    const slug = /^[a-f0-9]{32}$/.test(body.slug || '') ? body.slug : '';
    return [200, { guiones: await guionesPlanificador(store, slug) }];
  }
  if (body.accion === 'sumar') {
    const slug = body.usuario ? await idUsuario(body.usuario) : String(body.slug || '');
    if (!/^[a-f0-9]{32}$/.test(slug)) return [400, { error: 'slug' }];
    const c = await leerCreditos(store, slug, mes);
    c.extra = (Number(c.extra) || 0) + Math.max(-1000, Math.min(1000, Math.trunc(Number(body.cantidad) || 0)));
    await store.setJSON(`creditos/${slug}/${mes}`, c);
    return [200, { ok: true, creditos: c }];
  }
  const lista = await store.list({ prefix: `registros/${mes}/` });
  const registros = [];
  for (const b of lista.blobs || []) {
    const r = await store.get(b.key, { type: 'json' });
    if (r) registros.push({ id: b.key.split('/').pop(), ...r });
  }
  registros.sort((a, b) => b.fecha.localeCompare(a.fecha));
  const agencias = {};
  for (const r of registros) {
    const a = agencias[r.slug] || (agencias[r.slug] = { slug: r.slug, agencia: r.agencia, guiones: 0, positivos: 0, negativos: 0, tokensEntrada: 0, tokensSalida: 0 });
    a.guiones++; if (r.voto === 1) a.positivos++; if (r.voto === -1) a.negativos++;
    a.tokensEntrada += (r.uso.input_tokens || 0) + (r.uso.cache_read_input_tokens || 0) + (r.uso.cache_creation_input_tokens || 0);
    a.tokensSalida += r.uso.output_tokens || 0;
  }
  // Usos del ordenador de información del Generador de flyers (usan los mismos créditos)
  const lf = await store.list({ prefix: `flyers/${mes}/` });
  for (const b of lf.blobs || []) {
    const r = await store.get(b.key, { type: 'json' }); if (!r) continue;
    const a = agencias[r.slug] || (agencias[r.slug] = { slug: r.slug, agencia: r.agencia, guiones: 0, positivos: 0, negativos: 0, tokensEntrada: 0, tokensSalida: 0 });
    a.flyers = (a.flyers || 0) + 1;
    const u = r.uso || {};
    a.tokensEntrada += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    a.tokensSalida += u.output_tokens || 0;
  }
  // Hooks de la Secuencia de historias (usan los mismos créditos)
  const lh = await store.list({ prefix: `historias/${mes}/` });
  for (const b of lh.blobs || []) {
    const r = await store.get(b.key, { type: 'json' }); if (!r) continue;
    const a = agencias[r.slug] || (agencias[r.slug] = { slug: r.slug, agencia: r.agencia, guiones: 0, positivos: 0, negativos: 0, tokensEntrada: 0, tokensSalida: 0 });
    a.historias = (a.historias || 0) + 1;
    const u = r.uso || {};
    a.tokensEntrada += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    a.tokensSalida += u.output_tokens || 0;
  }
  // Cotizaciones armadas con IA (usan los mismos créditos)
  const lc = await store.list({ prefix: `cotizador/${mes}/` });
  for (const b of lc.blobs || []) {
    const r = await store.get(b.key, { type: 'json' }); if (!r) continue;
    const a = agencias[r.slug] || (agencias[r.slug] = { slug: r.slug, agencia: r.agencia, guiones: 0, positivos: 0, negativos: 0, tokensEntrada: 0, tokensSalida: 0 });
    a.cotizaciones = (a.cotizaciones || 0) + 1;
    const u = r.uso || {};
    a.tokensEntrada += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    a.tokensSalida += u.output_tokens || 0;
  }
  // PDFs armados con IA (usan los mismos créditos)
  const lp = await store.list({ prefix: `pdfs/${mes}/` });
  for (const b of lp.blobs || []) {
    const r = await store.get(b.key, { type: 'json' }); if (!r) continue;
    const a = agencias[r.slug] || (agencias[r.slug] = { slug: r.slug, agencia: r.agencia, guiones: 0, positivos: 0, negativos: 0, tokensEntrada: 0, tokensSalida: 0 });
    a.pdfs = (a.pdfs || 0) + 1;
    const u = r.uso || {};
    a.tokensEntrada += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    a.tokensSalida += u.output_tokens || 0;
  }
  for (const a of Object.values(agencias)) a.creditos = await leerCreditos(store, a.slug, mes);
  return [200, { mes, agencias: Object.values(agencias), registros }];
}
