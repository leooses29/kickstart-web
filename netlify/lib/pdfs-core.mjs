// Lógica del Generador de PDFs del portal: guarda los PDFs de cada agencia (los ve todo su equipo) y arma el contenido con IA.
// La IA corre en una función de fondo (pdf-ia-background.mjs) porque un itinerario largo tarda más que el tiempo máximo de una
// función común: "ia" deja el pedido guardado y devuelve un número de trabajo; "ia-estado" dice si ya está.
// Las dependencias (almacenamiento, verificación, llamada a la IA) se inyectan para poder probarla.
import { limpiarArchivo, bloqueArchivo, leerCreditos, limiteDe, resumenCreditos, mesActual } from './ia-core.mjs';
import { nuevoId, urlOk } from './cotizador-core.mjs';
import { PDFS_INICIALES } from './pdfs-iniciales.mjs';
import { INSTRUCCIONES_PDF, INSTRUCCIONES_PDF_ITINERARIO } from './instrucciones-pdf.mjs';

const S = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
const T = (v, n) => String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, n);
const L = (v, n) => (Array.isArray(v) ? v : []).slice(0, n);
const O = v => (v && typeof v === 'object' ? v : {});
const pct = v => { const n = Number(v); return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 50; };
const foto = f => {
  // Además de las subidas y Unsplash, acepta las fotos que vienen con la plantilla de la agencia
  const propia = /^\/portal\/pdfs\/[a-f0-9]{32}\/fotos\/[a-z0-9-]{1,40}\.jpg$/.test((f && f.url) || '');
  const url = propia ? f.url : urlOk(f && f.url, { foto: true }); if (!url) return null;
  const c = O(f.credito);
  return { url, x: pct(f.x), y: pct(f.y), credito: f.credito ? { autor: S(c.autor, 80), autorUrl: urlOk(c.autorUrl), unsplashUrl: urlOk(c.unsplashUrl) } : null };
};

// Deja los datos del PDF con la forma y los límites esperados (sirve para la IA y para lo que guarda la agencia)
export function limpiarPdf(d) {
  d = O(d);
  const promo = O(d.promo), precio = O(d.precio), num = (v, n) => S(v, 20).replace(/[^\d.,]/g, '').slice(0, n);
  return {
    titulo: T(d.titulo, 60), etiqueta: S(d.etiqueta, 40), fechas: S(d.fechas, 50), distintivo: S(d.distintivo, 48), recorrido: S(d.recorrido, 220),
    promo: { titulo: S(promo.titulo, 40), destacado: S(promo.destacado, 40), detalle: S(promo.detalle, 60) },
    precio: { desde: S(precio.desde == null ? 'desde' : precio.desde, 16), monto: S(precio.monto, 14).replace(/[^\d.,]/g, ''), moneda: S(precio.moneda, 4).toLowerCase() || 'usd', base: S(precio.base, 44),
      forma: precio.forma === 'plan' ? 'plan' : 'precio', entrega: num(precio.entrega, 14), cuotas: num(precio.cuotas, 2), valorCuota: num(precio.valorCuota, 14) },
    incluye: L(d.incluye, 24).map(x => ({ titulo: S(O(x).titulo, 44), detalle: S(O(x).detalle, 120) })).filter(x => x.titulo || x.detalle),
    noIncluye: L(d.noIncluye, 14).map(x => S(x, 200)).filter(Boolean),
    vuelos: L(d.vuelos, 10).map(O).map(x => ({ tramo: S(x.tramo, 16), fecha: S(x.fecha, 20), ruta: S(x.ruta, 70), horario: S(x.horario, 30), vuelo: S(x.vuelo, 24) })).filter(x => x.ruta || x.fecha || x.vuelo),
    hoteles: L(d.hoteles, 20).map(O).map(x => ({ destino: S(x.destino, 40), nombre: S(x.nombre, 80), noches: S(x.noches, 6), zona: S(x.zona, 80), habitacion: S(x.habitacion, 80), regimen: S(x.regimen, 50), descripcion: S(x.descripcion, 400), foto: foto(x.foto) })).filter(x => x.nombre || x.destino),
    itinerario: L(d.itinerario, 40).map(O).map(x => ({ dia: S(x.dia, 16), titulo: S(x.titulo, 90), texto: S(x.texto, 700), noche: S(x.noche, 50), busquedaFoto: S(x.busquedaFoto, 60) })).filter(x => x.titulo || x.texto),
    hojas: L(d.hojas, 12).map(O).map(x => ({ titulo: S(x.titulo, 40), foto: foto(x.foto) })),
    fotosPaquete: L(d.fotosPaquete, 6).map(foto), fotosPrecio: L(d.fotosPrecio, 3).map(foto),   // solo las usan las plantillas con foto en todas las hojas
    tarifas: L(d.tarifas, 12).map(O).map(x => ({ base: S(x.base, 60), porPersona: S(x.porPersona, 48), total: S(x.total, 48) })).filter(x => x.base || x.porPersona),
    pasos: L(d.pasos, 3).map(O).map(x => ({ titulo: S(x.titulo, 30), texto: S(x.texto, 140) })).filter(x => x.titulo || x.texto),
    antes: L(d.antes, 12).map(O).map(x => ({ titulo: S(x.titulo, 40), texto: S(x.texto, 400) })).filter(x => x.titulo || x.texto),
    cierre: S(d.cierre, 30), contacto: S(d.contacto, 80), legales: T(d.legales, 500),
    portada: foto(d.portada), busquedaPortada: S(d.busquedaPortada, 60),
  };
}

const leerJSON = texto => {
  const a = String(texto || '').indexOf('{'), b = String(texto || '').lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('respuesta_invalida');
  return JSON.parse(texto.slice(a, b + 1));
};
const dudasDe = o => L(O(o).dudas, 8).map(x => S(x, 240)).filter(Boolean);

const idOk = id => /^[A-Za-z0-9]{12}$/.test(String(id || ''));
const MAX_TEXTO = 24000, MAX_DATOS = 90_000, MAX_ADJ = 5, MAX_B64 = 5_500_000;

// body: { accion, slug, code, ... }. Devuelve [status, objeto].
export async function manejarPdfs(body, deps) {
  const { store, creditos, verificar, env, disparar, ahora = new Date() } = deps;
  const datosAg = await verificar(body && body.slug, body && body.code);
  if (!datosAg) return [401, { error: 'sesion' }];
  const { accion, slug } = body, agencia = (datosAg.empresa && datosAg.empresa.nombre) || '';
  const mio = async id => { if (!idOk(id)) return null; const p = await store.get(`pdf/${slug}/${id}`, { type: 'json' }); return p || null; };

  if (accion === 'lista') {
    // PDFs que Kickstart deja precargados: se guardan una sola vez; si la agencia los edita o los borra, no vuelven
    for (const p of PDFS_INICIALES[slug] || []) {
      if (await store.get(`inicial/${slug}/${p.id}`, { type: 'json' })) continue;
      const t = ahora.toISOString();
      await store.setJSON(`pdf/${slug}/${p.id}`, { id: p.id, slug, agencia, creado: t, actualizado: t, datos: limpiarPdf(p.datos) });
      await store.setJSON(`inicial/${slug}/${p.id}`, { fecha: t });
    }
    const l = await store.list({ prefix: `pdf/${slug}/` });
    const out = (await Promise.all((l.blobs || []).map(b => store.get(b.key, { type: 'json' })))).filter(Boolean)
      .map(p => ({ id: p.id, titulo: p.datos.titulo, etiqueta: p.datos.etiqueta, fechas: p.datos.fechas, precio: p.datos.precio, portada: p.datos.portada, actualizado: p.actualizado }));
    out.sort((a, b) => b.actualizado.localeCompare(a.actualizado));
    return [200, { pdfs: out.slice(0, 200) }];
  }
  if (accion === 'leer') {
    const p = await mio(body.id); if (!p) return [404, { error: 'no_encontrado' }];
    return [200, { id: p.id, datos: p.datos, actualizado: p.actualizado }];
  }
  if (accion === 'guardar') {
    if (JSON.stringify(body.datos || {}).length > MAX_DATOS) return [413, { error: 'grande' }];
    const datos = limpiarPdf(body.datos), t = ahora.toISOString();
    if (!datos.titulo) return [400, { error: 'falta_titulo' }];
    let previo = null, id = body.id;
    if (id) {
      previo = await mio(id); if (!previo) return [404, { error: 'no_encontrado' }];
      // Otra persona del equipo lo guardó después de que se abrió acá: no se pisa sin avisar
      if (body.version && previo.actualizado !== body.version && !body.pisar) return [409, { error: 'cambiado' }];
    } else id = nuevoId();
    await store.setJSON(`pdf/${slug}/${id}`, { id, slug, agencia, creado: previo ? previo.creado : t, actualizado: t, datos });
    return [200, { id, actualizado: t }];
  }
  if (accion === 'borrar') {
    const p = await mio(body.id); if (!p) return [404, { error: 'no_encontrado' }];
    await store.delete(`pdf/${slug}/${p.id}`);
    return [200, { ok: true }];
  }

  if (accion === 'ia') {
    const archivos = [];
    for (const a of L(body.archivos, MAX_ADJ)) { const x = limpiarArchivo(a); if (x.error) return [400, { error: x.error }]; if (x.archivo) archivos.push(x.archivo); }
    if (archivos.reduce((s, a) => s + a.datos.length, 0) > MAX_B64) return [400, { error: 'archivo_grande' }];
    const texto = T(body.texto, MAX_TEXTO);
    if (!texto && !archivos.length) return [400, { error: 'vacio' }];
    if (!env.listo) return [503, { error: 'sin_configurar' }];
    const mes = mesActual(ahora), c = await leerCreditos(creditos, slug, mes);
    if ((c.usados || 0) >= limiteDe(datosAg, c, env)) return [402, { error: 'sin_creditos', creditos: resumenCreditos(datosAg, c, env, mes) }];
    const id = nuevoId();
    await store.setJSON(`trabajo/${id}`, { id, slug, agencia, creado: ahora.toISOString(), estado: 'pendiente', texto, archivos });
    try { await disparar(id); } catch (e) { console.error('PDF con IA, disparar:', e.message); await store.delete(`trabajo/${id}`); return [502, { error: 'ia' }]; }
    return [200, { trabajo: id }];
  }
  if (accion === 'ia-estado') {
    const t = idOk(body.trabajo) ? await store.get(`trabajo/${body.trabajo}`, { type: 'json' }) : null;
    if (!t || t.slug !== slug) return [404, { error: 'no_encontrado' }];
    if (t.estado === 'pendiente' || t.estado === 'en_curso') return [200, { estado: 'pendiente' }];
    if (t.estado !== 'listo') return [502, { error: 'ia' }];
    const mes = mesActual(ahora), c = await leerCreditos(creditos, slug, mes);
    return [200, { estado: 'listo', resultado: t.resultado, dudas: t.dudas, sinItinerario: !!t.sinItinerario, creditos: resumenCreditos(datosAg, c, env, mes) }];
  }
  return [400, { error: 'accion' }];
}

// La hace la función de fondo: lee el pedido guardado, consulta a la IA (datos e itinerario a la vez) y deja el resultado.
export async function trabajarPdf(id, deps) {
  const { store, creditos, ia, env, ahora = new Date() } = deps;
  if (!idOk(id)) return;
  const k = `trabajo/${id}`, t = await store.get(k, { type: 'json' });
  if (!t || t.estado !== 'pendiente') return;   // ya tomado: evita cobrar dos veces si Netlify reintenta
  await store.setJSON(k, { ...t, estado: 'en_curso' });
  const n = t.archivos.length;
  const bloques = [...t.archivos.map(bloqueArchivo), { type: 'text', text: 'Ordená esta información para el PDF.' +
    (n ? ` ${n === 1 ? 'Hay un archivo adjunto' : `Hay ${n} archivos adjuntos: combinalos en un solo paquete, sin repetir datos`}.` : '') +
    (t.texto ? `\n\nInformación que cargó la agencia:\n${t.texto}` : '') }];
  const pedir = async (system, maxTokens) => { const r = await ia(bloques, { system, maxTokens }); return { o: leerJSON(r.texto), uso: r.uso || {} }; };
  const base = { id: t.id, slug: t.slug, agencia: t.agencia, creado: t.creado };   // sin el material original
  try {
    const [gen, iti] = await Promise.allSettled([pedir(INSTRUCCIONES_PDF, 6000), pedir(INSTRUCCIONES_PDF_ITINERARIO, 9000)]);
    if (gen.status === 'rejected') throw gen.reason;
    if (iti.status === 'rejected') console.error('PDF con IA, itinerario:', iti.reason && iti.reason.message);
    const oi = iti.status === 'fulfilled' ? iti.value.o : {};
    const resultado = limpiarPdf({ ...gen.value.o, itinerario: oi.itinerario, portada: null, hojas: [] });
    if (!resultado.titulo && !resultado.incluye.length) throw new Error('respuesta_invalida');
    const mes = mesActual(ahora), c = await leerCreditos(creditos, t.slug, mes);
    c.usados = (c.usados || 0) + 1;
    await creditos.setJSON(`creditos/${t.slug}/${mes}`, c);
    const uso = {};
    for (const r of [gen, iti]) if (r.status === 'fulfilled') for (const x of ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens']) uso[x] = (uso[x] || 0) + (r.value.uso[x] || 0);
    await creditos.setJSON(`pdfs/${mes}/${ahora.getTime()}-${t.slug}`, { fecha: ahora.toISOString(), slug: t.slug, agencia: t.agencia, titulo: resultado.titulo, modelo: env.ANTHROPIC_MODEL || '', uso });
    await store.setJSON(k, { ...base, estado: 'listo', resultado, dudas: [...dudasDe(gen.value.o), ...dudasDe(oi)], sinItinerario: iti.status === 'rejected' });
  } catch (e) {
    console.error('PDF con IA:', e && e.message, (e && e.status) || '', (e && e.detalle) || '');
    await store.setJSON(k, { ...base, estado: 'error' });
  }
}
