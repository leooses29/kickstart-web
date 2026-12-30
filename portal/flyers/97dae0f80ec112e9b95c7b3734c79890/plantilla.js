/* Plantilla de flyer de Destínate (dic 2026), de sus flyers de Cyber Monday (Búzios / Playa del Carmen).
   Historia 1080×1920 y cuadrado 1080×1080. Estructura: cinta rosa arriba con texto repetido (opcional), logo centrado,
   círculo de urgencia ("72HS", opcional), destino gigante en Anton, sello de la promo inclinado (opcional),
   píldora con noches/días, servicios con íconos en círculos rosas y precio grande abajo.
   Tipografías: Anton (destino) y Poppins (todo lo demás), gratis de Google Fonts, cargadas como .woff2.
   Tono: "Rosa" (el de los posteos) o "Fucsia" (el de las historias).
   Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer-destinate',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'Destinate Anton', weight: 400, file: 'anton-400.woff2' },
    { family: 'Destinate Poppins', weight: 400, file: 'poppins-400.woff2' },
    { family: 'Destinate Poppins', weight: 600, file: 'poppins-600.woff2' },
    { family: 'Destinate Poppins', weight: 700, file: 'poppins-700.woff2' },
    { family: 'Destinate Poppins', weight: 800, file: 'poppins-800.woff2' },
    { family: 'Destinate Poppins', weight: 900, style: 'italic', file: 'poppins-900-italic.woff2' }
  ],
  imagenes: { logo: 'logo-rosa.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Paquete', campos: [
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 2, max: 24, lineas: 2, hint: 'Corto. Máximo 2 líneas (Enter = salto de línea). Se escribe en mayúsculas solo.', valor: 'Búzios' },
      { id: 'fecha', label: 'Noches / fecha', max: 26, hint: 'Ej: 6 noches | 7 días · Salida 14 de marzo', valor: '6 noches | 7 días' },
      { id: 'showFecha', label: 'Mostrar noches / fecha', tipo: 'check', valor: true },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 3, max: 80, hint: 'Hasta 4 ítems cortos, uno por línea o separados por guiones. El ícono se elige solo (vuelo, traslado, hotel, desayuno, asistencia).', valor: 'Vuelos directos\nTraslado incluido\nPousada con desayuno' }
    ]},
    { titulo: 'Promo', campos: [
      { id: 'cinta', label: 'Cinta de arriba (opcional)', max: 22, hint: 'Se repite a lo ancho. Ej: CYBER MONDAY · HOT SALE · ÚLTIMOS LUGARES. Vacía = sin cinta.', valor: 'Cyber Monday' },
      { id: 'sello', label: 'Sello debajo del destino (opcional)', tipo: 'textarea', filas: 2, max: 22, lineas: 2, hint: 'Máximo 2 líneas cortas. Vacío = sin sello.', valor: 'Cyber\nMonday' },
      { id: 'iconoSello', label: 'Ícono del sello', tipo: 'select', opciones: ['carrito', 'avión', 'estrella', 'sin ícono'], valor: 'carrito', medio: true },
      { id: 'badge', label: 'Círculo de urgencia (opcional)', max: 6, hint: 'Ej: 72HS · 48HS · HOY. Vacío = sin círculo.', valor: '72HS', medio: true }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'desde', label: 'Texto chico', max: 10, valor: 'Desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 9, hint: 'Solo el número. Si hay varios, el más bajo.', valor: '599' },
      { id: 'base', label: 'Aclaración', max: 34, valor: 'Por persona en base doble' }
    ]},
    { titulo: 'Estilo', campos: [
      { id: 'tono', label: 'Color', tipo: 'select', opciones: ['Rosa', 'Fucsia'], valor: 'Rosa', hint: 'Rosa = el de los posteos. Fucsia = el de las historias, más fuerte.' }
    ]}
  ],
  // Qué campo completa cada dato del ordenador de información (IA)
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.6, max: 1.3, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura del destino', hint: 'más a la derecha = más abajo', min: -80, max: 320, step: 1, valor: 0 },
    { id: 'sombra', label: 'Oscurecido de abajo', hint: 'subilo si la foto es clara y no se leen los servicios o el precio', min: 0, max: 1, step: 0.01, valor: 0.6 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, v = h.v, cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed';
    const AN = "'Destinate Anton'", PO = "'Destinate Poppins'";
    const ROSA = v('tono') === 'Fucsia' ? '#F2156B' : '#E07AB0', BLANCO = '#FFFFFF', NAVY = '4,28,56';
    const L = cuadrado
      ? { cintaY: 34, cintaH: 46, cintaFs: 24, logoCy: 132, logoW: 250, bx: 925, by: 168, br: 92, destTop: 200, destMax: 205, destW: 740, selloFs: 44, pillH: 56, pillFs: 23, svcD: 74, svcFs: 25, precioFs: 150, chicoFs: 25, baseFs: 25, baseY: 1046, gap: 30 }
      : feed
      ? { cintaY: 42, cintaH: 52, cintaFs: 27, logoCy: 182, logoW: 290, bx: 934, by: 192, br: 94, destTop: 292, destMax: 262, destW: 860, selloFs: 54, pillH: 66, pillFs: 27, svcD: 88, svcFs: 29, precioFs: 170, chicoFs: 30, baseFs: 30, baseY: 1296, gap: 36 }
      : { cintaY: 52, cintaH: 58, cintaFs: 30, logoCy: 250, logoW: 330, bx: 900, by: 258, br: 128, destTop: 400, destMax: 320, destW: 880, selloFs: 62, pillH: 74, pillFs: 30, svcD: 100, svcFs: 33, precioFs: 190, chicoFs: 34, baseFs: 34, baseY: 1838, gap: 44 };

    const font = (w, s, f, it) => `${it ? 'italic ' : ''}${w} ${s}px ${f || PO}`;
    const rr = (x, y, w, hh, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, hh, Math.min(r, hh / 2, w / 2)); };
    const sombra = (on, blur, a) => { ctx.shadowColor = on ? `rgba(${NAVY},${a ?? .35})` : 'transparent'; ctx.shadowBlur = on ? (blur ?? 24) : 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = on ? 4 : 0; };
    // Texto con espaciado entre letras (como "POR PERSONA EN BASE DOBLE")
    const espaciado = (t, x, y, sp, align) => {
      const ws = [...t].map(c => ctx.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, ws.length - 1);
      let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
      const prev = ctx.textAlign; ctx.textAlign = 'left';
      [...t].forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + sp; });
      ctx.textAlign = prev; return total;
    };
    const anchoEsp = (t, sp) => [...t].reduce((a, c) => a + ctx.measureText(c).width, 0) + sp * Math.max(0, [...t].length - 1);

    // Íconos blancos dibujados en un cuadro de lado s centrado en (x, y)
    const ICON = {
      avion(x, y, s) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 4); const k = s / 2;
        ctx.beginPath();
        ctx.moveTo(0, -k * .95); ctx.quadraticCurveTo(k * .13, -k * .85, k * .13, -k * .55); ctx.lineTo(k * .13, -k * .18);
        ctx.lineTo(k * .9, k * .22); ctx.lineTo(k * .9, k * .38); ctx.lineTo(k * .13, k * .16); ctx.lineTo(k * .1, k * .6);
        ctx.lineTo(k * .34, k * .78); ctx.lineTo(k * .34, k * .9); ctx.lineTo(0, k * .8); ctx.lineTo(-k * .34, k * .9); ctx.lineTo(-k * .34, k * .78);
        ctx.lineTo(-k * .1, k * .6); ctx.lineTo(-k * .13, k * .16); ctx.lineTo(-k * .9, k * .38); ctx.lineTo(-k * .9, k * .22); ctx.lineTo(-k * .13, -k * .18);
        ctx.lineTo(-k * .13, -k * .55); ctx.quadraticCurveTo(-k * .13, -k * .85, 0, -k * .95); ctx.closePath(); ctx.fill(); ctx.restore();
      },
      bus(x, y, s) {
        const w = s * .74, hh = s * .7, x0 = x - w / 2, y0 = y - hh / 2;
        rr(x0, y0, w, hh * .86, s * .1); ctx.fill();
        ctx.fillStyle = ctx._fondo;
        rr(x0 + w * .12, y0 + hh * .12, w * .76, hh * .34, s * .04); ctx.fill();
        [x0 + w * .22, x0 + w * .78].forEach(cx => { ctx.beginPath(); ctx.arc(cx, y0 + hh * .66, s * .055, 0, 7); ctx.fill(); });
        ctx.fillStyle = BLANCO;
        [x0 + w * .22, x0 + w * .78].forEach(cx => { rr(cx - s * .07, y0 + hh * .8, s * .14, hh * .2, s * .03); ctx.fill(); });
      },
      cama(x, y, s) {
        const w = s * .82, x0 = x - w / 2, y0 = y - s * .3;
        rr(x0, y0, s * .09, s * .62, s * .03); ctx.fill();                       // cabecera
        rr(x0 + s * .13, y0 + s * .14, s * .2, s * .14, s * .06); ctx.fill();     // almohada
        rr(x0 + s * .36, y0 + s * .1, w - s * .36, s * .2, s * .07); ctx.fill();   // frazada
        rr(x0, y0 + s * .33, w, s * .14, s * .03); ctx.fill();                     // colchón
        rr(x0 + w - s * .09, y0 + s * .33, s * .09, s * .29, s * .03); ctx.fill(); // pata
      },
      taza(x, y, s) {
        const w = s * .5, x0 = x - s * .33, y0 = y - s * .2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.lineTo(x0 + w * .9, y0 + s * .42); ctx.quadraticCurveTo(x0 + w * .86, y0 + s * .5, x0 + w * .75, y0 + s * .5);
        ctx.lineTo(x0 + w * .25, y0 + s * .5); ctx.quadraticCurveTo(x0 + w * .14, y0 + s * .5, x0 + w * .1, y0 + s * .42); ctx.closePath(); ctx.fill();
        ctx.lineWidth = s * .07; ctx.strokeStyle = BLANCO; ctx.beginPath(); ctx.arc(x0 + w + s * .02, y0 + s * .17, s * .11, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        rr(x0 - s * .08, y0 + s * .55, w + s * .16, s * .06, s * .03); ctx.fill();
        ctx.lineWidth = s * .045; ctx.lineCap = 'round';
        [x0 + w * .3, x0 + w * .6].forEach(cx => { ctx.beginPath(); ctx.moveTo(cx, y0 - s * .1); ctx.quadraticCurveTo(cx + s * .06, y0 - s * .17, cx, y0 - s * .25); ctx.stroke(); });
      },
      escudo(x, y, s) {
        const k = s * .42; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.lineTo(x + k * .85, y - k * .65); ctx.lineTo(x + k * .8, y + k * .05);
        ctx.quadraticCurveTo(x + k * .65, y + k * .7, x, y + k); ctx.quadraticCurveTo(x - k * .65, y + k * .7, x - k * .8, y + k * .05); ctx.lineTo(x - k * .85, y - k * .65); ctx.closePath(); ctx.fill();
        ctx.fillStyle = ctx._fondo; rr(x - k * .12, y - k * .5, k * .24, k * .9, k * .05); ctx.fill(); rr(x - k * .45, y - k * .17, k * .9, k * .24, k * .05); ctx.fill(); ctx.fillStyle = BLANCO;
      },
      check(x, y, s) {
        ctx.lineWidth = s * .11; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = BLANCO;
        ctx.beginPath(); ctx.moveTo(x - s * .26, y + s * .02); ctx.lineTo(x - s * .07, y + s * .21); ctx.lineTo(x + s * .28, y - s * .2); ctx.stroke();
      },
      reloj(x, y, s) {
        ctx.lineWidth = s * .1; ctx.strokeStyle = BLANCO; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y, s * .36, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - s * .2); ctx.lineTo(x, y); ctx.lineTo(x + s * .14, y + s * .1); ctx.stroke();
        ctx.lineWidth = s * .07;
        [[.5, -.34, .64, -.42], [.54, -.18, .7, -.18], [.42, -.48, .5, -.6]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(x + s * a, y + s * b); ctx.lineTo(x + s * c, y + s * d); ctx.stroke(); });
      },
      calendario(x, y, s) {
        ctx.lineWidth = s * .08; ctx.strokeStyle = BLANCO; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        rr(x - s * .4, y - s * .32, s * .8, s * .72, s * .1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - s * .4, y - s * .1); ctx.lineTo(x + s * .4, y - s * .1); ctx.stroke();
        [-.2, .2].forEach(a => { ctx.beginPath(); ctx.moveTo(x + s * a, y - s * .44); ctx.lineTo(x + s * a, y - s * .24); ctx.stroke(); });
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { rr(x - s * .26 + c * s * .19, y + s * .02 + r * s * .16, s * .13, s * .1, s * .02); ctx.fill(); }
      },
      carrito(x, y, s) {
        ctx.lineWidth = s * .09; ctx.strokeStyle = BLANCO; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - s * .5, y - s * .38); ctx.lineTo(x - s * .32, y - s * .38); ctx.lineTo(x - s * .18, y + s * .2); ctx.lineTo(x + s * .38, y + s * .2);
        ctx.lineTo(x + s * .48, y - s * .22); ctx.lineTo(x - s * .26, y - s * .22); ctx.stroke();
        [-.1, .3].forEach(a => { ctx.beginPath(); ctx.arc(x + s * a, y + s * .38, s * .08, 0, 7); ctx.stroke(); });
      },
      estrella(x, y, s) {
        ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .2 : s * .46, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.closePath(); ctx.fill();
      }
    };
    const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const iconoDe = t => {
      const n = norm(t);
      if (/vuelo|aere|avion|pasaje/.test(n)) return 'avion';
      if (/trasl|transfer|bus|micro|bondi/.test(n)) return 'bus';
      if (/hotel|pousada|posada|aloj|resort|cabana|hosteria|noches? de/.test(n)) return 'cama';
      if (/desay|comida|pension|all inclusive|todo incluido|cena|almuerzo|bebida/.test(n)) return 'taza';
      if (/asist|seguro|medic/.test(n)) return 'escudo';
      return 'check';
    };
    const circulo = (x, y, r, color) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); };

    // 1. Foto de fondo + oscurecido de abajo (para que se lean servicios y precio)
    h.fondo();
    const sb = h.n('sombra');
    if (sb > 0) {
      const g = ctx.createLinearGradient(0, H * .5, 0, H);
      g.addColorStop(0, `rgba(${NAVY},0)`); g.addColorStop(.55, `rgba(${NAVY},${.45 * sb})`); g.addColorStop(1, `rgba(${NAVY},${.9 * sb})`);
      ctx.fillStyle = g; ctx.fillRect(0, H * .5, W, H * .5);
    }

    // 2. Cinta de arriba con el texto repetido
    const cinta = v('cinta').trim().toUpperCase();
    if (cinta) {
      ctx.fillStyle = ROSA; ctx.fillRect(0, L.cintaY, W, L.cintaH);
      ctx.font = font(400, L.cintaFs); ctx.fillStyle = BLANCO; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const paso = ctx.measureText(cinta + '  –  ').width;
      for (let x = -paso * .35; x < W; x += paso) ctx.fillText(cinta + '  –  ', x, L.cintaY + L.cintaH / 2 + 2);
      ctx.textBaseline = 'alphabetic';
    }

    // 3. Logo centrado
    const lg = h.img.logo, lh = L.logoW * lg.height / lg.width;
    sombra(true, 18, .25); ctx.drawImage(lg, W / 2 - L.logoW / 2, L.logoCy - lh / 2, L.logoW, lh); sombra(false);

    // 4. Destino gigante (Anton, mayúsculas, hasta 2 líneas)
    const alt = h.n('altura') * (cuadrado ? .6 : feed ? .75 : 1);
    const lineas = v('destino').split('\n').map(x => x.trim().toUpperCase()).filter(Boolean).slice(0, 2);
    const kd = h.n('tamDestino') || 1;
    let ds = L.destMax * kd * (lineas.length > 1 ? .78 : 1);
    ctx.font = font(400, ds, AN);
    const anchoMax = Math.max(1, ...lineas.map(l => ctx.measureText(l).width));
    if (anchoMax > L.destW) ds *= L.destW / anchoMax;
    h.aviso('destino', ds < L.destMax * kd * (lineas.length > 1 ? .78 : 1) - .5 ? 'El destino es largo: se achicó para que entre.' : '');
    ctx.font = font(400, ds, AN);
    const cap = ctx.measureText('H').actualBoundingBoxAscent, paso = cap * 1.1;
    // Si la primera línea lleva tilde en mayúscula (BÚZIOS), baja lo que sobresale la tilde para no tocar el logo
    const tilde = lineas.length ? Math.max(0, ctx.measureText(lineas[0]).actualBoundingBoxAscent - cap) : 0;
    const y = L.destTop + alt + tilde;
    ctx.textAlign = 'center'; ctx.fillStyle = BLANCO;
    sombra(true, 34, .3);
    lineas.forEach((l, i) => ctx.fillText(l, W / 2, y + cap + i * paso));
    sombra(false);
    const finDestino = y + cap + (lineas.length - 1) * paso;

    // 5. Sello de la promo (inclinado, pisando el pie del destino)
    const sello = v('sello').split('\n').map(x => x.trim().toUpperCase()).filter(Boolean).slice(0, 2);
    if (sello.length) {
      const fs = L.selloFs, lead = fs * .95, ico = v('iconoSello'), conIcono = ico && ico !== 'sin ícono';
      ctx.font = font(900, fs, PO, true);
      let tw = Math.max(...sello.map(l => ctx.measureText(l).width));
      const k = Math.min(1, (cuadrado ? 560 : 760) / tw); const f2 = fs * k; ctx.font = font(900, f2, PO, true); tw *= k;
      const is = conIcono ? f2 * 1.45 : 0, padX = f2 * .55, padY = f2 * .32;
      const bw = padX * 2 + is + (conIcono ? f2 * .3 : 0) + tw, bh = padY * 2 + lead * k * sello.length;
      const cy = finDestino + bh * .2 + (lineas.length ? 0 : 40);
      ctx.save(); ctx.translate(W / 2, cy + bh / 2); ctx.rotate(-5 * Math.PI / 180);
      sombra(true, 20, .3); rr(-bw / 2, -bh / 2, bw, bh, bh * .32); ctx.fillStyle = ROSA; ctx.fill(); sombra(false);
      ctx.lineWidth = f2 * .1; ctx.strokeStyle = BLANCO; ctx.stroke();
      let x0 = -bw / 2 + padX;
      if (conIcono) { ctx.fillStyle = BLANCO; ctx._fondo = ROSA; ICON[ico === 'avión' ? 'avion' : ico](x0 + is / 2, 0, is); x0 += is + f2 * .3; }
      ctx.fillStyle = BLANCO; ctx.textAlign = 'left'; ctx.font = font(900, f2, PO, true);
      const top = -(lead * k * sello.length) / 2;
      sello.forEach((l, i) => ctx.fillText(l, x0, top + (i + 1) * lead * k - f2 * .2));
      ctx.restore();
    }

    // 6. Círculo de urgencia (arriba a la derecha)
    const badge = v('badge').trim().toUpperCase();
    if (badge) {
      sombra(true, 20, .25); circulo(L.bx, L.by, L.br, ROSA); sombra(false);
      ctx.lineWidth = L.br * .06; ctx.strokeStyle = BLANCO; ctx.beginPath(); ctx.arc(L.bx, L.by, L.br * .94, 0, 7); ctx.stroke();
      ctx.fillStyle = BLANCO; ICON.reloj(L.bx - L.br * .02, L.by - L.br * .38, L.br * .48);
      ctx.save(); ctx.translate(L.bx, L.by + L.br * .32); ctx.rotate(-8 * Math.PI / 180);
      let bf = L.br * .62; ctx.font = font(900, bf, PO, true); const bw = ctx.measureText(badge).width; if (bw > L.br * 1.55) { bf *= L.br * 1.55 / bw; ctx.font = font(900, bf, PO, true); }
      ctx.textAlign = 'center'; ctx.fillStyle = BLANCO; ctx.fillText(badge, 0, bf * .32);
      ctx.restore();
    }

    // 7. Bloque de abajo, de abajo hacia arriba: aclaración, precio, servicios y píldora de noches
    const MON = { usd: 'USD', ars: '$', $: '$', eur: '€' };
    const precio = v('precio').trim(), mon = MON[v('moneda')] ?? v('moneda').toUpperCase();
    let techo = L.baseY;
    const base = v('base').trim().toUpperCase();
    if (base) {
      ctx.font = font(600, L.baseFs); let sp = L.baseFs * .32;
      const aw = anchoEsp(base, sp); if (aw > W - 120) { const k = (W - 120) / aw; ctx.font = font(600, L.baseFs * k); sp *= k; }
      ctx.fillStyle = BLANCO; sombra(true, 12, .4); espaciado(base, W / 2, L.baseY, sp, 'center'); sombra(false);
      techo = L.baseY - L.baseFs * 1.25;
    }
    if (precio) {
      const txt = (mon ? mon + ' ' : '') + precio;
      let pf = L.precioFs; ctx.font = font(800, pf); let pw = ctx.measureText(txt).width;
      const desde = v('desde').trim().toUpperCase();
      ctx.font = font(700, L.chicoFs); const dw = desde ? ctx.measureText(desde).width + 14 : 0;
      const maxW = W - 120 - dw; if (pw > maxW) { pf *= maxW / pw; pw = maxW; }
      ctx.font = font(800, pf); const pc = ctx.measureText('8').actualBoundingBoxAscent;
      const x0 = W / 2 - pw / 2 + dw / 2;
      sombra(true, 26, .4); ctx.fillStyle = BLANCO; ctx.textAlign = 'left'; ctx.fillText(txt, x0, techo);
      if (desde) { ctx.font = font(700, L.chicoFs); ctx.textAlign = 'right'; ctx.fillText(desde, x0 - 12, techo - pc + L.chicoFs * .78); }
      sombra(false);
      techo -= pc + L.gap;
    }
    const crudo = v('incluye').trim();
    let items = crudo ? crudo.split(crudo.includes('\n') ? /\n/ : /\s+[-–|·]\s+|\s*\/\s*|,\s*/).map(x => x.trim()).filter(Boolean).slice(0, 4) : [];
    if (items.length) {
      const d = items.length === 4 ? L.svcD * .86 : L.svcD, n = items.length;
      // Cada servicio: círculo con ícono + texto en mayúsculas, en 1 o 2 líneas parejas
      const partir = (t, maxW) => {
        const ws = t.toUpperCase().split(/\s+/); if (ws.length < 2 || ctx.measureText(ws.join(' ')).width <= maxW * .6) return [ws.join(' ')];
        let mejor = null;
        for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!mejor || m < mejor.m) mejor = { m, l: [a, b] }; }
        return mejor.l;
      };
      let fs = L.svcFs * (n === 4 ? .88 : 1), bloques;
      const disp = W - 90, gap = n >= 3 ? 34 : 60;
      for (; fs > 16; fs -= 1) {
        ctx.font = font(700, fs);
        const colMax = (disp - gap * (n - 1)) / n - d - 14;
        bloques = items.map(t => { const ls = partir(t, colMax); return { ls, w: Math.max(...ls.map(l => ctx.measureText(l).width)) }; });
        const total = bloques.reduce((a, b) => a + d + 14 + b.w, 0) + gap * (n - 1);
        if (total <= disp && bloques.every(b => b.w <= colMax + 40)) break;
      }
      const total = bloques.reduce((a, b) => a + d + 14 + b.w, 0) + gap * (n - 1);
      let x = W / 2 - total / 2; const cy = techo - d / 2;
      bloques.forEach((b, i) => {
        sombra(true, 14, .3); circulo(x + d / 2, cy, d / 2, ROSA); sombra(false);
        ctx.fillStyle = BLANCO; ctx._fondo = ROSA; ICON[iconoDe(items[i])](x + d / 2, cy, d * .62);
        ctx.font = font(700, fs); ctx.fillStyle = BLANCO; ctx.textAlign = 'left'; sombra(true, 12, .45);
        const lead = fs * 1.05, y0 = cy - (b.ls.length * lead) / 2 + fs * .8;
        b.ls.forEach((l, j) => ctx.fillText(l, x + d + 14, y0 + j * lead));
        sombra(false);
        x += d + 14 + b.w + gap;
      });
      techo -= d + L.gap * .9;
    }
    let fecha = v('fecha').trim().toUpperCase();
    if (fecha && h.on('showFecha')) {
      fecha = fecha.replace(/\s*\|\s*/g, '  |  ');
      ctx.font = font(700, L.pillFs); let sp = L.pillFs * .22, tw = anchoEsp(fecha, sp);
      const is = L.pillH * .62, maxT = W - 220 - is; if (tw > maxT) { const k = maxT / tw; ctx.font = font(700, L.pillFs * k); sp *= k; tw = maxT; }
      const pw = tw + is + L.pillH * .9, px = W / 2 - pw / 2, py = techo - L.pillH;
      sombra(true, 16, .3); rr(px, py, pw, L.pillH, L.pillH * .28); ctx.fillStyle = ROSA; ctx.fill(); sombra(false);
      ctx.fillStyle = BLANCO; ICON.calendario(px + L.pillH * .3 + is / 2, py + L.pillH / 2, is);
      ctx.textBaseline = 'middle'; espaciado(fecha, px + L.pillH * .3 + is + L.pillH * .3, py + L.pillH / 2 + 2, sp, 'left'); ctx.textBaseline = 'alphabetic';
    }
  }
};
