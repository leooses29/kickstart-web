/* Portal de agencias — acceso por usuario y contraseña.
   Los datos de cada agencia están en portal/data/<id>.json, encriptados con AES-GCM.
   El <id> sale de un hash del usuario, así que el nombre de la agencia no aparece en ningún archivo público.
   La clave se deriva de la contraseña de la agencia (PBKDF2-SHA256), así que sin la contraseña correcta
   el archivo no se puede leer. La contraseña nunca se guarda en el servidor.
   Los reportes subidos como archivo están en portal/data/r/<id>.json, encriptados con la misma contraseña. */
(function () {
  const ITER = 200000;
  const SESSION = 'kickstart.portal';
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // Igual que normalizar_usuario() en tools/publicar_portal.py: sin tildes, minúsculas, solo letras y números
  function normUsuario(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  async function idUsuario(usuario) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kickstart-portal|' + normUsuario(usuario)));
    return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }

  async function deriveKey(code, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim()), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  }

  async function fetchJSON(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('no-data');
    return r.json();
  }

  async function descifrar(url, code) {
    const box = await fetchJSON(url);
    const key = await deriveKey(code, b64(box.salt));
    try {
      return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(box.iv) }, key, b64(box.ct)));
    } catch (e) {
      throw new Error('codigo');
    }
  }

  async function abrir(slug, code) {
    const plain = await descifrar('data/' + encodeURIComponent(slug) + '.json', code);
    return JSON.parse(new TextDecoder().decode(plain));
  }

  // Reporte subido como archivo: devuelve {tipo, nombre, datos} con los bytes originales
  async function abrirArchivo(id, code) {
    const plain = await descifrar('data/r/' + encodeURIComponent(id) + '.json', code);
    const obj = JSON.parse(new TextDecoder().decode(plain));
    return { tipo: obj.tipo || 'text/html', nombre: obj.nombre || '', datos: b64(obj.datos) };
  }

  // Login: busca la agencia por su usuario y prueba la contraseña. Error 'usuario' si no existe, 'codigo' si no abre.
  async function ingresar(usuario, code) {
    const slug = await idUsuario(usuario);
    let data;
    try { data = await abrir(slug, code); }
    catch (e) { throw new Error(e.message === 'no-data' ? 'usuario' : e.message); }
    guardar({ slug, code: code.trim(), nombre: data.empresa.nombre, tipo: data.tipo || 'completo' });
    return data;
  }

  function guardar(s) { try { sessionStorage.setItem(SESSION, JSON.stringify(s)); } catch (e) {} }
  function leer() { try { return JSON.parse(sessionStorage.getItem(SESSION) || 'null'); } catch (e) { return null; } }
  function salir() { try { sessionStorage.removeItem(SESSION); } catch (e) {} location.href = 'login.html'; }

  // Para las páginas internas: si no hay sesión, vuelve al login
  function requerirSesion() {
    const s = leer();
    if (!s || !s.slug || !s.code) { location.replace('login.html'); return null; }
    return s;
  }
  // Las agencias de solo anuncios ven únicamente sus reportes
  const soloAnuncios = s => (s && s.tipo) === 'anuncios';

  // Barra lateral común a todas las páginas del portal. data = datos desencriptados (opcional).
  const ICON = {
    panel: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    plan: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    rep: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    drive: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    ads: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    reel: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    flyer: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    cot: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 11v7M9 15l3 3 3-3"/>',
    hist: '<rect x="2" y="4" width="6" height="16" rx="1.5"/><rect x="9" y="4" width="6" height="16" rx="1.5"/><rect x="16" y="4" width="6" height="16" rx="1.5"/>',
    carr: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M2 7v10M22 7v10"/>'
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const svg = k => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICON[k]}</svg>`;
  const link = (href, k, label, on, ext) => `<a href="${esc(href)}" class="navitem${on ? ' active' : ''}"${on ? ' aria-current="page"' : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${svg(k)}${label}${ext ? ' ↗' : ''}</a>`;
  const off = (k, label) => `<div class="navitem disabled" title="Próximamente">${svg(k)}<span>${label}<span class="mono" style="display:block; font-size:10px; letter-spacing:.06em;">PRÓXIMAMENTE</span></span></div>`;
  function urlSegura(u) { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } }

  function sidebar(active, data) {
    const el = document.querySelector('.portal-sidebar'); if (!el) return;
    const s = leer() || {};
    const drive = data && urlSegura(data.drive);
    const nav = soloAnuncios(s)
      ? `${link('reportes.html', 'rep', 'Reportes', active === 'reportes')}
      ${drive ? link(drive, 'drive', 'Drive', false, true) : ''}
      <div class="mono" style="font-size:11px; color:var(--muted); padding:16px 16px 6px; letter-spacing:.08em;">HERRAMIENTAS IA</div>
      ${link('guiones-ads.html', 'ads', 'Guiones para anuncios', active === 'ads')}
      ${navFlyer(active, '')}
      ${navPdf(active)}
      ${navHistorias(active)}
      ${navCarrusel(active)}
      ${navCotizador(active)}`
      : `${link('dashboard.html', 'panel', 'Panel', active === 'panel')}
      ${link('planificacion.html', 'plan', 'Planificación', active === 'plan')}
      ${link('reportes.html', 'rep', 'Reportes', active === 'reportes')}
      ${drive ? link(drive, 'drive', 'Drive', false, true) : off('drive', 'Drive')}
      <div class="mono" style="font-size:11px; color:var(--muted); padding:16px 16px 6px; letter-spacing:.08em;">HERRAMIENTAS IA</div>
      ${link('guiones-ads.html', 'ads', 'Guiones para anuncios', active === 'ads')}
      ${off('reel', 'Guiones para reels')}
      ${navFlyer(active, off('flyer', 'Generador de flyers'))}
      ${navPdf(active)}
      ${navHistorias(active)}
      ${navCarrusel(active)}
      ${navCotizador(active)}`;
    el.innerHTML = `
    <a href="${soloAnuncios(s) ? 'reportes.html' : 'dashboard.html'}" style="display:flex; align-items:center; gap:10px; padding:0 6px;">
      <img src="../images/logo-2026/kickstart-icono.svg" alt="Kickstart" style="width:34px; height:34px; object-fit:contain;">
      <div style="font-family:'Poppins'; font-size:16px; letter-spacing:.03em; color:var(--white);">PORTAL AGENCIAS</div>
    </a>
    <nav style="display:flex; flex-direction:column; gap:4px;" aria-label="Portal">
      ${nav}
    </nav>
    <div style="margin-top:auto; display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px; border-top:1px solid var(--line);">
      <div style="font-size:13px; color:var(--white);">${esc(s.nombre || '')}</div>
      <a href="login.html" class="mono js-salir" style="font-size:11px; color:var(--muted);">Salir</a>
    </div>`;
    el.querySelector('.js-salir').addEventListener('click', e => { e.preventDefault(); salir(); });
    if (active !== 'flyers') tieneFlyer().then(ok => {
      const ph = el.querySelector('.js-nav-flyer');
      if (ok && ph) ph.outerHTML = link('flyers.html', 'flyer', 'Generador de flyers', false);
    });
    if (active !== 'pdfs') tienePdf().then(ok => {
      const ph = el.querySelector('.js-nav-pdf');
      if (ok && ph) ph.outerHTML = link('pdfs.html', 'pdf', 'Generador de PDFs', false);
    });
    if (active !== 'cotizador') tieneCotizador().then(ok => {
      const ph = el.querySelector('.js-nav-cot');
      if (ok && ph) ph.outerHTML = link('cotizador.html', 'cot', 'Cotizador', false);
    });
    if (active !== 'historias') tieneHistorias().then(ok => {
      const ph = el.querySelector('.js-nav-hist');
      if (ok && ph) ph.outerHTML = link('historias.html', 'hist', 'Secuencia de historias', false);
    });
    if (active !== 'carrusel') tieneCarrusel().then(ok => {
      const ph = el.querySelector('.js-nav-carr');
      if (ok && ph) ph.outerHTML = link('carrusel.html', 'carr', 'Carrusel (interno)', false);
    });
  }

  // Generador de flyers: solo para las agencias que tienen plantilla en portal/flyers/<id>/plantilla.js
  function navFlyer(active, siNo) {
    if (active === 'flyers') return link('flyers.html', 'flyer', 'Generador de flyers', true);
    return `<div class="js-nav-flyer" style="display:contents;">${siNo}</div>`;
  }
  let _flyer = null;
  function tieneFlyer() {
    const s = leer(); if (!s || !s.slug) return Promise.resolve(false);
    if (!_flyer) _flyer = fetch('flyers/' + encodeURIComponent(s.slug) + '/plantilla.js', { method: 'HEAD', cache: 'no-store' })
      .then(r => r.ok).catch(() => false);
    return _flyer;
  }

  // Generador de PDFs: solo para las agencias que tienen plantilla en portal/pdfs/<id>/plantilla.js
  function navPdf(active) {
    if (active === 'pdfs') return link('pdfs.html', 'pdf', 'Generador de PDFs', true);
    return '<div class="js-nav-pdf" style="display:contents;"></div>';
  }
  let _pdf = null;
  function tienePdf() {
    const s = leer(); if (!s || !s.slug) return Promise.resolve(false);
    if (!_pdf) _pdf = fetch('pdfs/' + encodeURIComponent(s.slug) + '/plantilla.js', { method: 'HEAD', cache: 'no-store' })
      .then(r => r.ok).catch(() => false);
    return _pdf;
  }

  // Secuencia de historias: solo para las agencias que tienen portal/flyers/<id>/historias.js
  function navHistorias(active) {
    if (active === 'historias') return link('historias.html', 'hist', 'Secuencia de historias', true);
    return '<div class="js-nav-hist" style="display:contents;"></div>';
  }
  let _hist = null;
  function tieneHistorias() {
    const s = leer(); if (!s || !s.slug) return Promise.resolve(false);
    if (!_hist) _hist = fetch('flyers/' + encodeURIComponent(s.slug) + '/historias.js', { method: 'HEAD', cache: 'no-store' })
      .then(r => r.ok).catch(() => false);
    return _hist;
  }

  // Carrusel: por ahora uso interno. Solo aparece si la agencia tiene portal/flyers/<id>/carrusel.js y este navegador
  // tiene la clave de Kickstart. Para abrirlo a las agencias, sacar claveKickstart() de acá y el control de js/carrusel.js.
  function navCarrusel(active) {
    if (active === 'carrusel') return link('carrusel.html', 'carr', 'Carrusel (interno)', true);
    return '<div class="js-nav-carr" style="display:contents;"></div>';
  }
  let _carr = null;
  function tieneCarrusel() {
    const s = leer(); if (!s || !s.slug || !claveKickstart()) return Promise.resolve(false);
    if (!_carr) _carr = fetch('flyers/' + encodeURIComponent(s.slug) + '/carrusel.js', { method: 'HEAD', cache: 'no-store' })
      .then(r => r.ok).catch(() => false);
    return _carr;
  }

  // Cotizador: solo para las agencias que tienen su estética en portal/cotizador/<id>/tema.json
  function navCotizador(active) {
    if (active === 'cotizador') return link('cotizador.html', 'cot', 'Cotizador', true);
    return '<div class="js-nav-cot" style="display:contents;"></div>';
  }
  let _cot = null;
  function tieneCotizador() {
    const s = leer(); if (!s || !s.slug) return Promise.resolve(false);
    if (!_cot) _cot = fetch('cotizador/' + encodeURIComponent(s.slug) + '/tema.json', { method: 'HEAD', cache: 'no-store' })
      .then(r => r.ok).catch(() => false);
    return _cot;
  }

  // Traspaso del Generador de flyers a la Secuencia de historias: guarda el flyer (y la foto) en este navegador
  // (IndexedDB, porque una imagen no entra en sessionStorage) y la otra página lo toma una sola vez.
  const traspaso = {
    _db() {
      return new Promise((ok, mal) => {
        const r = indexedDB.open('kickstart-portal', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('traspaso');
        r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
      });
    },
    // "para" = herramienta que lo recibe: 'historias' (Secuencia de historias), 'guion' (Guiones para anuncios) o 'carrusel' (Carrusel)
    async dejar(datos, para = 'historias') {
      const db = await this._db();
      await new Promise((ok, mal) => { const tx = db.transaction('traspaso', 'readwrite'); tx.objectStore('traspaso').put(datos, para); tx.oncomplete = ok; tx.onerror = () => mal(tx.error); });
      db.close();
    },
    async tomar(para = 'historias') {
      const db = await this._db();
      const datos = await new Promise((ok, mal) => {
        const tx = db.transaction('traspaso', 'readwrite'), os = tx.objectStore('traspaso'), g = os.get(para);
        g.onsuccess = () => { os.delete(para); ok(g.result || null); }; g.onerror = () => mal(g.error);
      });
      db.close(); return datos;
    }
  };

  // --- Guiones que Kickstart manda al planificador de la agencia ---
  // Solo Kickstart puede mandarlos: el navegador recuerda la clave del panel interno (admin-ia.html) y con ella llama a /api/ia-admin.
  const CLAVE_KS = 'kickstart.claveAdmin';
  function claveKickstart() { try { return localStorage.getItem(CLAVE_KS) || ''; } catch (e) { return ''; } }
  function recordarClaveKickstart(k) { try { if (k) localStorage.setItem(CLAVE_KS, k); else localStorage.removeItem(CLAVE_KS); } catch (e) {} }
  async function apiKickstart(body) {
    const r = await fetch('/api/ia-admin', { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin-key': claveKickstart() }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { recordarClaveKickstart(''); throw new Error('clave'); }
    if (!r.ok) throw new Error(j.error || 'red');
    return j;
  }
  // La agencia lee sus guiones y marca "Ya lo grabé"
  async function apiGuiones(s, body) {
    const r = await fetch('/api/ia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug: s.slug, code: s.code, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'red');
    return j;
  }
  const MESES_G = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const nombreMes = ym => { const [y, m] = String(ym || '').split('-').map(Number); return m ? `${MESES_G[m - 1]} ${y}` : ''; };
  function cssGuiones() {
    if (document.getElementById('kg-css')) return;
    const st = document.createElement('style'); st.id = 'kg-css';
    st.textContent = `.kg{background:var(--surface,#151515);border:1px solid var(--line,#2a2a2a);border-radius:12px}
.kg summary{list-style:none;cursor:pointer;padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}
.kg summary::-webkit-details-marker{display:none}
.kg summary::before{content:'▸';color:var(--muted,#999);transition:transform .15s}
.kg[open] summary::before{transform:rotate(90deg)}
.kg summary b{flex:1;min-width:180px}
.kg .kg-st{font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px;background:rgba(255,193,7,.14);color:var(--yellow,#FFC107)}
.kg .kg-st.ok{background:rgba(76,175,80,.16);color:#7BD389}
.kg .kg-in{padding:0 16px 16px;display:flex;flex-direction:column;gap:12px}
.kg .kg-hook{font-size:17px;font-weight:700;line-height:1.35}
.kg .kg-l{display:grid;grid-template-columns:70px 1fr;gap:4px 12px;font-size:14px;line-height:1.5}
.kg .kg-l .t{color:var(--muted,#999);font-size:12px;padding-top:2px}
.kg .kg-l .e{color:var(--muted,#999);font-size:12px}
.kg .kg-sub{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#999)}
.kg .kg-copy{white-space:pre-wrap;font-size:14px;line-height:1.5}
.kg .kg-btn{align-self:flex-start;background:var(--yellow,#FFC107);color:#0A0A0A;border:0;border-radius:8px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer}
.kg .kg-btn.alt{background:none;color:inherit;border:1px solid var(--line,#2a2a2a)}`;
    document.head.appendChild(st);
  }
  // Tarjeta de un guion (con hook, bloques, hooks alternativos y copy). conBoton = muestra "Ya lo grabé".
  function tarjetaGuion(g, conBoton = true) {
    cssGuiones();
    const r = g.salida || {}, ok = g.estado === 'grabado';
    const lineas = (r.guion || []).map(l => `<div class="t">${esc(l.tiempo)}</div><div>${esc(l.texto)}${l.edicion ? `<div class="e">Edición: ${esc(l.edicion)}</div>` : ''}</div>`).join('');
    const alts = (r.hooksAlternativos || []).map(h => `<div>· ${esc(h.hook)}</div>`).join('');
    return `<details class="kg" data-kg="${esc(g.id)}"><summary><b>${esc(g.titulo || g.destino || 'Guion')}</b><span class="kg-st ${ok ? 'ok' : ''}">${ok ? 'Grabado ✓' : 'Para grabar'}</span></summary>
      <div class="kg-in">
        <div><div class="kg-sub">Hook</div><div class="kg-hook">${esc(r.hookPrincipal || '')}</div></div>
        ${lineas ? `<div><div class="kg-sub">Guion para leer a cámara</div><div class="kg-l">${lineas}</div></div>` : ''}
        ${alts ? `<div><div class="kg-sub">Otros hooks posibles</div><div style="font-size:14px;line-height:1.5">${alts}</div></div>` : ''}
        ${r.copy ? `<div><div class="kg-sub">Copy del anuncio</div><div class="kg-copy">${esc(r.copy)}</div></div>` : ''}
        ${conBoton ? `<button type="button" class="kg-btn ${ok ? 'alt' : ''}" data-kg-grabado="${esc(g.id)}" data-v="${ok ? 0 : 1}">${ok ? 'Marcar como pendiente' : 'Ya lo grabé'}</button>` : ''}
      </div></details>`;
  }
  // Mensaje para avisarle a la agencia por WhatsApp (sin número: WhatsApp pregunta a quién mandarlo)
  function avisoWhatsApp(agencia, mes, titulos) {
    const lista = titulos.filter(Boolean).map(t => `• ${t}`).join('\n');
    const txt = `¡Hola${agencia ? ' ' + agencia : ''}! 👋 Ya están cargados en tu planificador los guiones de ${nombreMes(mes)}:\n${lista}\n\nGrabalos y dejalos cargados en el Drive. Los ves en el portal: ${location.origin}/portal/login.html\n¡Gracias!`;
    return 'https://wa.me/?text=' + encodeURIComponent(txt);
  }

  window.Portal = { claveKickstart, recordarClaveKickstart, apiKickstart, apiGuiones, tarjetaGuion, avisoWhatsApp, nombreMes, sidebar, tieneFlyer, tienePdf, tieneHistorias, tieneCarrusel, tieneCotizador, traspaso, urlSegura, esc, abrir, abrirArchivo, ingresar, guardar, leer, salir, requerirSesion, soloAnuncios, normUsuario, idUsuario };
})();
