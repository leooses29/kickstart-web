/* Motor de diseño del Carrusel (dic 2026). Dibuja en canvas los slides 4:5 (1080×1350) de un carrusel orgánico.
   La estructura de los slides es la misma para todas las agencias; lo que cambia es el tema: portal/flyers/<id>/carrusel.js.
   - SLIDES: qué slides hay, sus campos de texto y sus espacios para fotos (slots).
   - Fotos "puente": arrancan en un slide y terminan en el siguiente (hook → número, lugar → día, viaje → cierre). Solo si
     los dos slides van seguidos; si no, la foto se acomoda entera adentro del primero.
   - Cada slide se acomoda según cuántas fotos tenga cargadas (sin fotos también queda bien).
   dibujar(ctx, i, e, r): i = posición en e.orden, e = estado (orden, textos, encuadres), r = { tema, img, foto(slot) }.
   Devuelve la lista de zonas de foto dibujadas, para poder arrastrarlas en la vista previa. */
window.CarruselMotor = (function () {
  const W = 1080, H = 1350, M = 84;
  const ICONOS = ['sol', 'barco', 'ocaso', 'luna', 'cafe', 'camara', 'montana', 'compras', 'avion'];
  const NOMBRE_ICONO = { sol: 'Sol', barco: 'Barco', ocaso: 'Atardecer', luna: 'Luna', cafe: 'Café', camara: 'Cámara', montana: 'Montaña', compras: 'Compras', avion: 'Avión' };
  const SLIDES = {
    hook: { nombre: 'Hook', ayuda: 'Es el que frena el scroll. Foto o video fuerte y una frase corta, sin precio.',
      campos: [{ id: 'destino', label: 'Destino', max: 30 }, { id: 'titulo', label: 'Hook', tipo: 'area', max: 90, hint: 'Hasta 12 palabras. Lo que va entre *asteriscos* sale en color.' }],
      slots: [{ id: 'fondo', label: 'Foto o video de fondo', video: true }, { id: 'puente', label: 'Foto que cruza al slide 2' }] },
    numero: { nombre: 'Lugares', ayuda: 'Tres lugares o motivos. La palabra gigante se rellena con una foto.',
      campos: [{ id: 'grande', label: 'Número o palabra gigante (opcional)', max: 7 }, { id: 'titulo', label: 'Título', tipo: 'area', max: 60 },
        { id: 'items', label: 'Tres lugares o motivos', tipo: 'lista', n: 3, partes: [{ id: 'n', ph: 'Nombre', max: 24 }, { id: 't', ph: 'Por qué ir', max: 46 }] }],
      slots: [{ id: 'relleno', label: 'Foto adentro de la palabra gigante' }] },
    momento: { nombre: 'Momento', ayuda: 'Casi sin texto: que hable la foto o el video.',
      campos: [{ id: 'titulo', label: 'Frase corta', tipo: 'area', max: 70 }],
      slots: [{ id: 'fondo', label: 'Foto o video', video: true }] },
    lugar: { nombre: 'Collage', ayuda: 'De 1 a 5 fotos del hotel, la posada o el destino. Se acomodan solas según cuántas cargues.',
      campos: [{ id: 'titulo', label: 'Título', tipo: 'area', max: 60 }],
      slots: [1, 2, 3, 4, 5].map(n => ({ id: 'f' + n, label: 'Foto ' + n })) },
    dia: { nombre: 'Un día', ayuda: 'Cómo es un día en el destino, en 4 momentos.',
      campos: [{ id: 'titulo', label: 'Título', tipo: 'area', max: 40 },
        { id: 'items', label: 'Momentos del día', tipo: 'lista', n: 4, partes: [{ id: 'i', tipo: 'icono' }, { id: 'h', ph: 'A la mañana', max: 18 }, { id: 't', ph: 'Qué se hace', max: 38 }] }],
      slots: [{ id: 'f1', label: 'Foto' }] },
    dato: { nombre: 'Dato útil', ayuda: 'Es lo que hace que lo guarden: cuántos días ir, mejor época, qué llevar.',
      campos: [{ id: 'titulo', label: 'Pregunta o título', tipo: 'area', max: 50 },
        { id: 'items', label: 'Dos opciones', tipo: 'lista', n: 2, partes: [{ id: 'n', ph: '3 o 4', max: 7 }, { id: 'u', ph: 'días', max: 10 }, { id: 't', ph: 'Lo esencial', max: 24 }, { id: 'd', ph: 'Detalle', max: 80 }] },
        { id: 'pie', label: 'Texto de abajo', max: 44 }],
      slots: [{ id: 'fondo', label: 'Foto o video de fondo', video: true }] },
    viaje: { nombre: 'El viaje', ayuda: 'Qué incluye, sin precio. De 1 a 3 fotos.',
      campos: [{ id: 'titulo', label: 'Título', tipo: 'area', max: 50 }, { id: 'incluye', label: 'Qué incluye (uno por línea, hasta 4)', tipo: 'area', max: 140, filas: 4 },
        { id: 'pies', label: 'Texto de cada foto (opcional)', tipo: 'lista', n: 3, partes: [{ id: 't', ph: 'Ej.: La pileta', max: 20 }] }],
      slots: [1, 2, 3].map(n => ({ id: 'f' + n, label: 'Foto ' + n })) },
    cierre: { nombre: 'Cierre', ayuda: 'Una sola acción: que comenten la palabra. Alguien tiene que contestar rápido.',
      campos: [{ id: 'firma', label: 'Frase manuscrita (opcional)', max: 28, soloScript: true }, { id: 'titulo', label: 'Título', tipo: 'area', max: 44 }, { id: 'antes', label: 'Texto antes de la palabra', max: 24 },
        { id: 'palabra', label: 'Palabra para comentar', max: 12 }, { id: 'sub', label: 'Texto después', tipo: 'area', max: 70 }],
      slots: [{ id: 'fondo', label: 'Foto o video de fondo', video: true }] }
  };
  const ORDEN = Object.keys(SLIDES);
  const PUENTES = { hook: 'numero', lugar: 'dia', viaje: 'cierre' };

  // Dibuja k veces más grande (para bajar en 1440×1800). El canvas no agranda las sombras: se compensa acá.
  function conEscala(x, k, fn) {
    if (k === 1) return fn();
    const p = CanvasRenderingContext2D.prototype, s = ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY'];
    s.forEach(n => { const d = Object.getOwnPropertyDescriptor(p, n); Object.defineProperty(x, n, { configurable: true, get() { return d.get.call(this) / k; }, set(v) { d.set.call(this, v * k); } }); });
    x.save(); x.scale(k, k);
    try { return fn(); } finally { x.restore(); s.forEach(n => delete x[n]); }
  }

  function dibujar(ctx, i, e, r) {
    const k = ctx.canvas.width / W;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    return conEscala(ctx, k, () => pintar(ctx, i, e, r));
  }

  function pintar(ctx, i, e, r) {
    const T = r.tema, C = T.c, id = e.orden[i], ant = e.orden[i - 1], sig = e.orden[i + 1], zonas = [];
    const txt = (s, c) => String((e.textos[s] || {})[c] == null ? '' : e.textos[s][c]).trim();
    const lista = (s, c) => ((e.textos[s] || {})[c] || []).map(o => Object.fromEntries(Object.entries(o).map(([a, b]) => [a, String(b || '').trim()])));
    const foto = (s, f) => r.foto(s + '.' + f);
    const enc = clave => e.encuadres[clave] || { zoom: 1, ox: 0, oy: 0 };
    const TIT = (w, s) => `${w || T.pesoTitulo} ${s}px ${T.titulo}`, TXT = (w, s) => `${w} ${s}px ${T.texto}`;
    const mayus = t => T.mayus ? t.toLocaleUpperCase('es') : t;
    const sombra = (b, a, oy) => { ctx.shadowColor = b ? `rgba(${T.osc},${a})` : 'transparent'; ctx.shadowBlur = b || 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = b ? (oy || 0) : 0; };
    const forma = (x, y, w, h, rad) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); };
    const ancho = (t, f) => { ctx.font = f; return ctx.measureText(t).width; };
    const entra = (t, f, s, max) => { const w = ancho(t, f(s)); return w > max ? s * max / w : s; };

    // Foto recortada en un rectángulo (con zoom y corrimiento). Registra la zona para arrastrarla en la vista previa.
    function cubrir(clave, x, y, w, h, rad, dx = 0, sinZona) {
      const im = r.foto(clave); if (!im) return false;
      const v = enc(clave), b = Math.max(w / im.width, h / im.height) * v.zoom, dw = im.width * b, dh = im.height * b, mx = (dw - w) / 2, my = (dh - h) / 2;
      ctx.save(); if (rad !== 0) { forma(x, y, w, h, rad); ctx.clip(); } else { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, x - mx + v.ox * mx, y - my + v.oy * my, dw, dh); ctx.restore();
      if (!sinZona) zonas.push({ clave, x: x - dx, y, w, h, mx, my });
      return true;
    }
    // Foto "impresa": marco, sombra, giro y texto al pie
    function impresa(clave, x, y, w, h, giro, pie, dx = 0) {
      const im = r.foto(clave); if (!im) return;
      const p = T.marco.pad, abajo = pie ? 66 : p;
      ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(giro * Math.PI / 180); ctx.translate(-w / 2, -h / 2);
      sombra(38, .42, 14); forma(0, 0, w, h, T.marco.radio); ctx.fillStyle = T.marco.color; ctx.fill(); sombra(0);
      cubrir(clave, p, p, w - p * 2, h - p - abajo, Array.isArray(T.marco.radio) ? T.marco.radio.map(q => Math.max(0, q - p)) : Math.max(0, T.marco.radio - p), 0, true);
      if (pie) { const s = entra(pie, z => TXT(T.pesoFuerte, z), 28, w - 40); ctx.font = TXT(T.pesoFuerte, s); ctx.fillStyle = T.marco.texto; ctx.textAlign = 'center'; ctx.fillText(pie, w / 2, h - 23); }
      if (T.marco.cinta) { ctx.globalAlpha = .92; ctx.fillStyle = T.marco.cinta; ctx.translate(w / 2, 2); ctx.rotate(-3 * Math.PI / 180); ctx.fillRect(-62, -19, 124, 38); }
      ctx.restore();
      const v = enc(clave), iw = w - p * 2, ih = h - p - abajo, b = Math.max(iw / im.width, ih / im.height) * v.zoom;
      zonas.push({ clave, x: x - dx, y, w, h, mx: (im.width * b - iw) / 2, my: (im.height * b - ih) / 2 });
    }

    // Título con *resaltado*, renglones parejos y tamaño que se ajusta para entrar en maxW × maxH
    function titulo(t, o) {
      t = mayus(t); if (!t) return o.y;
      const pal = []; let hl = false;
      t.split(/\s+/).filter(Boolean).forEach(p => { let buf = ''; const partes = []; for (const ch of p) { if (ch === '*') { if (buf) partes.push([buf, hl]); buf = ''; hl = !hl; } else buf += ch; } if (buf) partes.push([buf, hl]); if (partes.length) pal.push(partes); });
      const F = o.fuente || (s => TIT(o.peso, s));
      const armar = (s, mw) => {
        ctx.font = F(s); const esp = ctx.measureText(' ').width, ls = []; let l = [], lw = 0;
        pal.forEach(p => { const w = p.reduce((a, q) => a + ctx.measureText(q[0]).width, 0); if (l.length && lw + esp + w > mw) { ls.push({ l, w: lw }); l = []; lw = 0; } lw += (l.length ? esp : 0) + w; l.push({ p, w }); });
        if (l.length) ls.push({ l, w: lw }); return { ls, esp };
      };
      const lead = o.lead || T.interlinea; let s = o.size, a;
      for (; ; s -= 2) { a = armar(s, o.w); if ((a.ls.every(l => l.w <= o.w) && a.ls.length <= (o.lineas || 9) && a.ls.length * s * lead <= (o.h || 9999)) || s <= 36) break; }
      let lo = o.w * .4, hi = o.w; const n = a.ls.length;   // mismo número de renglones, lo más parejos posible
      if (n > 1) { for (let q = 0; q < 9; q++) { const m = (lo + hi) / 2, b = armar(s, m); if (b.ls.length <= n && b.ls.every(l => l.w <= o.w)) hi = m; else lo = m; } a = armar(s, hi); }
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = F(s);
      a.ls.forEach((l, j) => {
        let x = o.align === 'center' ? o.x + (o.w - l.w) / 2 : o.x; const y = o.y + s * .8 + j * s * lead;
        l.l.forEach((q, z) => { if (z) x += a.esp; q.p.forEach(([c, on]) => {
          ctx.fillStyle = on ? o.hi : o.color;
          if (T.relieve && !o.plano) { ctx.save(); ctx.fillStyle = T.relieve; ctx.fillText(c, x, y + s * .055); ctx.restore(); }
          ctx.fillText(c, x, y); x += ctx.measureText(c).width; }); });
      });
      return o.y + a.ls.length * s * lead;
    }
    // Párrafo simple con salto de línea
    function parrafo(t, x, y, w, s, peso, color, align, lineas = 3) {
      for (; ; s -= 1) { ctx.font = TXT(peso, s); const ls = []; let l = ''; t.split(/\s+/).forEach(p => { const q = l ? l + ' ' + p : p; if (l && ctx.measureText(q).width > w) { ls.push(l); l = p; } else l = q; }); if (l) ls.push(l);
        if (align === 'center' && ls.length === 2) {   // dos renglones parejos: que no quede una palabra sola abajo
          const ps = t.split(/\s+/), an = q => ctx.measureText(q).width; let mejor = null;
          for (let j = 1; j < ps.length; j++) { const a = ps.slice(0, j).join(' '), b = ps.slice(j).join(' '), m = Math.max(an(a), an(b)); if (!mejor || m < mejor.m) mejor = { m, a, b }; }
          ls[0] = mejor.a; ls[1] = mejor.b;
        }
        if ((ls.length <= lineas && ls.every(q => ctx.measureText(q).width <= w)) || s <= 22) { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ls.forEach((q, j) => ctx.fillText(q, align === 'center' ? x + w / 2 : x, y + s * .82 + j * s * 1.34)); return y + ls.length * s * 1.34; } }
    }
    const logo = (claro, x = M, y = 72, w = T.logoAncho) => { const im = r.img[claro ? 'logoOscuro' : 'logo']; if (!claro) sombra(12, .4, 2); ctx.drawImage(im, x, y, w, w * im.height / im.width); sombra(0); return w * im.height / im.width; };
    const degrade = (st, y0 = 0, y1 = H) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([p, a]) => g.addColorStop(p, `rgba(${T.osc},${a})`)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const panel = () => { const g = ctx.createLinearGradient(0, 0, W * .35, H); T.panel.forEach((c, j) => g.addColorStop(j / (T.panel.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const claro = () => { ctx.fillStyle = T.claro; ctx.fillRect(0, 0, W, H); };
    const u = { ctx, W, H, i, n: e.orden.length, id, C, T, sombra, forma, img: r.img, foto, suelta: id === 'hook' && !!foto('hook', 'puente') && sig !== 'numero' };
    const adorno = capa => { if (T.adorno) { ctx.save(); T.adorno(u, capa); ctx.restore(); } };
    const etiqueta = (t, x, y) => { t = mayus(t); const s = 32, w = ancho(t, TXT(T.pesoFuerte, s)); forma(x, y, w + 68, 66, T.pildora(66)); ctx.fillStyle = C.acento; ctx.fill(); ctx.fillStyle = C.sobreAcento; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(t, x + 34, y + 35); ctx.textBaseline = 'alphabetic'; };
    const conPuente = a => PUENTES[a] && e.orden[e.orden.indexOf(a) + 1] === PUENTES[a];

    // --- Fotos puente: misma cuenta para el slide que las empieza (dx = 0) y el que las termina (dx = W) ---
    const nLugar = SLIDES.lugar.slots.filter(q => foto('lugar', q.id)).map(q => 'lugar.' + q.id);
    const nViaje = SLIDES.viaje.slots.filter(q => foto('viaje', q.id)).map(q => 'viaje.' + q.id);
    const pie = clave => (lista('viaje', 'pies')[+clave.slice(-1) - 1] || {}).t || '';
    const PX = nLugar.length >= 4 ? 508 : M;   // dónde arranca la foto puente del collage
    function puente(a, dx) {
      ctx.save(); ctx.translate(-dx, 0);
      if (a === 'hook' && foto('hook', 'puente')) impresa('hook.puente', 840, 820, 470, 400, 5, '', dx);
      if (a === 'lugar' && nLugar.length >= 2) cubrir(nLugar[nLugar.length - 1], PX, 784, 1588 - PX, 482, T.radio, dx);
      if (a === 'viaje' && nViaje.length === 3) impresa(nViaje[2], 800, 300, 560, 600, -3, pie(nViaje[2]), dx);
      ctx.restore();
    }
    const llega = ant && PUENTES[ant] === id && (ant === 'hook' ? !!foto('hook', 'puente') : ant === 'lugar' ? nLugar.length >= 2 : nViaje.length === 3);

    if (id === 'hook') {
      if (cubrir('hook.fondo', 0, 0, W, H, 0)) degrade([[0, .74], [.44, .42], [.68, .04], [1, .62]]); else panel();
      adorno('foto'); logo();
      let y = 196;
      if (T.script && txt('hook', 'destino')) { sombra(18, .5, 2); y = titulo(txt('hook', 'destino'), { x: M, y: y - 6, w: 900, size: 104, lineas: 1, lead: 1.15, fuente: s => `400 ${s}px ${T.script}`, color: '#fff', hi: '#fff', plano: true }) + 6; sombra(0); }
      else if (txt('hook', 'destino')) { etiqueta(txt('hook', 'destino'), M, y); y += 96; }
      sombra(30, .5, 4); titulo(txt('hook', 'titulo'), { x: M, y, w: 912, size: T.tamHook, h: foto('hook', 'puente') ? 500 : 640, color: '#fff', hi: C.resalte }); sombra(0);
      if (conPuente('hook')) puente('hook', 0); else if (foto('hook', 'puente')) impresa('hook.puente', 590, 830, 410, 370, 4, '');
    }

    if (id === 'numero') {
      claro(); adorno('claro');
      const g = mayus(txt('numero', 'grande')); let y = 84;
      if (g) {
        const F = s => TIT(T.pesoGigante, s), s = Math.min(entra(g, F, 470, 912), 470); ctx.font = F(s); const m = ctx.measureText(g), alto = m.actualBoundingBoxAscent, bx = M + m.actualBoundingBoxLeft;
        if (foto('numero', 'relleno')) {   // la foto se recorta con la forma de las letras
          const kk = ctx.canvas.width / W, w = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 8, h2 = Math.ceil(alto + m.actualBoundingBoxDescent) + 8, o = document.createElement('canvas'); o.width = Math.ceil(w * kk); o.height = Math.ceil(h2 * kk);
          const z = o.getContext('2d'); z.scale(kk, kk); z.font = F(s); z.fillText(g, m.actualBoundingBoxLeft + 4, alto + 4); z.globalCompositeOperation = 'source-in';
          const im = foto('numero', 'relleno'), v = enc('numero.relleno'), b = Math.max(w / im.width, h2 / im.height) * v.zoom, mx = (im.width * b - w) / 2, my = (im.height * b - h2) / 2;
          z.drawImage(im, -mx + v.ox * mx, -my + v.oy * my, im.width * b, im.height * b); ctx.drawImage(o, M - 4, y - 4, w, h2); zonas.push({ clave: 'numero.relleno', x: M, y, w, h: h2, mx, my });
        } else { const gr = ctx.createLinearGradient(0, y, W * .6, y + alto); gr.addColorStop(0, C.sobreClaro); gr.addColorStop(1, C.acentoClaro); ctx.fillStyle = gr; ctx.textAlign = 'left'; ctx.fillText(g, bx, y + alto); }
        y += alto + 38;
      } else y = 110;
      y = titulo(txt('numero', 'titulo'), { x: M, y, w: 912, size: g ? T.tamTitulo * .86 : T.tamTitulo * 1.12, h: 640 - y > 160 ? 660 - y : 170, color: C.sobreClaro, hi: C.acentoClaro, plano: true });
      const its = lista('numero', 'items').filter(q => q.n || q.t), x0 = llega ? 300 : M, top = Math.max(y + 34, llega ? 712 : 690), paso = Math.min(178, (1262 - top) / Math.max(3, its.length)), h1 = paso - 20;
      its.forEach((q, j) => {
        const yy = top + j * paso, on = T.lista === 'pildoras' || j === 1;
        if (T.lista === 'pildoras') {
          const s = entra(q.n, z => TIT(0, z), 42, 760), w = ancho(q.n, TIT(0, s)); const x1 = llega ? x0 : 0, px = llega ? 36 : M;
          forma(x1, yy, px + w + 40, 74, llega ? 37 : [0, 37, 37, 0]); ctx.fillStyle = C.acento; ctx.fill(); ctx.font = TIT(0, s); ctx.fillStyle = C.sobreAcento; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(q.n, x1 + px, yy + 39); ctx.textBaseline = 'alphabetic';
          parrafo(q.t, x1 + px, yy + 88, W - x1 - px - M, 34, T.pesoTexto, C.sobreClaro, 'left', 1);
        } else {
          sombra(26, .13, 8); forma(x0, yy, W - M - x0, h1, T.radioTarjeta); ctx.fillStyle = on ? C.tarjetaOn : '#fff'; ctx.fill(); sombra(0);
          if (T.lista === 'numeradas') { ctx.fillStyle = on ? C.resalte : C.acentoClaro; ctx.font = TIT(0, 66); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(j + 1, x0 + 62, yy + h1 / 2 + 4); ctx.textBaseline = 'alphabetic'; }
          const tx = x0 + (T.lista === 'numeradas' ? 122 : 38), tw = W - M - tx - 28, s = entra(mayus(q.n), z => TIT(0, z), 45, tw);
          ctx.font = TIT(0, s); ctx.fillStyle = on ? '#fff' : C.sobreClaro; ctx.textAlign = 'left'; ctx.fillText(mayus(q.n), tx, yy + h1 / 2 - 8); parrafo(q.t, tx, yy + h1 / 2 + 8, tw, 32, T.pesoTexto, on ? '#fff' : C.sobreClaro, 'left', 1);
        }
      });
    }

    if (id === 'momento') {
      if (cubrir('momento.fondo', 0, 0, W, H, 0)) degrade([[0, .5], [.24, 0], [.56, 0], [1, .88]]); else panel();
      adorno('foto'); logo();
      const t = txt('momento', 'titulo'); if (t) { // se apoya abajo: primero se mide
        ctx.save(); ctx.globalAlpha = 0; const alto = titulo(t, { x: M, y: 0, w: 912, size: T.tamTitulo * 1.04, h: 420, color: '#fff', hi: '#fff' }); ctx.restore();
        sombra(26, .6, 3); titulo(t, { x: M, y: 1252 - alto, w: 912, size: T.tamTitulo * 1.04, h: 420, color: '#fff', hi: C.resalte }); sombra(0);
      }
    }

    if (id === 'lugar') {
      panel(); adorno('panel');
      const y = Math.max(284, titulo(txt('lugar', 'titulo'), { x: M, y: 80, w: 912, size: T.tamTitulo, h: 184, lineas: 2, color: C.sobrePanel, hi: C.resalte }) + 26), n = nLugar.length, a = 760 - y;
      const R = T.radio, U = conPuente('lugar'), A = { 0: [], 1: [[M, y, 912, 1266 - y]], 2: [[M, y, 912, a]], 3: [[M, y, 444, a], [552, y, 444, a]], 4: [[M, y, 560, a], [668, y, 328, a], [M, 784, 400, 482]],
        5: [[M, y, 560, a], [668, y, 328, a / 2 - 12], [668, y + a / 2 + 12, 328, a / 2 - 12], [M, 784, 400, 482]] }[n];
      A.forEach((q, j) => cubrir(nLugar[j], ...q, R));
      if (n >= 2) { if (U) puente('lugar', 0); else cubrir(nLugar[n - 1], PX, 784, 996 - PX, 482, R); }
      if (!n) { ctx.globalAlpha = .5; ctx.setLineDash([14, 12]); ctx.strokeStyle = C.sobrePanel; ctx.lineWidth = 3; forma(M, y, 912, 1266 - y, R); ctx.stroke(); ctx.setLineDash([]); ctx.font = TXT(T.pesoFuerte, 36); ctx.fillStyle = C.sobrePanel; ctx.textAlign = 'center'; ctx.fillText('Cargá de 1 a 5 fotos', W / 2, (y + 1266) / 2); ctx.globalAlpha = 1; }
    }

    if (id === 'dia') {
      claro(); adorno('claro');
      titulo(txt('dia', 'titulo'), { x: M, y: 84, w: 912, size: T.tamTitulo * 1.18, lineas: 1, color: C.sobreClaro, hi: C.acentoClaro, plano: true });
      const its = lista('dia', 'items').filter(q => q.t), f = foto('dia', 'f1'), abajo = llega || f, y0 = abajo ? 232 : 280, paso = abajo ? 136 : 238, rr = abajo ? 45 : 58;
      ctx.strokeStyle = C.linea; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(M + rr, y0 + rr); ctx.lineTo(M + rr, y0 + rr + paso * (its.length - 1)); ctx.stroke();
      its.forEach((q, j) => {
        const cy = y0 + rr + j * paso, tx = M + rr * 2 + 34, tw = W - tx - 60; ctx.beginPath(); ctx.arc(M + rr, cy, rr, 0, 7); ctx.fillStyle = C.acento; ctx.fill(); icono(ctx, q.i, M + rr, cy, rr / 45, C.sobreAcento);
        ctx.font = TXT(T.pesoFuerte, abajo ? 30 : 36); ctx.fillStyle = C.acentoClaro; ctx.textAlign = 'left'; ctx.fillText(q.h, tx, cy - (abajo ? 14 : 18));
        const s = entra(q.t, z => TXT(T.pesoMax, z), abajo ? 42 : 50, tw); ctx.font = TXT(T.pesoMax, s); ctx.fillStyle = C.sobreClaro; ctx.fillText(q.t, tx, cy + (abajo ? 32 : 40));
      });
      if (f) { if (llega) impresa('dia.f1', 640, 836, 378, 404, 4, ''); else cubrir('dia.f1', M, 800, 912, 466, T.radio); }
    }

    if (id === 'dato') {
      if (cubrir('dato.fondo', 0, 0, W, H, 0)) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${T.velo},.84)`); g.addColorStop(1, `rgba(${T.osc},.92)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } else panel();
      adorno('panel'); logo();
      const y = Math.max(404, titulo(txt('dato', 'titulo'), { x: M, y: 186, w: 912, size: T.tamTitulo * 1.14, h: 220, color: C.sobrePanel, hi: C.resalte }) + 34), its = lista('dato', 'items').filter(q => q.n || q.t), hh = Math.min(372, (1196 - y) / Math.max(2, its.length) - 20);
      its.forEach((q, j) => {
        const yy = y + j * (hh + 28); ctx.save(); sombra(34, .4, 16); ctx.beginPath();   // pasaje con muescas
        const x = M, w = 912, cx = x + 292, rad = 28, m = 24;
        ctx.moveTo(x + rad, yy); ctx.lineTo(cx - m, yy); ctx.arc(cx, yy, m, Math.PI, 0, true); ctx.lineTo(x + w - rad, yy); ctx.arcTo(x + w, yy, x + w, yy + rad, rad); ctx.lineTo(x + w, yy + hh - rad); ctx.arcTo(x + w, yy + hh, x + w - rad, yy + hh, rad); ctx.lineTo(cx + m, yy + hh); ctx.arc(cx, yy + hh, m, 0, Math.PI, true); ctx.lineTo(x + rad, yy + hh); ctx.arcTo(x, yy + hh, x, yy + hh - rad, rad); ctx.lineTo(x, yy + rad); ctx.arcTo(x, yy, x + rad, yy, rad); ctx.closePath();
        ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
        ctx.setLineDash([12, 10]); ctx.strokeStyle = C.linea; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, yy + 42); ctx.lineTo(cx, yy + hh - 42); ctx.stroke(); ctx.setLineDash([]);
        const s = entra(q.n, z => TIT(0, z), 118, 236); ctx.font = TIT(0, s); ctx.fillStyle = C.ticket; ctx.textAlign = 'center'; ctx.fillText(q.n, x + 146, yy + hh / 2 + s * .22); ctx.font = TXT(T.pesoMax, entra(q.u, z => TXT(T.pesoMax, z), 38, 240)); ctx.fillText(q.u, x + 146, yy + hh / 2 + s * .22 + 48);
        const tx = cx + 44, tw = 540, st = entra(mayus(q.t), z => TIT(0, z), 48, tw), largo = ancho(q.d, TXT(T.pesoTexto, 33)) / tw, filas = q.d ? Math.min(3, Math.ceil(largo * 1.08)) : 0, y1 = yy + (hh - (st + (filas ? 14 + filas * 44 : 0))) / 2;
        ctx.font = TIT(0, st); ctx.fillStyle = C.sobreClaro2; ctx.textAlign = 'left'; ctx.fillText(mayus(q.t), tx, y1 + st * .8); if (q.d) parrafo(q.d, tx, y1 + st + 14, tw, 33, T.pesoTexto, C.sobreClaro2);
      });
      if (txt('dato', 'pie')) parrafo(txt('dato', 'pie'), M, 1206, 912, 34, T.pesoFuerte, C.sobrePanel, 'center', 1);
    }

    if (id === 'viaje') {
      panel(); adorno('panel');
      titulo(txt('viaje', 'titulo'), { x: M, y: 80, w: 912, size: T.tamTitulo * 1.08, h: 200, lineas: 2, color: C.sobrePanel, hi: C.resalte });
      const n = nViaje.length, U = conPuente('viaje');
      if (n === 1) impresa(nViaje[0], 170, 322, 740, 530, -2, pie(nViaje[0]));
      if (n === 2) { impresa(nViaje[0], 66, 322, 480, 500, -4, pie(nViaje[0])); impresa(nViaje[1], 540, 340, 470, 510, 3, pie(nViaje[1])); }
      if (n === 3) { impresa(nViaje[0], U ? 62 : 44, 316, U ? 450 : 390, U ? 470 : 440, -5, pie(nViaje[0])); impresa(nViaje[1], U ? 420 : 360, 356, U ? 400 : 370, U ? 420 : 410, 3, pie(nViaje[1])); if (U) puente('viaje', 0); else impresa(nViaje[2], 660, 316, 380, 480, -3, pie(nViaje[2])); }
      const its = txt('viaje', 'incluye').split('\n').map(q => q.trim()).filter(Boolean).slice(0, 4), y0 = n === 3 ? 930 : n ? 908 : 380, paso = n ? (its.length > 3 ? 88 : 110) : 170, d = n ? 31 : 42;
      its.forEach((q, j) => { const cy = y0 + d + j * paso; ctx.beginPath(); ctx.arc(M + d, cy, d, 0, 7); ctx.fillStyle = C.tilde; ctx.fill(); ctx.strokeStyle = C.sobreTilde; ctx.lineWidth = d * .23; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(M + d * .56, cy + d * .04); ctx.lineTo(M + d * .88, cy + d * .36); ctx.lineTo(M + d * 1.46, cy - d * .32); ctx.stroke();
        const s = entra(q, z => TXT(T.pesoMax, z), n ? 46 : 58, 912 - d * 2 - 28); ctx.font = TXT(T.pesoMax, s); ctx.fillStyle = C.sobrePanel; ctx.textAlign = 'left'; ctx.fillText(q, M + d * 2 + 28, cy + s * .35); });
    }

    if (id === 'cierre') {
      if (cubrir('cierre.fondo', 0, 0, W, H, 0)) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${T.osc},.62)`); g.addColorStop(.55, `rgba(${T.velo},.74)`); g.addColorStop(1, `rgba(${T.osc},.92)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } else panel();
      adorno('panel');
      const x = llega ? 330 : M, w = W - x - (llega ? 60 : M), centro = !llega, al = centro ? 'center' : 'left'; let y = 150;
      if (T.script && txt('cierre', 'firma')) y = titulo(txt('cierre', 'firma'), { x, y: y - 40, w, size: 92, lineas: 1, lead: 1.2, fuente: s => `400 ${s}px ${T.script}`, color: C.resalte, hi: C.resalte, plano: true, align: al }) + 6;
      y = titulo(txt('cierre', 'titulo'), { x, y, w, size: T.tamTitulo * 1.04, h: 300, color: C.sobrePanel, hi: C.resalte, align: al }) + 60;
      y = Math.max(y, 440);
      if (txt('cierre', 'antes')) y = parrafo(txt('cierre', 'antes'), x, y, w, 44, T.pesoTexto, C.sobrePanel, al, 1) + 14;
      const p = txt('cierre', 'palabra').toLocaleUpperCase('es');
      if (p) { const s = entra(p, z => TIT(0, z), 124, w - 100); ctx.font = TIT(0, s); const m = ctx.measureText(p), bw = m.width + 96, bh = 192, bx = centro ? (W - bw) / 2 : x; sombra(30, .3, 10); forma(bx, y, bw, bh, T.cajaPalabra); ctx.fillStyle = '#fff'; ctx.fill(); sombra(0); ctx.fillStyle = C.palabra; ctx.textAlign = 'left'; const mm = ctx.measureText('H').actualBoundingBoxAscent; ctx.fillText(p, bx + 48, y + bh / 2 + mm / 2 + (/[ÁÉÍÓÚÑ]/.test(p) ? 10 : 0)); y += bh + 32; }
      if (txt('cierre', 'sub')) y = parrafo(txt('cierre', 'sub'), centro ? x + 90 : x, y, centro ? w - 180 : w, 42, T.pesoTexto, C.sobrePanel, al, 3);
      const lw = T.logoAncho * 2; logo(false, centro ? (W - lw) / 2 : x, Math.max(y + 60, 1070), lw);
    }

    if (llega) puente(ant, W);
    adorno('arriba');
    return zonas;
  }

  // Íconos de línea para "Un día" (centrados, en un círculo de radio 45 × k)
  function icono(ctx, id, x, y, k, color) {
    const P = { sol: 'M13 0A13 13 0 1 1-13 0A13 13 0 1 1 13 0M0-21V-28M0 21V28M21 0H28M-21 0H-28M15-15L20-20M-15 15L-20 20M15 15L20 20M-15-15L-20-20', barco: 'M-26 9H26L17 24H-17ZM-2 4V-27L20 4ZM-8 4V-16L-22 4Z', ocaso: 'M-28 10H28M-17 21H17M-15 10A15 15 0 0 1 15 10M0-14V-23M-19-6L-25-13M19-6L25-13',
      luna: 'M10-24A25 25 0 1 0 24 10A20 20 0 0 1 10-24Z', cafe: 'M-20-6H14V8A14 14 0 0 1 0 22H-6A14 14 0 0 1-20 8ZM14-2H18A7 7 0 0 1 18 12H13M-10-14V-24M0-14V-24', camara: 'M-26-14H-12L-7-22H7L12-14H26V20H-26ZM9 3A9 9 0 1 1-9 3A9 9 0 1 1 9 3', montana: 'M-28 20L-8-18L4 4L10-6L28 20ZM-15-5L-8 0L-2-6',
      compras: 'M-20-8H20L17 24H-17ZM-9-2V-14A9 9 0 0 1 9-14V-2', avion: 'M0-26C4-22 4-16 4-8L25 6V11L4 5L3 17L9 22V26L0 23L-9 26V22L-3 17L-4 5L-25 11V6L-4-8C-4-16-4-22 0-26Z' };
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(new Path2D(P[id] || P.sol)); ctx.restore();
  }
  // Para los adornos de los temas
  const AVION = 'M0,-24 Q3.4,-21 3.4,-14 L3.4,-4.5 22.5,5.5 22.5,9.5 3.4,4 2.6,15 8.5,19.5 8.5,22.5 0,20 -8.5,22.5 -8.5,19.5 -2.6,15 -3.4,4 -22.5,9.5 -22.5,5.5 -3.4,-4.5 -3.4,-14 Q-3.4,-21 0,-24Z';
  function avion(ctx, x, y, giro, k, color, borde) { ctx.save(); ctx.translate(x, y); ctx.rotate(giro * Math.PI / 180); ctx.scale(k, k); const p = new Path2D(AVION); if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(p); } ctx.fillStyle = color; ctx.fill(p); ctx.restore(); }

  return { W, H, SLIDES, ORDEN, PUENTES, ICONOS, NOMBRE_ICONO, dibujar, avion };
})();
