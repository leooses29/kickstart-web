/* Plantilla de flyer de Planisferio San Vicente (Sucursal virtual), dic 2026, de sus flyers "Rio y Búzios" y "Búzios".
   Historia 1080×1920 y cuadrado 1080×1080. Estructura: destino en letra redondeada (Fredoka) blanca con sombra azul,
   rayitas a los costados y avión con estela punteada; píldora azul con calendario y fecha; tarjeta blanca de precio
   (un precio con "por persona / en base doble" al costado, o dos precios con su etiqueta, ej. Desayuno / Media pensión);
   píldora azul oscuro de "Salidas desde" (opcional); "INCLUYE" con servicios en tarjeta blanca e íconos azules;
   botón "Consultá ahora" y logo blanco.
   Tipografías: Fredoka (destino y precios) y Montserrat (textos), gratis de Google Fonts, cargadas como .woff2.
   Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer-planisferio-sv',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'PSV Fredoka', weight: 600, file: 'fredoka-600.woff2' },
    { family: 'PSV Fredoka', weight: 700, file: 'fredoka-700.woff2' },
    ...[500, 600, 700, 800].map(w => ({ family: 'PSV Montserrat', weight: w, file: `montserrat-${w}.woff2` }))
  ],
  imagenes: { logo: 'logo-blanco.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Paquete', campos: [
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 2, max: 22, lineas: 2, hint: 'Corto. Máximo 2 líneas (Enter = salto de línea). Va en mayúsculas.', valor: 'Rio y Búzios' },
      { id: 'fecha', label: 'Fecha / salida', max: 18, hint: 'Ej: Marzo · 14 de marzo · Semana Santa', valor: 'Marzo' },
      { id: 'showFecha', label: 'Mostrar fecha', tipo: 'check', valor: true },
      { id: 'salidas', label: 'Salidas desde (opcional)', max: 32, hint: 'Ej: Córdoba y Buenos Aires. Vacío = no sale la píldora.', valor: '' },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 3, max: 100, hint: 'Hasta 5 ítems cortos, uno por línea o separados por guiones. El ícono se elige solo (aéreos, traslados, hotel, desayuno/pensión, asistencia).', valor: 'Aéreos\nTraslados\nAlojamiento\nDesayuno' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 9, hint: 'Solo el número (con punto de miles si querés: 1.090).', valor: '990', medio: true },
      { id: 'base', label: 'Aclaración', max: 32, valor: 'Por persona en base doble' },
      { id: 'etiqueta1', label: 'Etiqueta del precio (opcional)', max: 18, hint: 'Solo si cargás 2 precios. Ej: Desayuno', valor: '', medio: true },
      { id: 'precio2', label: 'Segundo precio (opcional)', max: 9, hint: 'Ej: 1.090. Vacío = un solo precio.', valor: '', medio: true },
      { id: 'etiqueta2', label: 'Etiqueta del segundo precio', max: 18, hint: 'Ej: Media pensión', valor: '' }
    ]},
    { titulo: 'Cierre', campos: [
      { id: 'cta', label: 'Botón', max: 18, valor: 'Consultá ahora' },
      { id: 'showCta', label: 'Mostrar botón', tipo: 'check', valor: true }
    ]}
  ],
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', cta: 'cta', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.6, max: 1.3, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura del bloque de arriba', hint: 'más a la derecha = más abajo', min: -60, max: 300, step: 1, valor: 0 },
    { id: 'sombra', label: 'Oscurecido arriba y abajo', hint: 'para fotos muy claras', min: 0, max: 1, step: 0.01, valor: 0.2 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, v = h.v, cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed';
    const FR = "'PSV Fredoka'", MO = "'PSV Montserrat'";
    const AZUL = '#0179FD', AZUL2 = '#0058F5', NAVY = '#071980', NAVY2 = '#01377A', BLANCO = '#FFFFFF';
    const L = cuadrado
      ? { titTop: 74, titMax: 132, titW: 800, pillH: 58, pillFs: 34, cardH: 138, precioFs: 112, cardW: 870, incH: 112, incFs: 21, incW: 790, ctaH: 76, ctaFs: 34, logoW: 330, bottom: 1046, gap: 14 }
      : feed
      ? { titTop: 98, titMax: 152, titW: 880, pillH: 70, pillFs: 40, cardH: 158, precioFs: 127, cardW: 910, incH: 134, incFs: 24, incW: 860, ctaH: 90, ctaFs: 40, logoW: 390, bottom: 1310, gap: 17 }
      : { titTop: 138, titMax: 168, titW: 900, pillH: 78, pillFs: 44, cardH: 172, precioFs: 138, cardW: 940, incH: 150, incFs: 26, incW: 900, ctaH: 104, ctaFs: 44, logoW: 440, bottom: 1880, gap: 20 };
    const font = (w, s, f) => `${w} ${s}px ${f || MO}`;
    const rr = (x, y, w, hh, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, hh, Math.min(r, hh / 2, w / 2)); };
    const sombra = (on, blur, a, oy, col) => { ctx.shadowColor = on ? `rgba(${col || '0,40,140'},${a ?? .3})` : 'transparent'; ctx.shadowBlur = on ? (blur ?? 20) : 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = on ? (oy ?? 4) : 0; };
    const gradAzul = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#16A0FF'); g.addColorStop(1, AZUL2); return g; };
    const fitFont = (t, w, s, f, maxW) => { ctx.font = font(w, s, f); const m = ctx.measureText(t).width; return m > maxW ? s * maxW / m : s; };

    // Íconos azules (de línea) en un cuadro de lado s centrado en (x, y)
    const C = AZUL2;
    const ICON = {
      avion(x, y, s) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); const k = s / 2; ctx.lineWidth = s * .07; ctx.strokeStyle = C; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -k * .95); ctx.quadraticCurveTo(k * .15, -k * .85, k * .15, -k * .55); ctx.lineTo(k * .15, -k * .18);
        ctx.lineTo(k * .9, k * .22); ctx.lineTo(k * .9, k * .38); ctx.lineTo(k * .15, k * .16); ctx.lineTo(k * .12, k * .6);
        ctx.lineTo(k * .34, k * .78); ctx.lineTo(k * .34, k * .9); ctx.lineTo(0, k * .8); ctx.lineTo(-k * .34, k * .9); ctx.lineTo(-k * .34, k * .78);
        ctx.lineTo(-k * .12, k * .6); ctx.lineTo(-k * .15, k * .16); ctx.lineTo(-k * .9, k * .38); ctx.lineTo(-k * .9, k * .22); ctx.lineTo(-k * .15, -k * .18);
        ctx.lineTo(-k * .15, -k * .55); ctx.quadraticCurveTo(-k * .15, -k * .85, 0, -k * .95); ctx.closePath(); ctx.stroke(); ctx.restore();
      },
      bus(x, y, s) {
        const w = s * .66, hh = s * .8, x0 = x - w / 2, y0 = y - hh / 2;
        ctx.lineWidth = s * .075; ctx.strokeStyle = C; ctx.fillStyle = C; ctx.lineJoin = 'round';
        rr(x0, y0, w, hh * .84, s * .13); ctx.stroke();
        rr(x0 + w * .16, y0 + hh * .16, w * .68, hh * .3, s * .04); ctx.stroke();
        [x0 + w * .26, x0 + w * .74].forEach(cx => { ctx.beginPath(); ctx.arc(cx, y0 + hh * .64, s * .05, 0, 7); ctx.fill(); });
        [x0 + w * .22, x0 + w * .78].forEach(cx => { rr(cx - s * .06, y0 + hh * .84, s * .12, hh * .16, s * .03); ctx.fill(); });
      },
      cama(x, y, s) {
        const w = s * .86, x0 = x - w / 2, y0 = y - s * .3; ctx.lineWidth = s * .075; ctx.strokeStyle = C; ctx.fillStyle = C; ctx.lineJoin = 'round';
        rr(x0 + s * .06, y0, w - s * .12, s * .28, s * .07); ctx.stroke();
        rr(x0 + s * .15, y0 + s * .1, s * .22, s * .1, s * .04); ctx.stroke(); rr(x0 + w - s * .37, y0 + s * .1, s * .22, s * .1, s * .04); ctx.stroke();
        rr(x0, y0 + s * .3, w, s * .24, s * .05); ctx.stroke();
        rr(x0 + s * .02, y0 + s * .56, s * .08, s * .1, s * .02); ctx.fill(); rr(x0 + w - s * .1, y0 + s * .56, s * .08, s * .1, s * .02); ctx.fill();
      },
      cubiertos(x, y, s) {
        ctx.lineWidth = s * .07; ctx.strokeStyle = C; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const fx = x - s * .18, top = y - s * .42, bot = y + s * .42;
        [-1, 0, 1].forEach(i => { ctx.beginPath(); ctx.moveTo(fx + i * s * .1, top); ctx.lineTo(fx + i * s * .1, y - s * .12); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(fx - s * .1, y - s * .12); ctx.quadraticCurveTo(fx, y - s * .02, fx + s * .1, y - s * .12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx, y - s * .06); ctx.lineTo(fx, bot); ctx.stroke();
        const kx = x + s * .2; ctx.beginPath(); ctx.moveTo(kx, bot); ctx.lineTo(kx, top); ctx.quadraticCurveTo(kx + s * .2, top + s * .1, kx + s * .14, y + s * .04); ctx.lineTo(kx, y + s * .04); ctx.stroke();
      },
      escudo(x, y, s) {
        const k = s * .44; ctx.lineWidth = s * .07; ctx.strokeStyle = C; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y - k); ctx.lineTo(x + k * .85, y - k * .65); ctx.lineTo(x + k * .8, y + k * .05);
        ctx.quadraticCurveTo(x + k * .65, y + k * .7, x, y + k); ctx.quadraticCurveTo(x - k * .65, y + k * .7, x - k * .8, y + k * .05); ctx.lineTo(x - k * .85, y - k * .65); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - k * .35, y); ctx.lineTo(x - k * .08, y + k * .27); ctx.lineTo(x + k * .38, y - k * .22); ctx.stroke();
      },
      check(x, y, s) {
        ctx.lineWidth = s * .09; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C;
        ctx.beginPath(); ctx.arc(x, y, s * .4, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - s * .18, y + s * .01); ctx.lineTo(x - s * .05, y + s * .14); ctx.lineTo(x + s * .2, y - s * .13); ctx.stroke();
      }
    };
    const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const iconoDe = t => {
      const n = norm(t);
      if (/vuelo|aere|avion|pasaje/.test(n)) return 'avion';
      if (/trasl|transfer|bus|micro/.test(n)) return 'bus';
      if (/desay|comida|pension|all inclusive|todo incluido|cena|almuerzo|bebida/.test(n)) return 'cubiertos';
      if (/hotel|pousada|posada|aloj|resort|cabana|hosteria|noche/.test(n)) return 'cama';
      if (/asist|seguro|medic/.test(n)) return 'escudo';
      return 'check';
    };
    const calendario = (x, y, s, col) => {
      ctx.lineWidth = s * .08; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      rr(x - s * .42, y - s * .34, s * .84, s * .76, s * .12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * .42, y - s * .1); ctx.lineTo(x + s * .42, y - s * .1); ctx.stroke();
      [-.2, .2].forEach(a => { ctx.beginPath(); ctx.moveTo(x + s * a, y - s * .46); ctx.lineTo(x + s * a, y - s * .26); ctx.stroke(); });
    };
    const pin = (x, y, s, col) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - s * .12, s * .3, Math.PI * .85, Math.PI * .15); ctx.lineTo(x, y + s * .45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = NAVY2; ctx.beginPath(); ctx.arc(x, y - s * .12, s * .12, 0, 7); ctx.fill();
    };
    // Rayitas de "brillo" (3) que salen de un punto hacia un lado
    const rayitas = (x, y, s, dir) => {
      ctx.strokeStyle = BLANCO; ctx.lineCap = 'round'; ctx.lineWidth = s * .16;
      [[-.55, .9], [0, 1.15], [.55, .9]].forEach(([a, l]) => {
        const ang = (dir < 0 ? Math.PI : 0) + a * dir;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * s * .35, y + Math.sin(ang) * s * .35); ctx.lineTo(x + Math.cos(ang) * s * l, y + Math.sin(ang) * s * l); ctx.stroke();
      });
    };
    const avionLleno = (x, y, s, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const k = s / 2; ctx.fillStyle = BLANCO; ctx.beginPath();
      ctx.moveTo(0, -k * .95); ctx.quadraticCurveTo(k * .13, -k * .85, k * .13, -k * .55); ctx.lineTo(k * .13, -k * .18);
      ctx.lineTo(k * .9, k * .22); ctx.lineTo(k * .9, k * .38); ctx.lineTo(k * .13, k * .16); ctx.lineTo(k * .1, k * .6);
      ctx.lineTo(k * .34, k * .78); ctx.lineTo(k * .34, k * .9); ctx.lineTo(0, k * .8); ctx.lineTo(-k * .34, k * .9); ctx.lineTo(-k * .34, k * .78);
      ctx.lineTo(-k * .1, k * .6); ctx.lineTo(-k * .13, k * .16); ctx.lineTo(-k * .9, k * .38); ctx.lineTo(-k * .9, k * .22); ctx.lineTo(-k * .13, -k * .18);
      ctx.lineTo(-k * .13, -k * .55); ctx.quadraticCurveTo(-k * .13, -k * .85, 0, -k * .95); ctx.closePath(); ctx.fill(); ctx.restore();
    };

    // 1. Foto + oscurecido azul suave arriba y abajo
    h.fondo();
    const sb = h.n('sombra');
    if (sb > 0) {
      let g = ctx.createLinearGradient(0, 0, 0, H * .35); g.addColorStop(0, `rgba(0,40,120,${.55 * sb})`); g.addColorStop(1, 'rgba(0,40,120,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .35);
      g = ctx.createLinearGradient(0, H * .7, 0, H); g.addColorStop(0, 'rgba(0,30,90,0)'); g.addColorStop(1, `rgba(0,30,90,${.7 * sb})`); ctx.fillStyle = g; ctx.fillRect(0, H * .7, W, H * .3);
    }

    // 2. Destino (mayúsculas, Fredoka) con sombra azul, rayitas a los costados y avión con estela
    let y = L.titTop + h.n('altura') * (cuadrado ? .5 : feed ? .7 : 1);
    const lineas = v('destino').split('\n').map(x => x.trim().toUpperCase()).filter(Boolean).slice(0, 2);
    if (lineas.length) {
      const kd = h.n('tamDestino') || 1, base0 = L.titMax * kd * (lineas.length > 1 ? .82 : 1);
      let ts = base0; ctx.font = font(700, ts, FR);
      const mw = Math.max(...lineas.map(l => ctx.measureText(l).width)); if (mw > L.titW) ts *= L.titW / mw;
      h.aviso('destino', ts < base0 - .5 ? 'El destino es largo: se achicó para que entre.' : '');
      ctx.font = font(700, ts, FR);
      const cap = ctx.measureText('H').actualBoundingBoxAscent, tilde = Math.max(0, ctx.measureText(lineas[0]).actualBoundingBoxAscent - cap), paso = cap * 1.18;
      const b1 = y + tilde + cap;
      ctx.textAlign = 'center';
      lineas.forEach((l, i) => {
        const yb = b1 + i * paso;
        ctx.save(); sombra(true, 6, .9, ts * .06, '0,70,200'); ctx.fillStyle = BLANCO; ctx.fillText(l, W / 2, yb); ctx.restore();
        ctx.save(); sombra(true, 26, .45, 6, '0,40,140'); ctx.fillStyle = BLANCO; ctx.fillText(l, W / 2, yb); ctx.restore();
      });
      const wl = ctx.measureText(lineas[0]).width, cy = b1 - cap / 2;
      rayitas(W / 2 - wl / 2 - ts * .12, cy, ts * .42, -1);
      const wu = ctx.measureText(lineas[lineas.length - 1]).width;
      rayitas(W / 2 + wu / 2 + ts * .12, b1 + (lineas.length - 1) * paso - cap / 2, ts * .42, 1);
      // estela punteada + avión arriba a la derecha
      const ax = Math.min(W - 70, W / 2 + wl / 2 + ts * .15), ay = y - ts * .05;
      ctx.save(); ctx.setLineDash([ts * .06, ts * .05]); ctx.lineWidth = Math.max(2, ts * .018); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W / 2 - ts * .6, y + ts * .12); ctx.bezierCurveTo(W / 2 - ts * .3, y - ts * .35, ax - ts * .9, y + ts * .25, ax - ts * .3, ay); ctx.stroke(); ctx.restore();
      avionLleno(ax, ay - ts * .02, ts * .42, Math.PI / 3.2);
      y = b1 + (lineas.length - 1) * paso + ts * .2 + L.gap;
    }

    // 3. Píldora azul con calendario y la fecha
    const fecha = v('fecha').trim().toUpperCase();
    if (fecha && h.on('showFecha')) {
      const fs = fitFont(fecha, 800, L.pillFs, MO, 600); ctx.font = font(800, fs);
      const tw = ctx.measureText(fecha).width, ic = L.pillH * .5, pw = tw + ic + L.pillH * 1.25, px = W / 2 - pw / 2;
      sombra(true, 18, .3); rr(px, y, pw, L.pillH, L.pillH / 2); ctx.fillStyle = gradAzul(px, y, px, y + L.pillH); ctx.fill(); sombra(false);
      calendario(px + L.pillH * .45 + ic / 2 - 4, y + L.pillH / 2 + 2, ic, BLANCO);
      const sx = px + L.pillH * .45 + ic + L.pillH * .18; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(sx, y + L.pillH * .26, 3, L.pillH * .48);
      ctx.fillStyle = BLANCO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(fecha, sx + L.pillH * .22, y + L.pillH / 2 + 2); ctx.textBaseline = 'alphabetic';
      y += L.pillH + L.gap * .6;
    }

    // 4. Tarjeta blanca de precio: un precio (con la aclaración al costado) o dos precios con etiqueta
    const MON = { usd: 'USD', ars: '$', $: '$', eur: '€' }, mon = MON[v('moneda')] ?? v('moneda').toUpperCase();
    const precio = v('precio').trim(), precio2 = v('precio2').trim(), base = v('base').trim().toUpperCase();
    const pt = p => (mon ? mon + ' ' : '') + p;
    if (precio) {
      const ch = L.cardH;
      if (!precio2) {
        // "USD 990 | POR PERSONA / EN BASE DOBLE"
        const partes = (() => { const ws = base.split(/\s+/); if (ws.length < 3) return [base]; let m = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '); ctx.font = font(800, 10); const d = Math.abs(ctx.measureText(a).width - ctx.measureText(b).width); if (!m || d < m.d) m = { d, l: [a, b] }; } return m.l; })();
        let ps = L.precioFs, bs = ch * .2; ctx.font = font(700, ps, FR); let pw = ctx.measureText(pt(precio)).width;
        ctx.font = font(800, bs); let bw = base ? Math.max(...partes.map(l => ctx.measureText(l).width)) : 0;
        const gapD = ch * .34, maxIn = L.cardW - ch * .5;
        const tot = pw + (base ? gapD * 2 + bw : 0); if (tot > maxIn) { const k = maxIn / tot; ps *= k; bs *= k; pw *= k; bw *= k; }
        const cw = pw + (base ? gapD * 2 + bw : 0) + ch * .5, cx = W / 2 - cw / 2;
        sombra(true, 30, .25); rr(cx, y, cw, ch, ch * .3); ctx.fillStyle = BLANCO; ctx.fill(); sombra(false);
        ctx.font = font(700, ps, FR); const pc = ctx.measureText('9').actualBoundingBoxAscent, yb = y + ch / 2 + pc / 2;
        ctx.fillStyle = gradAzul(0, yb - pc, 0, yb); ctx.textAlign = 'left'; ctx.fillText(pt(precio), cx + ch * .25, yb);
        if (base) {
          const dx = cx + ch * .25 + pw + gapD; ctx.fillStyle = NAVY; ctx.fillRect(dx - 2, y + ch * .2, 4, ch * .6);
          ctx.font = font(800, bs); const lead = bs * 1.2, y0 = y + ch / 2 - (partes.length * lead) / 2 + bs * .85;
          partes.forEach((l, i) => ctx.fillText(l, dx + gapD * .9, y0 + i * lead));
        }
      } else {
        // Dos columnas: etiqueta / precio / aclaración
        const cols = [[v('etiqueta1').trim().toUpperCase(), precio], [v('etiqueta2').trim().toUpperCase(), precio2]];
        let ps = L.precioFs * .78; ctx.font = font(700, ps, FR);
        let colW = Math.max(...cols.map(c => ctx.measureText(pt(c[1])).width));
        const maxCol = (L.cardW - 120) / 2; if (colW > maxCol) { ps *= maxCol / colW; colW = maxCol; }
        const bs = ch * .13; ctx.font = font(700, bs); const bw = base ? ctx.measureText(base).width : 0;
        const bsk = bw > colW + 30 ? (colW + 30) / bw : 1;
        const cw = Math.max(colW, bw * bsk) * 2 + 120, cx = W / 2 - cw / 2, chh = ch * 1.12;
        sombra(true, 30, .25); rr(cx, y, cw, chh, ch * .3); ctx.fillStyle = BLANCO; ctx.fill(); sombra(false);
        ctx.fillStyle = NAVY; ctx.fillRect(W / 2 - 2, y + chh * .18, 4, chh * .64);
        ctx.textAlign = 'center';
        cols.forEach(([et, p], i) => {
          const mx = W / 2 + (i ? 1 : -1) * cw / 4 + (i ? -10 : 10);
          ctx.font = font(800, ch * .14); ctx.fillStyle = NAVY; if (et) ctx.fillText(et, mx, y + chh * .24);
          ctx.font = font(700, ps, FR); const pc = ctx.measureText('9').actualBoundingBoxAscent, yb = y + chh * .3 + pc;
          ctx.fillStyle = gradAzul(0, yb - pc, 0, yb); ctx.fillText(pt(p), mx, yb);
          if (base) { ctx.font = font(700, bs * bsk); ctx.fillStyle = NAVY; ctx.fillText(base, mx, y + chh * .9); }
        });
        y += chh - ch;
      }
      y += ch + L.gap * .7;
    }

    // 5. Salidas desde (píldora azul oscuro, opcional)
    const salidas = v('salidas').trim().toUpperCase();
    if (salidas) {
      const sh = L.pillH * .82, f1 = sh * .32, f2 = sh * .4; ctx.font = font(500, f1); const w1 = ctx.measureText('SALIDAS DESDE').width;
      ctx.font = font(800, f2); let w2 = ctx.measureText(salidas).width; const k = Math.min(1, (L.cardW - 160 - w1) / w2); w2 *= k;
      const pw = sh * 1.1 + w1 + sh * .3 + w2 + sh * .6, px = W / 2 - pw / 2;
      sombra(true, 16, .3); rr(px, y, pw, sh, sh / 2); ctx.fillStyle = NAVY2; ctx.fill(); sombra(false);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(80,170,255,.8)'; ctx.stroke();
      pin(px + sh * .55, y + sh / 2, sh * .55, BLANCO);
      ctx.fillStyle = BLANCO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = font(500, f1); ctx.fillText('SALIDAS DESDE', px + sh * 1.1, y + sh / 2 + 1);
      ctx.font = font(800, f2 * k); ctx.fillText(salidas, px + sh * 1.1 + w1 + sh * .3, y + sh / 2 + 1); ctx.textBaseline = 'alphabetic';
    }

    // 6. Abajo: logo, botón e "INCLUYE" (de abajo hacia arriba)
    const lg = h.img.logo, lh = L.logoW * lg.height / lg.width;
    const cta = v('cta').trim().toUpperCase(), conCta = cta && h.on('showCta');
    let techo;
    if (cuadrado) {
      ctx.save(); sombra(true, 14, .35); ctx.drawImage(lg, W - 50 - L.logoW, L.bottom - lh - 6, L.logoW, lh); ctx.restore();
      techo = L.bottom - Math.max(lh, conCta ? L.ctaH : 0) - L.gap * 1.6;
    } else {
      ctx.save(); sombra(true, 14, .35); ctx.drawImage(lg, W / 2 - L.logoW / 2, L.bottom - lh, L.logoW, lh); ctx.restore();
      techo = L.bottom - lh - L.gap * 1.6;
    }
    if (conCta) {
      const ch = L.ctaH, fs = fitFont(cta, 700, L.ctaFs, MO, cuadrado ? 330 : 520); ctx.font = font(700, fs);
      const cw = ch * 1.05 + ctx.measureText(cta).width + ch * .7, cx = cuadrado ? 76 : W / 2 - cw / 2, cy = cuadrado ? L.bottom - ch - 10 : techo - ch;
      sombra(true, 20, .35); rr(cx, cy, cw, ch, ch / 2); ctx.fillStyle = gradAzul(cx, cy, cx, cy + ch); ctx.fill(); sombra(false);
      ctx.beginPath(); ctx.arc(cx + ch / 2, cy + ch / 2, ch * .36, 0, 7); ctx.fillStyle = BLANCO; ctx.fill();
      ctx.strokeStyle = AZUL2; ctx.lineWidth = ch * .06; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const ax = cx + ch / 2, ay = cy + ch / 2, s = ch * .17;
      ctx.beginPath(); ctx.moveTo(ax - s, ay); ctx.lineTo(ax + s, ay); ctx.moveTo(ax + s * .2, ay - s * .8); ctx.lineTo(ax + s, ay); ctx.lineTo(ax + s * .2, ay + s * .8); ctx.stroke();
      ctx.fillStyle = BLANCO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(cta, cx + ch * 1.05, cy + ch / 2 + 2); ctx.textBaseline = 'alphabetic';
      rayitas(cx + ch * .1, cy + ch * .05, ch * .45, -1);
      if (!cuadrado) techo = cy - L.gap * 1.6;
    }
    const crudo = v('incluye').trim();
    const items = crudo ? crudo.split(crudo.includes('\n') ? /\n/ : /\s+[-–|·]\s+|\s*\/\s*|,\s*/).map(x => x.trim()).filter(Boolean).slice(0, 5) : [];
    if (items.length) {
      const n = items.length, ih = L.incH, colW = Math.min(cuadrado ? 190 : 210, (L.incW - 40) / n), cw = colW * n + 40, cx = W / 2 - cw / 2, cy = techo - ih;
      sombra(true, 26, .25); rr(cx, cy, cw, ih, ih * .26); ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.fill(); sombra(false);
      const partir = (t, maxW) => {
        const ws = t.split(/\s+/); if (ws.length < 2 || ctx.measureText(t).width <= maxW) return [t];
        let m = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), d = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!m || d < m.d) m = { d, l: [a, b] }; }
        return m.l;
      };
      let fs = L.incFs * (n >= 5 ? .88 : 1);
      for (; fs > 12; fs--) { ctx.font = font(700, fs); if (items.every(t => Math.max(...partir(t, colW - 16).map(l => ctx.measureText(l).width)) <= colW - 10)) break; }
      const is = ih * .36;
      items.forEach((t, i) => {
        const mx = cx + 20 + colW * (i + .5);
        ICON[iconoDe(t)](mx, cy + ih * .32, is);
        ctx.font = font(700, fs); ctx.fillStyle = NAVY; ctx.textAlign = 'center';
        const ls = partir(t, colW - 16), y0 = cy + ih * .72 - (ls.length - 1) * fs * .55;
        ls.forEach((l, j) => ctx.fillText(l, mx, y0 + j * fs * 1.1 + fs * .3));
        if (i) { ctx.fillStyle = AZUL2; ctx.fillRect(cx + 20 + colW * i - 1.5, cy + ih * .2, 3, ih * .6); }
      });
      // etiqueta "INCLUYE" pisando el borde de arriba
      const eh = ih * .3, ef = eh * .58; ctx.font = font(800, ef); const ew = ctx.measureText('I N C L U Y E').width + eh * 1.6;
      rr(W / 2 - ew / 2, cy - eh * .62, ew, eh, eh / 2); ctx.fillStyle = gradAzul(0, cy - eh, 0, cy); ctx.fill();
      ctx.fillStyle = BLANCO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('I N C L U Y E', W / 2, cy - eh * .62 + eh / 2 + 1); ctx.textBaseline = 'alphabetic';
    }
  }
};
