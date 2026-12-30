/* Pantalla del Carrusel (portal/carrusel.html): datos, fotos, textos, vista previa y descarga.
   Por ahora es de uso interno: solo abre en navegadores que tienen la clave de Kickstart (la misma de "Mandar al planificador"). */
(async function () {
  const s = Portal.requerirSesion(); if (!s) return;
  Portal.sidebar('carrusel');
  Portal.abrir(s.slug, s.code).then(d => Portal.sidebar('carrusel', d)).catch(e => { if (e.message === 'codigo') Portal.salir(); });
  const $ = q => document.querySelector(q), esc = Portal.esc, M = CarruselMotor, VF = window.VideoFondo;
  const base = 'flyers/' + encodeURIComponent(s.slug) + '/';
  const estado = t => { $('.js-estado').innerHTML = t; };

  // 1. Acceso y tema de la agencia
  const SIN = 'Esta herramienta es de uso interno de Kickstart. Entrá primero al <a href="admin-ia.html">panel de Kickstart</a> con la clave en este navegador y volvé.';
  if (!Portal.claveKickstart()) { estado(SIN); return; }
  try { await Portal.apiKickstart({ accion: 'plan_lista', slug: s.slug }); } catch (e) { if (e.message === 'clave') { estado(SIN); return; } }
  const cargarImg = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
  try { await new Promise((ok, mal) => { const c = document.createElement('script'); c.src = base + 'carrusel.js'; c.onload = ok; c.onerror = mal; document.head.appendChild(c); }); }
  catch (e) { estado('Esta agencia todavía no tiene la estética del carrusel cargada.'); return; }
  const T = window.TemaCarrusel, img = {};
  try {
    await Promise.all(T.fuentes.map(async f => { const ff = new FontFace(f.family, `url(${base + f.file})`, { weight: String(f.weight) }); await ff.load(); document.fonts.add(ff); }));
    await Promise.all(Object.entries(T.imagenes).map(async ([k, f]) => { img[k] = await cargarImg(base + f); }));
  } catch (e) { estado('No pudimos cargar los archivos de la agencia. Probá recargar la página.'); return; }

  // 2. Estado: e (textos, orden, encuadres, qué foto va en cada lugar) y fotos (bandeja)
  const autos = d => {   // textos que salen solos del destino; si alguien los edita, no se tocan más
    const corto = String(d || '').split(',')[0].trim(), pal = corto.toLocaleUpperCase('es').replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(p => p.length > 2 && !/^(LAS|LOS|DEL|THE|SAN)$/.test(p));
    return { 'viaje.titulo': corto ? `Tu viaje *a ${corto}*` : 'Tu viaje, *armado de punta a punta*', 'lugar.titulo': corto ? `${corto}, *visto de cerca*` : 'Así es *el lugar*', 'cierre.palabra': (pal[0] || 'VIAJE').slice(0, 12), 'hook.destino': d || '' };
  };
  function vacio() {
    const a = autos('');
    return { destino: '', paquete: '', orden: [...M.ORDEN], fuera: [], encuadres: {}, lugar: {}, sel: 'hook', verificar: [], revisado: true, auto: a, textos: {
      hook: { destino: '', titulo: 'El viaje que *siempre dejás para después*' }, numero: { grande: '3', titulo: 'lugares que *no te podés perder*', items: [{}, {}, {}] },
      momento: { titulo: 'Quedate un rato *mirando esto*' }, lugar: { titulo: a['lugar.titulo'] },
      dia: { titulo: 'Un día *perfecto*', items: [{ i: 'sol', h: 'A la mañana' }, { i: 'barco', h: 'A la tarde' }, { i: 'ocaso', h: 'Al atardecer' }, { i: 'luna', h: 'A la noche' }] },
      dato: { titulo: '¿Cuántos días *conviene ir?*', items: [{ u: 'días', t: 'Lo esencial' }, { u: 'días', t: 'Con tiempo' }], pie: 'Guardalo para cuando lo planees' },
      viaje: { titulo: a['viaje.titulo'], incluye: '', pies: [{}, {}, {}] },
      cierre: { firma: T.firma || '', titulo: '¿Ya te imaginás ahí?', antes: 'Comentá', palabra: a['cierre.palabra'], sub: 'y te mandamos fechas y valores por privado' } } };
  }
  let e = vacio(), fotos = [], slotSel = null, ocupado = false;
  const slotsDe = id => M.SLIDES[id].slots.map(q => ({ ...q, clave: id + '.' + q.id, slide: id }));
  const slotPor = clave => slotsDe(clave.split('.')[0]).find(q => q.clave === clave);
  const fotoPor = id => fotos.find(f => f.id === id);
  const enLugar = clave => { const f = fotoPor(e.lugar[clave]); return f ? f.el : null; };
  const recursos = { tema: T, img, foto: enLugar };

  // 3. Borrador en este navegador (IndexedDB), uno por agencia
  const bd = () => new Promise((ok, mal) => { const r = indexedDB.open('kickstart-carrusel', 1); r.onupgradeneeded = () => r.result.createObjectStore('borradores'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
  const tienda = async (modo, fn) => { const db = await bd(); try { return await new Promise((ok, mal) => { const tx = db.transaction('borradores', modo), q = fn(tx.objectStore('borradores')); tx.oncomplete = () => ok(q && q.result); tx.onerror = tx.onabort = () => mal(tx.error); }); } finally { db.close(); } };
  let tG = 0, avisoG = false;
  const guardar = () => { clearTimeout(tG); tG = setTimeout(() => {
    tienda('readwrite', o => o.put({ e: JSON.parse(JSON.stringify(e)), fotos: fotos.map(f => ({ id: f.id, nombre: f.nombre, blob: f.blob, video: f.video })), ts: Date.now() }, s.slug))
      .catch(() => { if (!avisoG) { avisoG = true; msg('No se pudo guardar el borrador en este navegador (poco espacio). Descargá el carrusel antes de cerrar.', true); } });
  }, 700); };

  // 4. Fotos y videos
  const msg = (t, err) => { $('.js-msg').textContent = t; $('.js-msg').classList.toggle('err', !!err); };
  const msgF = (t, err) => { $('.js-msg-fotos').textContent = t; $('.js-msg-fotos').classList.toggle('err', !!err); };
  const aBlob = (c, tipo, q) => new Promise(ok => c.toBlob(ok, tipo, q));
  function mini(el) { const c = document.createElement('canvas'), k = 144 / Math.min(el.width, el.height); c.width = c.height = 144; const w = el.width * k, h = el.height * k; c.getContext('2d').drawImage(el, (144 - w) / 2, (144 - h) / 2, w, h); return c.toDataURL('image/jpeg', .8); }
  async function abrirFoto(blob, nombre, video) {
    if (video) { const el = await VF.abrir(blob); return { el, blob, nombre, video: true, mini: mini(el) }; }
    const url = URL.createObjectURL(blob); let el;
    try { el = await cargarImg(url); } finally { URL.revokeObjectURL(url); }
    const k = Math.min(1, 2600 / Math.max(el.width, el.height));   // las fotos de celular se achican: alcanza y sobra para 1440×1800
    const c = document.createElement('canvas'); c.width = Math.round(el.width * k); c.height = Math.round(el.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(el, 0, 0, c.width, c.height);
    if (k < 1) blob = await aBlob(c, 'image/jpeg', .93);
    return { el: c, blob, nombre, video: false, mini: mini(c), chica: Math.min(el.width, el.height) < 800 };
  }
  async function sumar(lista, clave) {
    const ar = [...lista].filter(f => /^(image|video)\//.test(f.type) || /\.(heic|heif|mov)$/i.test(f.name || '')); if (!ar.length) return;
    msgF(`Cargando ${ar.length === 1 ? 'el archivo' : ar.length + ' archivos'}…`); const mal = [], nuevas = [];
    for (const f of ar) {
      const video = f.type.startsWith('video/') || /\.mov$/i.test(f.name || '');
      if (video && !(VF && VF.puedeGrabar())) { mal.push(`${f.name} (este navegador no graba video: usá Chrome)`); continue; }
      try { const n = await abrirFoto(f, f.name || 'foto', video); n.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); fotos.push(n); nuevas.push(n); } catch (er) { mal.push(f.name); }
    }
    if (clave && nuevas[0]) poner(clave, nuevas.shift());
    nuevas.forEach(n => { const q = libreMejor(n); if (q) poner(q, n); });
    const chicas = nuevas.filter(n => n.chica).length;
    msgF([mal.length ? `No se pudo abrir: ${mal.join(', ')}. Si es una foto HEIC de iPhone, pasala a JPG.` : '', chicas ? `${chicas === 1 ? 'Hay 1 foto chica' : `Hay ${chicas} fotos chicas`}: a pantalla completa ${chicas === 1 ? 'se puede ver borrosa' : 'se pueden ver borrosas'}.` : ''].filter(Boolean).join(' '), !!mal.length);
    todo(); bucle(); return nuevas;
  }
  // Orden en que se van llenando los lugares: primero los que más pesan en el diseño
  const PRIORIDAD = ['hook.fondo', 'lugar.f1', 'hook.puente', 'lugar.f2', 'viaje.f1', 'numero.relleno', 'momento.fondo', 'cierre.fondo', 'dia.f1', 'lugar.f3', 'viaje.f2', 'dato.fondo', 'lugar.f4', 'viaje.f3', 'lugar.f5'];
  const PARA_VIDEO = ['momento.fondo', 'hook.fondo', 'cierre.fondo', 'dato.fondo'];
  const libreMejor = f => (f.video ? PARA_VIDEO : PRIORIDAD).find(k => e.orden.includes(k.split('.')[0]) && !fotoPor(e.lugar[k]));
  function poner(clave, f) { if (f.video && !slotPor(clave).video) { msgF('Los videos van solo a pantalla completa (fondo de un slide), no en collages ni en fotos sueltas.', true); return false; } e.lugar[clave] = f.id; delete e.encuadres[clave]; return true; }

  // 5. Dibujo
  const grande = $('.js-stage canvas'), gctx = grande.getContext('2d'); let zonas = [], tarjetas = [];
  const dib = (ctx, i) => M.dibujar(ctx, i, e, recursos);
  const pos = () => e.orden.indexOf(e.sel);
  function pintar() { e.orden.forEach((_, i) => { if (tarjetas[i]) dib(tarjetas[i], i); }); zonas = dib(gctx, pos()); }
  let raf = 0; const redibujar = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pintar); };
  const videoDe = id => slotsDe(id).map(q => enLugar(q.clave)).find(x => x && VF.esVideo(x)) || null;
  let on = false; function bucle() { if (on) return; const paso = () => { const v = e.orden.map((id, i) => [id, i]).filter(([id]) => videoDe(id)); if (!v.length) { on = false; return; } if (!ocupado) { v.forEach(([, i]) => tarjetas[i] && dib(tarjetas[i], i)); if (videoDe(e.sel)) zonas = dib(gctx, pos()); } requestAnimationFrame(paso); }; on = true; requestAnimationFrame(paso); }

  // Qué le falta a cada slide
  function falta(id) {
    const t = e.textos[id], n = slotsDe(id).filter(q => fotoPor(e.lugar[q.clave])).length, lleno = (a, k) => (t[a] || []).filter(o => String(o[k] || '').trim()).length;
    if (id === 'numero' && lleno('items', 'n') < 3) return 'completá los 3 lugares';
    if (id === 'dia' && lleno('items', 't') < 4) return 'completá los momentos del día';
    if (id === 'dato' && lleno('items', 'n') < 2) return 'completá las dos opciones';
    if (id === 'viaje' && !String(t.incluye || '').trim()) return 'falta qué incluye';
    if (id === 'cierre' && !String(t.palabra || '').trim()) return 'falta la palabra';
    if (['hook', 'momento', 'lugar'].includes(id) && !n) return 'falta la foto';
    if (['hook', 'momento'].includes(id) && !fotoPor(e.lugar[id + '.fondo'])) return 'falta la foto de fondo';
    return '';
  }
  const PRECIO = /(?:u\$?s|usd|ars|\$|€)\s*\d|\d[\d.,]*\s*(?:usd|dólares|pesos|cuotas)/i;

  function tira() {
    const el = $('.js-tira'), sx = el.scrollLeft;
    el.innerHTML = e.orden.map((id, i) => { const f = falta(id); return `<button type="button" class="sl" data-id="${id}" aria-pressed="${id === e.sel}" title="${f ? esc('Atención: ' + f) : ''}"><canvas width="432" height="540"></canvas><span class="nm">${i + 1}. ${M.SLIDES[id].nombre}${f ? '<span class="falta"></span>' : ''}</span></button>`; }).join('');
    tarjetas = [...el.querySelectorAll('canvas')].map(c => c.getContext('2d')); el.scrollLeft = sx;
    $('.js-fuera').innerHTML = e.fuera.length ? 'Slides que sacaste: ' + e.fuera.map(id => `<button type="button" class="mini" data-volver="${id}">+ ${M.SLIDES[id].nombre}</button>`).join('') : '';
    $('.js-izq').disabled = pos() === 0; $('.js-der').disabled = pos() === e.orden.length - 1; $('.js-quitar').disabled = e.orden.length <= 2;
  }
  function marcar() { document.querySelectorAll('.js-tira .sl').forEach(b => { const f = falta(b.dataset.id), n = b.querySelector('.falta'); b.title = f ? 'Atención: ' + f : ''; if (!!f !== !!n) { if (n) n.remove(); else b.querySelector('.nm').insertAdjacentHTML('beforeend', '<span class="falta"></span>'); } }); }
  function bandeja() {
    const uso = {}; Object.entries(e.lugar).forEach(([k, id]) => { const i = e.orden.indexOf(k.split('.')[0]); if (i >= 0) (uso[id] = uso[id] || new Set()).add(i + 1); });
    $('.js-bandeja').innerHTML = fotos.map(f => `<span class="ftx"><button type="button" class="ft${uso[f.id] ? '' : ' libre'}" draggable="true" data-foto="${f.id}" title="${esc(f.nombre)}"><img src="${f.mini}" alt="${esc(f.nombre)}"><i>${f.video ? '▶ ' : ''}${uso[f.id] ? 'Slide ' + [...uso[f.id]].sort((a, b) => a - b).join(', ') : 'Sin usar'}</i></button><button type="button" class="x" data-borrar="${f.id}" aria-label="Sacar ${esc(f.nombre)}">×</button></span>`).join('');
    $('.js-repartir-box').hidden = !fotos.length;
  }
  function editor() {
    const id = e.sel, S = M.SLIDES[id], t = e.textos[id], f = falta(id);
    const campo = c => {
      const n = `t-${id}-${c.id}`; if (c.soloScript && !T.script) return '';
      if (c.tipo === 'lista') return `<div><label>${c.label}</label>${Array.from({ length: c.n }, (_, j) => `<div class="item p${c.partes.length}">` + c.partes.map(p => { const v = ((t[c.id] || [])[j] || {})[p.id] || '';
        return p.tipo === 'icono' ? `<select data-c="${c.id}" data-j="${j}" data-p="${p.id}" aria-label="Ícono ${j + 1}">${M.ICONOS.map(q => `<option value="${q}"${q === v ? ' selected' : ''}>${M.NOMBRE_ICONO[q]}</option>`).join('')}</select>` : `<input data-c="${c.id}" data-j="${j}" data-p="${p.id}" maxlength="${p.max}" placeholder="${esc(p.ph)}" aria-label="${esc(c.label)} ${j + 1}: ${esc(p.ph)}" value="${esc(v)}">`; }).join('') + '</div>').join('')}</div>`;
      return `<div><label for="${n}">${c.label}</label>${c.tipo === 'area' ? `<textarea id="${n}" data-c="${c.id}" rows="${c.filas || 2}" maxlength="${c.max}">${esc(t[c.id] || '')}</textarea>` : `<input id="${n}" data-c="${c.id}" maxlength="${c.max}" value="${esc(t[c.id] || '')}">`}${c.hint ? `<div class="hint" style="margin-top:6px;">${c.hint}</div>` : ''}</div>`;
    };
    const slots = slotsDe(id).map(q => { const p = fotoPor(e.lugar[q.clave]); return `<button type="button" class="slot" data-slot="${q.clave}" aria-pressed="${slotSel === q.clave}"><span class="im" ${p ? `style="background-image:url(${p.mini})"` : ''}>${p ? '' : '+'}</span>${q.label}</button>`; }).join('');
    const p = slotSel && fotoPor(e.lugar[slotSel]), v = videoDe(id);
    $('.js-editor').innerHTML = `<div><div class="paso">Slide ${pos() + 1} de ${e.orden.length}</div><h2 class="paso-t">${S.nombre}</h2></div><div class="hint">${S.ayuda}${f ? ` <b style="color:#FF9B53">Atención: ${f}.</b>` : ''}</div>
      ${S.campos.map(campo).join('')}
      <div><label>Fotos de este slide</label><div class="slots">${slots}</div></div>
      ${slotSel ? `<div class="elegir"><b style="font-size:13px;">${slotPor(slotSel).label}: elegí de la bandeja</b><div class="bandeja">${fotos.filter(q => slotPor(slotSel).video || !q.video).map(q => `<button type="button" class="ft" data-elegir="${q.id}"><img src="${q.mini}" alt="${esc(q.nombre)}">${q.video ? '<i>▶</i>' : ''}</button>`).join('')}</div>
        <div class="btns"><button type="button" class="mini" data-subir>Subir otra</button>${p ? '<button type="button" class="mini" data-vaciar>Dejar sin foto</button><button type="button" class="mini" data-centrar>Centrar</button>' : ''}</div>
        ${p ? `<div><label for="c-zoom">Acercar</label><input type="range" id="c-zoom" min="1" max="3" step="0.01" value="${(e.encuadres[slotSel] || { zoom: 1 }).zoom}"></div>` : ''}</div>` : ''}
      ${v ? `<label class="check"><input type="checkbox" id="c-sonido" ${t.sonido === false ? '' : 'checked'}> Mantener el sonido del video</label><div class="hint">Este slide se baja como video. La descarga tarda lo que dura el video (${Math.round(Math.min(v.duration || 0, VF.MAX_SEG))} segundos): no cambies de pestaña mientras graba.</div>` : ''}`;
  }
  function verificar() {
    const el = $('.js-verificar'); el.hidden = e.revisado && !e.verificar.length; if (el.hidden) return;
    el.innerHTML = `<b>Los textos los escribió la IA: revisalos antes de publicar.</b>${e.verificar.length ? `<ul>${e.verificar.map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : '<br>'}<label class="check"><input type="checkbox" class="js-revisado" ${e.revisado ? 'checked' : ''}> Ya revisé los datos del destino y del paquete</label>`;
  }
  function todo() { tira(); bandeja(); editor(); verificar(); pintar(); guardar(); }

  // 6. Eventos
  const setDestino = d => { const v = e.auto, n = autos(d); Object.keys(n).forEach(k => { const [a, b] = k.split('.'); if ((e.textos[a][b] || '') === (v[k] || '')) e.textos[a][b] = n[k]; }); e.auto = n; e.destino = d; };
  $('.js-paquete').addEventListener('input', ev => { if (ev.target.id === 'c-destino') { setDestino(ev.target.value); editor(); redibujar(); } if (ev.target.id === 'c-paquete') e.paquete = ev.target.value; guardar(); });
  document.querySelectorAll('form').forEach(f => f.addEventListener('submit', ev => ev.preventDefault()));
  $('.js-editor').addEventListener('input', ev => {
    const d = ev.target.dataset, t = e.textos[e.sel];
    if (ev.target.id === 'c-zoom') { const v = e.encuadres[slotSel] = e.encuadres[slotSel] || { zoom: 1, ox: 0, oy: 0 }; v.zoom = +ev.target.value; }
    else if (ev.target.id === 'c-sonido') t.sonido = ev.target.checked;
    else if (d.j != null) { t[d.c] = t[d.c] || []; t[d.c][d.j] = { ...(t[d.c][d.j] || {}), [d.p]: ev.target.value }; }
    else if (d.c) t[d.c] = ev.target.value;
    marcar(); redibujar(); guardar();
  });
  $('.js-editor').addEventListener('click', ev => {
    const q = ev.target.closest('[data-slot],[data-elegir],[data-subir],[data-vaciar],[data-centrar]'); if (!q) return; const d = q.dataset;
    if (d.slot) slotSel = slotSel === d.slot ? null : d.slot;
    else if (d.elegir) poner(slotSel, fotoPor(d.elegir));
    else if ('subir' in d) { destinoCarga = slotSel; $('.js-file').click(); return; }
    else if ('vaciar' in d) { delete e.lugar[slotSel]; delete e.encuadres[slotSel]; }
    else delete e.encuadres[slotSel];
    todo(); bucle();
  });
  const ir = id => { if (id === e.sel) return; e.sel = id; slotSel = null; document.querySelectorAll('.js-tira .sl').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); $('.js-izq').disabled = pos() === 0; $('.js-der').disabled = pos() === e.orden.length - 1; editor(); redibujar(); guardar(); };
  $('.js-tira').addEventListener('click', ev => { const b = ev.target.closest('.sl'); if (b) ir(b.dataset.id); });
  const mover = d => { const i = pos(), j = i + d; if (j < 0 || j >= e.orden.length) return; [e.orden[i], e.orden[j]] = [e.orden[j], e.orden[i]]; todo(); };
  $('.js-izq').onclick = () => mover(-1); $('.js-der').onclick = () => mover(1);
  $('.js-quitar').onclick = () => { const i = pos(); if (e.orden.length <= 2) return; e.fuera.push(e.sel); e.orden.splice(i, 1); e.sel = e.orden[Math.min(i, e.orden.length - 1)]; slotSel = null; todo(); };
  $('.js-fuera').addEventListener('click', ev => { const id = ev.target.dataset.volver; if (!id) return; e.fuera = e.fuera.filter(x => x !== id); const antes = M.ORDEN.slice(0, M.ORDEN.indexOf(id)).reverse().find(x => e.orden.includes(x)); e.orden.splice(antes ? e.orden.indexOf(antes) + 1 : 0, 0, id); e.sel = id; todo(); });
  $('.js-verificar').addEventListener('change', ev => { if (ev.target.matches('.js-revisado')) { e.revisado = ev.target.checked; msg(''); guardar(); } });

  let destinoCarga = null;
  $('.js-drop').onclick = () => { destinoCarga = null; $('.js-file').click(); };
  $('.js-drop').onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); $('.js-drop').click(); } };
  $('.js-file').onchange = ev => { const f = [...ev.target.files]; ev.target.value = ''; sumar(f, destinoCarga); };
  $('.js-bandeja').addEventListener('click', ev => {
    const b = ev.target.closest('[data-borrar]'), f = ev.target.closest('[data-foto]');
    if (b) { const x = fotoPor(b.dataset.borrar); if (x && x.video) x.el.pause(); fotos = fotos.filter(q => q !== x); Object.keys(e.lugar).forEach(k => { if (e.lugar[k] === b.dataset.borrar) { delete e.lugar[k]; delete e.encuadres[k]; } }); todo(); return; }
    if (f) { if (slotSel) { if (poner(slotSel, fotoPor(f.dataset.foto))) { todo(); bucle(); } } else { const k = Object.keys(e.lugar).find(q => e.lugar[q] === f.dataset.foto && e.orden.includes(q.split('.')[0])); if (k) { ir(k.split('.')[0]); slotSel = k; editor(); } else msgF('Para usarla, arrastrala hasta el slide o elegí primero un lugar en "Fotos de este slide".'); } }
  });
  $('.js-repartir').onclick = () => { e.lugar = {}; e.encuadres = {}; slotSel = null; fotos.forEach(f => { const q = libreMejor(f); if (q) poner(q, f); }); todo(); bucle(); };

  // Arrastrar y soltar: archivos o fotos de la bandeja, sobre un lugar, sobre el slide grande o sobre la zona de carga
  document.addEventListener('dragstart', ev => { const f = ev.target.closest && ev.target.closest('[data-foto]'); if (f) ev.dataTransfer.setData('text/foto', f.dataset.foto); });
  document.addEventListener('dragover', ev => { ev.preventDefault(); document.querySelectorAll('.sobre').forEach(x => x.classList.remove('sobre')); const x = ev.target.closest && ev.target.closest('.slot,.drop'); if (x) x.classList.add('sobre'); });
  const zonaEn = ev => { const r = grande.getBoundingClientRect(), k = M.W / r.width, x = (ev.clientX - r.left) * k, y = (ev.clientY - r.top) * k; return [...zonas].reverse().find(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h); };
  document.addEventListener('drop', async ev => {
    ev.preventDefault(); document.querySelectorAll('.sobre').forEach(x => x.classList.remove('sobre'));
    const f = fotoPor(ev.dataTransfer.getData('text/foto')), files = [...ev.dataTransfer.files], sl = ev.target.closest('.slot'), tj = ev.target.closest('.sl'); let clave = sl && sl.dataset.slot;
    const video = f ? f.video : files[0] && files[0].type.startsWith('video/');
    const vacioDe = id => (slotsDe(id).find(q => !fotoPor(e.lugar[q.clave]) && (!video || q.video)) || slotsDe(id).find(q => !video || q.video) || {}).clave;
    if (!clave && ev.target.closest('.js-stage')) { const z = zonaEn(ev), libre = slotsDe(e.sel).find(q => !fotoPor(e.lugar[q.clave]) && (!video || q.video)); clave = z && z.clave.startsWith(e.sel + '.') && !(M.SLIDES[e.sel].slots.length > 2 && libre) ? z.clave : libre ? libre.clave : z && z.clave; }
    if (!clave && tj) { clave = vacioDe(tj.dataset.id); e.sel = tj.dataset.id; }
    if (f) { if (clave && poner(clave, f)) { todo(); bucle(); } } else if (files.length) sumar(files, clave);
  });
  document.addEventListener('paste', ev => { if (ev.target.closest && ev.target.closest('input, textarea')) return; const f = [...(ev.clipboardData ? ev.clipboardData.files : [])].filter(x => /^(image|video)\//.test(x.type)); if (f.length) { ev.preventDefault(); sumar(f, slotSel); } });

  // Encuadre: arrastrar y ruedita en el slide grande
  const st = $('.js-stage'); let ar = null;
  const enc = z => e.encuadres[z.clave] = e.encuadres[z.clave] || { zoom: 1, ox: 0, oy: 0 }, lim = n => Math.max(-1, Math.min(1, n));
  st.addEventListener('pointerdown', ev => { const z = zonaEn(ev); if (!z) return; ar = { z, x: ev.clientX, y: ev.clientY, m: false }; st.setPointerCapture(ev.pointerId); st.classList.add('arrastrando'); });
  st.addEventListener('pointermove', ev => { if (!ar) return; const k = M.W / st.clientWidth, v = enc(ar.z), a = zonas.find(q => q.clave === ar.z.clave) || ar.z; if (a.mx > .5) v.ox = lim(v.ox + (ev.clientX - ar.x) * k / a.mx); if (a.my > .5) v.oy = lim(v.oy + (ev.clientY - ar.y) * k / a.my); ar.x = ev.clientX; ar.y = ev.clientY; ar.m = true; redibujar(); });
  const fin = () => { if (!ar) return; const c = ar; ar = null; st.classList.remove('arrastrando'); if (c.z.clave.startsWith(e.sel + '.') && slotSel !== c.z.clave) { slotSel = c.z.clave; editor(); } guardar(); };
  st.addEventListener('pointerup', fin); st.addEventListener('pointercancel', fin);
  st.addEventListener('wheel', ev => { const z = zonaEn(ev); if (!z) return; ev.preventDefault(); const v = enc(z); v.zoom = Math.max(1, Math.min(3, v.zoom - ev.deltaY * .001)); const r = $('#c-zoom'); if (r && slotSel === z.clave) r.value = v.zoom; redibujar(); guardar(); }, { passive: false });

  // 7. Textos con IA
  let adj = null; const msgIA = (t, err) => { $('.js-msg-ia').textContent = t; $('.js-msg-ia').classList.toggle('err', !!err); };
  async function leerAdj(f) {
    if (f.type === 'application/pdf') { if (f.size > 4e6) throw new Error('grande'); return { tipo: f.type, datos: await b64(f), nombre: f.name }; }
    const im = await abrirFoto(f, f.name), k = Math.min(1, 1600 / Math.max(im.el.width, im.el.height)), c = document.createElement('canvas'); c.width = im.el.width * k; c.height = im.el.height * k; c.getContext('2d').drawImage(im.el, 0, 0, c.width, c.height);
    return { tipo: 'image/jpeg', datos: await b64(await aBlob(c, 'image/jpeg', .88)), nombre: f.name || 'flyer' };
  }
  const b64 = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = mal; r.readAsDataURL(b); });
  const ponerAdj = async f => { try { adj = await leerAdj(f); $('.js-adjuntar').textContent = 'Adjunto: ' + adj.nombre.slice(0, 24) + ' (cambiar)'; msgIA(''); } catch (er) { msgIA(er.message === 'grande' ? 'El PDF pesa más de 4 MB. Mandá una captura de la parte con los datos.' : 'No se pudo abrir ese archivo. Probá con JPG, PNG o PDF.', true); } };
  $('.js-adjuntar').onclick = () => $('.js-file-adj').click();
  $('.js-file-adj').onchange = ev => { const f = ev.target.files[0]; ev.target.value = ''; if (f) ponerAdj(f); };
  $('.js-ia').onclick = async () => {
    if (!e.destino.trim() && !adj) { msgIA('Escribí el destino o adjuntá el flyer.', true); $('#c-destino').focus(); return; }
    const btn = $('.js-ia'); btn.disabled = true; msgIA('Escribiendo los textos…');
    try {
      const r = await fetch('/api/ia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ accion: 'carrusel', slug: s.slug, code: s.code, destino: e.destino, paquete: e.paquete, archivo: adj ? { tipo: adj.tipo, datos: adj.datos } : null }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { Portal.salir(); return; }
      if (!r.ok) { msgIA({ sin_creditos: 'No quedan créditos este mes para esta agencia.', falta_destino: 'Escribí el destino o adjuntá el flyer.', sin_configurar: 'La IA no está configurada.' }[j.error] || 'La IA no pudo responder. No se usó el crédito: probá de nuevo.', true); return; }
      const x = j.resultado;
      if (!e.destino && x.destino) { setDestino(x.destino); $('#c-destino').value = x.destino; }
      Object.entries(x.textos).forEach(([id, t]) => Object.entries(t).forEach(([k, v]) => { if (v && (!Array.isArray(v) || v.length)) e.textos[id][k] = Array.isArray(v) ? e.textos[id][k].map((o, i) => ({ ...o, ...(v[i] || {}) })) : v; }));
      e.verificar = x.verificar; e.revisado = false; todo(); msgIA(`Listo. Leelos slide por slide${j.creditos ? ` · quedan ${j.creditos.restantes} créditos` : ''}.`);
    } catch (er) { msgIA('No hay conexión con la IA. Probá de nuevo.', true); } finally { btn.disabled = false; }
  };

  // 8. Descarga: fotos en 1440×1800, slides con video en 1080×1350. Todo junto en un ZIP numerado.
  const nombre = () => (e.destino || 'carrusel').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'carrusel';
  async function archivo(i, aviso) {
    const id = e.orden[i], v = videoDe(id), n = String(i + 1).padStart(2, '0');
    if (v) { const r = await VF.grabar({ W: M.W, H: M.H, video: v, dibujar: x => dib(x, i), sonido: e.textos[id].sonido !== false, onProgreso: p => aviso(`Grabando el video del slide ${i + 1}: ${Math.round(p * 100)} %. No cambies de pestaña.`) }); return { nombre: `${nombre()}-${n}.${r.ext}`, blob: r.blob }; }
    aviso(`Preparando el slide ${i + 1} de ${e.orden.length}…`); const c = document.createElement('canvas'); c.width = 1440; c.height = 1800; dib(c.getContext('2d'), i); return { nombre: `${nombre()}-${n}.png`, blob: await aBlob(c, 'image/png') };
  }
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  async function zip(ar) {   // ZIP sin comprimir: los PNG y los videos ya vienen comprimidos
    const partes = [], centro = []; let off = 0; const d = new Date(), hora = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, fecha = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    for (const f of ar) {
      const b = new Uint8Array(await f.blob.arrayBuffer()), nm = new TextEncoder().encode(f.nombre); let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
      const cab = (dir) => { const v = new DataView(new ArrayBuffer(dir ? 46 : 30)); let p = 0; const u4 = x => { v.setUint32(p, x, true); p += 4; }, u2 = x => { v.setUint16(p, x, true); p += 2; }; u4(dir ? 0x02014b50 : 0x04034b50); if (dir) u2(20); u2(20); u2(0x800); u2(0); u2(hora); u2(fecha); u4(c); u4(b.length); u4(b.length); u2(nm.length); u2(0); if (dir) { u2(0); u2(0); u2(0); u4(0); u4(off); } return v.buffer; };
      centro.push(cab(true), nm); partes.push(cab(false), nm, b); off += 30 + nm.length + b.length;
    }
    const tam = centro.reduce((a, x) => a + x.byteLength, 0), v = new DataView(new ArrayBuffer(22)); v.setUint32(0, 0x06054b50, true); v.setUint16(8, ar.length, true); v.setUint16(10, ar.length, true); v.setUint32(12, tam, true); v.setUint32(16, off, true);
    return new Blob([...partes, ...centro, v.buffer], { type: 'application/zip' });
  }
  async function bajar(ids) {
    if (ocupado) return;
    if (!e.revisado) { msg('Antes de bajarlo, revisá los datos que escribió la IA y marcá la casilla de arriba.', true); $('.js-verificar').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const faltan = ids.map(i => [i, falta(e.orden[i])]).filter(q => q[1]), precio = ids.filter(i => PRECIO.test(JSON.stringify(e.textos[e.orden[i]])));
    const avisos = [...faltan.map(([i, f]) => `Slide ${i + 1}: ${f}.`), ...precio.map(i => `Slide ${i + 1}: parece tener un precio y el carrusel va sin precio.`)];
    if (faltan.length) { msg(avisos.join(' ') + ' Completalo o sacá ese slide.', true); return; }
    ocupado = true; const bs = document.querySelectorAll('.js-todo,.js-uno,.js-quitar,.js-izq,.js-der,.js-nuevo'); bs.forEach(b => b.disabled = true); $('.js-app').inert = true;
    try {
      const ar = []; for (const i of ids) { ar.push(await archivo(i, t => msg(t))); await new Promise(r => setTimeout(r)); }
      if (ar.length === 1) VF.bajar(ar[0].blob, ar[0].nombre); else VF.bajar(await zip(ar), `carrusel-${nombre()}.zip`);
      msg(`Listo: ${ar.length === 1 ? 'se bajó el slide' : `${ar.length} slides numerados en un ZIP`}.${ar.some(a => /webm$/.test(a.nombre)) ? ' Ojo: el video salió en WebM y puede que Instagram no lo acepte; usá Chrome o Edge actualizado.' : ''}${precio.length ? ' ' + avisos.join(' ') : ''}`, !!precio.length);
    } catch (er) { console.error(er); msg('No se pudo armar la descarga. Probá de nuevo o bajá los slides de a uno.', true); }
    finally { ocupado = false; $('.js-app').inert = false; bs.forEach(b => b.disabled = false); $('.js-izq').disabled = pos() === 0; $('.js-der').disabled = pos() === e.orden.length - 1; $('.js-quitar').disabled = e.orden.length <= 2; pintar(); }
  }
  $('.js-todo').onclick = () => bajar(e.orden.map((_, i) => i)); $('.js-uno').onclick = () => bajar([pos()]);
  let tN = 0; $('.js-nuevo').onclick = ev => { const b = ev.currentTarget; if (!tN) { b.textContent = '¿Borrar todo y empezar? Tocá de nuevo'; tN = setTimeout(() => { tN = 0; b.textContent = 'Empezar otro carrusel'; }, 4000); return; } clearTimeout(tN); tN = 0; b.textContent = 'Empezar otro carrusel'; fotos.forEach(f => f.video && f.el.pause()); fotos = []; e = vacio(); slotSel = null; adj = null; $('.js-adjuntar').textContent = 'Adjuntar flyer o PDF'; $('#c-destino').value = $('#c-paquete').value = ''; msg(''); msgF(''); msgIA(''); todo(); };

  // 9. Abrir el borrador guardado y lo que venga del Generador de flyers
  try {
    const b = await tienda('readonly', o => o.get(s.slug));
    if (b && b.e) { const v = vacio(); e = { ...v, ...b.e, textos: { ...v.textos, ...b.e.textos } }; for (const f of b.fotos || []) { try { fotos.push({ ...(await abrirFoto(f.blob, f.nombre, f.video)), id: f.id }); } catch (er) {} } }
  } catch (er) {}
  let viene = null;
  try { viene = await Portal.traspaso.tomar('carrusel'); } catch (er) {}
  if (viene && viene.slug === s.slug && Date.now() - viene.ts < 3 * 3600e3) {
    const c = viene.campos || {}, d = String(c.destino || '').replace(/\s+/g, ' ').trim(), otro = d && d !== e.destino;
    if (otro) { fotos.forEach(f => f.video && f.el.pause()); fotos = []; e = vacio(); }   // es otro paquete: arranca un carrusel nuevo
    if (d) setDestino(d);
    const inc = String(c.incluye || ''), its = inc.split(inc.includes('\n') ? /\n/ : /\s+-\s+/).map(x => x.trim()).filter(Boolean);
    if (its.length) { e.textos.viaje.incluye = its.slice(0, 4).join('\n').slice(0, 140); e.paquete = [c.fecha || c.fechaLarga, ...its].filter(Boolean).join('\n'); }
    if (otro || !fotos.length) { const arch = viene.video || viene.fondo; if (arch) { try { const n = await abrirFoto(arch, viene.video ? viene.video.name || 'video' : 'Foto del flyer', !!viene.video); n.id = 'flyer' + Date.now().toString(36); fotos.push(n); const q = libreMejor(n); if (q) poner(q, n); } catch (er) {} } }
    msgIA('Trajimos el destino, lo que incluye y la foto del flyer.');
  }
  e.fuera = e.fuera.filter(id => M.SLIDES[id]); if (!e.orden.includes(e.sel)) e.sel = e.orden[0];
  $('#c-destino').value = e.destino; $('#c-paquete').value = e.paquete;
  $('.js-estado').hidden = true; $('.js-app').hidden = false; todo(); bucle();
})();
