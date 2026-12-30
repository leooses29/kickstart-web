/* Plantilla de flyer de Hollitrips (dic 2026), de su flyer de Perú y su manual de marca (KEY_VISUAL_holitrips.pdf).
   Historia 1080×1920 y cuadrado 1080×1080. Estructura: logo blanco arriba, foto a pantalla completa, destino gigante en
   blanco apoyado sobre una franja ondulada verde (la del flyer, por defecto) o naranja (la del manual), a elección con dos botones; servicios con íconos
   de línea blancos y separadores, "Reservá Hoy!" en letra manuscrita (Photographer Script) | "DESDE" + precio grande.
   Tipografías: D-DIN y Photographer Script (las del manual, que pasó la agencia) y Montserrat para destino y precio.
   Colores del manual: naranja #E66C15 y verde #459D00. Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer-hollitrips',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'HT DIN', weight: 400, file: 'ddin-400.woff2' },
    { family: 'HT Script', weight: 400, file: 'photographer-script.woff2' },
    ...[600, 700, 800].map(w => ({ family: 'HT Montserrat', weight: w, file: `montserrat-${w}.woff2` }))
  ],
  imagenes: { logo: 'logo-blanco.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Paquete', campos: [
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 2, max: 20, lineas: 2, hint: 'Corto. Máximo 2 líneas (Enter = salto de línea). Va en mayúsculas.', valor: 'Perú' },
      { id: 'fecha', label: 'Fecha / salida (opcional)', max: 24, hint: 'Ej: Salidas en marzo. Va arriba del destino. Vacío = no sale.', valor: '' },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 3, max: 90, hint: 'Hasta 6 ítems cortos, uno por línea o separados por guiones. El ícono se elige solo (aéreos, traslados, noches/hotel, desayuno, excursiones, asistencia).', valor: 'Aéreos\nTraslados\n10 Noches\nDesayuno\nExcursiones\nAsistencia' },
      { id: 'cta', label: 'Frase manuscrita', max: 18, hint: 'Va en letra manuscrita a la izquierda del precio. Ej: Reservá Hoy!', valor: 'Reservá Hoy!' },
      { id: 'showCta', label: 'Mostrar frase manuscrita', tipo: 'check', valor: true }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'desde', label: 'Texto de arriba', max: 10, valor: 'Desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true, hint: 'Va chica, al lado de "DESDE".' },
      { id: 'precio', label: 'Precio', max: 8, hint: 'Solo el número. Si hay varios, el más bajo.', valor: '1860' },
      { id: 'base', label: 'Aclaración', max: 32, valor: 'Por persona en base doble' }
    ]},
    { titulo: 'Estilo', campos: [
      { id: 'franja', label: 'Color de la franja', tipo: 'botones', opciones: ['Verde', 'Naranja'], valor: 'Verde' }
    ]}
  ],
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', cta: 'cta', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.6, max: 1.3, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura de la franja', hint: 'más a la derecha = más abajo (se ve más foto)', min: -200, max: 120, step: 1, valor: 0 },
    { id: 'sombra', label: 'Sombra arriba (logo)', hint: 'para fotos con el cielo muy claro', min: 0, max: 1, step: 0.01, valor: 0.3 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, v = h.v, cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed';
    const DIN = "'HT DIN'", SC = "'HT Script'", MO = "'HT Montserrat'", BLANCO = '#FFFFFF';
        const franja = v('franja');
    const L = cuadrado
      ? { logoW: 300, logoY: 36, top: 640, destMax: 190, destW: 860, svcGap: 78, svcIc: 44, svcFs: 21, rowY: 958, precioFs: 120, scFs: 104, baseFs: 17 }
      : feed
      ? { logoW: 345, logoY: 46, top: 850, destMax: 222, destW: 880, svcGap: 104, svcIc: 54, svcFs: 25, rowY: 1186, precioFs: 156, scFs: 134, baseFs: 21 }
      : { logoW: 400, logoY: 70, top: 1220, destMax: 250, destW: 900, svcGap: 130, svcIc: 62, svcFs: 28, rowY: 1660, precioFs: 190, scFs: 160, baseFs: 24 };
    const font = (w, s, f) => `${w} ${s}px ${f}`;
    const sombra = (on, blur, a, oy) => { ctx.shadowColor = on ? `rgba(0,25,15,${a ?? .35})` : 'transparent'; ctx.shadowBlur = on ? (blur ?? 20) : 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = on ? (oy ?? 3) : 0; };
    const anchoEsp = (t, sp) => [...t].reduce((a, c) => a + ctx.measureText(c).width, 0) + sp * Math.max(0, [...t].length - 1);
    const espaciado = (t, x, y, sp, align) => {
      const total = anchoEsp(t, sp); let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
      const prev = ctx.textAlign; ctx.textAlign = 'left';
      for (const c of t) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + sp; }
      ctx.textAlign = prev; return total;
    };

    // Íconos blancos de línea en un cuadro de lado s centrado en (x, y)
    const lin = s => { ctx.lineWidth = Math.max(2, s * .065); ctx.strokeStyle = BLANCO; ctx.fillStyle = BLANCO; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
    const rr = (x, y, w, hh, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, hh, r); };
    const ICON = {
      avion(x, y, s) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); const k = s / 2; lin(s);
        ctx.beginPath();
        ctx.moveTo(0, -k * .95); ctx.quadraticCurveTo(k * .15, -k * .85, k * .15, -k * .55); ctx.lineTo(k * .15, -k * .18);
        ctx.lineTo(k * .9, k * .22); ctx.lineTo(k * .9, k * .38); ctx.lineTo(k * .15, k * .16); ctx.lineTo(k * .12, k * .6);
        ctx.lineTo(k * .34, k * .78); ctx.lineTo(k * .34, k * .9); ctx.lineTo(0, k * .8); ctx.lineTo(-k * .34, k * .9); ctx.lineTo(-k * .34, k * .78);
        ctx.lineTo(-k * .12, k * .6); ctx.lineTo(-k * .15, k * .16); ctx.lineTo(-k * .9, k * .38); ctx.lineTo(-k * .9, k * .22); ctx.lineTo(-k * .15, -k * .18);
        ctx.lineTo(-k * .15, -k * .55); ctx.quadraticCurveTo(-k * .15, -k * .85, 0, -k * .95); ctx.closePath(); ctx.stroke(); ctx.restore();
      },
      bus(x, y, s) {
        const w = s * .62, hh = s * .82, x0 = x - w / 2, y0 = y - hh / 2; lin(s);
        rr(x0, y0, w, hh * .84, s * .13); ctx.stroke();
        rr(x0 + w * .16, y0 + hh * .16, w * .68, hh * .3, s * .04); ctx.stroke();
        [x0 + w * .26, x0 + w * .74].forEach(cx => { ctx.beginPath(); ctx.arc(cx, y0 + hh * .64, s * .045, 0, 7); ctx.fill(); });
        [x0 + w * .22, x0 + w * .78].forEach(cx => { ctx.beginPath(); ctx.moveTo(cx, y0 + hh * .86); ctx.lineTo(cx, y0 + hh); ctx.stroke(); });
      },
      cama(x, y, s) {
        const w = s * .9, x0 = x - w / 2, y0 = y - s * .28; lin(s);
        ctx.beginPath(); ctx.moveTo(x0, y0 - s * .05); ctx.lineTo(x0, y0 + s * .6); ctx.stroke();
        rr(x0 + s * .08, y0 + s * .08, s * .22, s * .14, s * .05); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 + s * .34, y0 + s * .22); ctx.lineTo(x0 + s * .34, y0 + s * .08); ctx.lineTo(x0 + w - s * .06, y0 + s * .08); ctx.quadraticCurveTo(x0 + w, y0 + s * .08, x0 + w, y0 + s * .2); ctx.lineTo(x0 + w, y0 + s * .6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, y0 + s * .32); ctx.lineTo(x0 + w, y0 + s * .32); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, y0 + s * .46); ctx.lineTo(x0 + w, y0 + s * .46); ctx.stroke();
      },
      taza(x, y, s) {
        lin(s); const w = s * .52, x0 = x - s * .34, y0 = y - s * .08;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.lineTo(x0 + w * .92, y0 + s * .32); ctx.quadraticCurveTo(x0 + w * .85, y0 + s * .4, x0 + w * .7, y0 + s * .4);
        ctx.lineTo(x0 + w * .3, y0 + s * .4); ctx.quadraticCurveTo(x0 + w * .15, y0 + s * .4, x0 + w * .08, y0 + s * .32); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x0 + w + s * .02, y0 + s * .13, s * .1, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 - s * .1, y0 + s * .5); ctx.lineTo(x0 + w + s * .14, y0 + s * .5); ctx.stroke();
        [.25, .5, .75].forEach(a => { const cx = x0 + w * a; ctx.beginPath(); ctx.moveTo(cx, y0 - s * .1); ctx.quadraticCurveTo(cx + s * .06, y0 - s * .2, cx, y0 - s * .3); ctx.stroke(); });
      },
      camara(x, y, s) {
        lin(s); rr(x - s * .44, y - s * .24, s * .88, s * .6, s * .1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - s * .18, y - s * .24); ctx.lineTo(x - s * .1, y - s * .36); ctx.lineTo(x + s * .1, y - s * .36); ctx.lineTo(x + s * .18, y - s * .24); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y + s * .06, s * .17, 0, 7); ctx.stroke();
      },
      escudo(x, y, s) {
        const k = s * .44; lin(s);
        ctx.beginPath(); ctx.moveTo(x, y - k); ctx.lineTo(x + k * .85, y - k * .65); ctx.lineTo(x + k * .8, y + k * .05);
        ctx.quadraticCurveTo(x + k * .65, y + k * .7, x, y + k); ctx.quadraticCurveTo(x - k * .65, y + k * .7, x - k * .8, y + k * .05); ctx.lineTo(x - k * .85, y - k * .65); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - k * .35, y); ctx.lineTo(x - k * .08, y + k * .27); ctx.lineTo(x + k * .38, y - k * .22); ctx.stroke();
      },
      check(x, y, s) {
        lin(s); ctx.beginPath(); ctx.arc(x, y, s * .4, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - s * .18, y + s * .01); ctx.lineTo(x - s * .05, y + s * .14); ctx.lineTo(x + s * .2, y - s * .13); ctx.stroke();
      }
    };
    const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const iconoDe = t => {
      const n = norm(t);
      if (/vuelo|aere|avion|pasaje/.test(n)) return 'avion';
      if (/trasl|transfer|bus|micro/.test(n)) return 'bus';
      if (/desay|comida|pension|all inclusive|todo incluido|cena|almuerzo|bebida/.test(n)) return 'taza';
      if (/hotel|pousada|posada|aloj|resort|cabana|hosteria|noche/.test(n)) return 'cama';
      if (/excurs|paseo|tour|visita|city|entrada/.test(n)) return 'camara';
      if (/asist|seguro|medic/.test(n)) return 'escudo';
      return 'check';
    };

    // 1. Foto + sombra arriba para el logo
    h.fondo();
    const sb = h.n('sombra');
    if (sb > 0) { const g = ctx.createLinearGradient(0, 0, 0, H * .25); g.addColorStop(0, `rgba(0,20,40,${.6 * sb})`); g.addColorStop(1, 'rgba(0,20,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .25); }

    // 2. Logo blanco arriba
    const lg = h.img.logo, lh = L.logoW * lg.height / lg.width;
    ctx.save(); sombra(true, 18, .35); ctx.drawImage(lg, W / 2 - L.logoW / 2, L.logoY, L.logoW, lh); ctx.restore();

    // 3. Franja ondulada de abajo
    const top = L.top + h.n('altura') * (cuadrado ? .6 : feed ? .75 : 1);
    const ola = () => { ctx.beginPath(); ctx.moveTo(0, top + 6); ctx.bezierCurveTo(W * .3, top + 80, W * .62, top + 30, W, top - 70); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); };
    // sombra suave que sube desde la franja sobre la foto
    const gs = ctx.createLinearGradient(0, top - 260, 0, top + 40); gs.addColorStop(0, 'rgba(1,40,26,0)'); gs.addColorStop(1, 'rgba(1,40,26,.55)'); ctx.fillStyle = gs; ctx.fillRect(0, top - 260, W, 300);
    // Verde (el del flyer, por defecto) o naranja (el del manual), elegido con los botones
    const naranja = franja === 'Naranja';
    const relleno = ctx.createLinearGradient(0, top, 0, H);
    relleno.addColorStop(0, naranja ? '#EE7A22' : '#014430'); relleno.addColorStop(1, naranja ? '#D9620F' : '#013926');
    ola(); ctx.fillStyle = relleno; ctx.fill();
    // línea ondulada de abajo (detalle del flyer)
    ctx.save(); ctx.globalAlpha = .55; const gl = ctx.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, 'rgba(120,220,170,0)'); gl.addColorStop(.5, 'rgba(120,220,170,.9)'); gl.addColorStop(1, 'rgba(120,220,170,.2)');
    ctx.strokeStyle = gl; ctx.lineWidth = cuadrado ? 4 : 6; ctx.beginPath(); ctx.moveTo(0, H - (cuadrado || feed ? 26 : 70)); ctx.bezierCurveTo(W * .3, H - (cuadrado || feed ? 60 : 130), W * .6, H - (cuadrado || feed ? 10 : 40), W, H - (cuadrado || feed ? 50 : 120)); ctx.stroke(); ctx.restore();

    // 4. Destino gigante apoyado sobre la franja (+ fecha opcional arriba)
    const lineas = v('destino').split('\n').map(x => x.trim().toUpperCase()).filter(Boolean).slice(0, 2);
    if (lineas.length) {
      const kd = h.n('tamDestino') || 1, base0 = L.destMax * kd * (lineas.length > 1 ? .75 : 1);
      let ds = base0; ctx.font = font(800, ds, MO);
      const mw = Math.max(...lineas.map(l => ctx.measureText(l).width)); if (mw > L.destW) ds *= L.destW / mw;
      h.aviso('destino', ds < base0 - .5 ? 'El destino es largo: se achicó para que entre.' : '');
      ctx.font = font(800, ds, MO); const cap = ctx.measureText('H').actualBoundingBoxAscent, paso = cap * 1.12;
      const bl = top + (cuadrado ? 18 : 26);   // la última línea pisa el borde de la franja
      ctx.textAlign = 'center'; sombra(true, 30, .4, 4); ctx.fillStyle = BLANCO;
      lineas.forEach((l, i) => ctx.fillText(l, W / 2, bl - (lineas.length - 1 - i) * paso));
      sombra(false);
      const fecha = v('fecha').trim().toUpperCase();
      if (fecha) {
        const yF = bl - (lineas.length - 1) * paso - cap - (cuadrado ? 24 : 34);
        let fs = cuadrado ? 26 : 34; ctx.font = font(400, fs, DIN); let sp = fs * .35, tw = anchoEsp(fecha, sp);
        if (tw > W - 200) { const k = (W - 200) / tw; fs *= k; sp *= k; ctx.font = font(400, fs, DIN); }
        ctx.fillStyle = BLANCO; sombra(true, 14, .6); espaciado(fecha, W / 2, yF, sp, 'center'); sombra(false);
      }
    }

    // 5. Servicios: íconos de línea blancos + texto, con separadores
    const crudo = v('incluye').trim();
    const items = crudo ? crudo.split(crudo.includes('\n') ? /\n/ : /\s+[-–|·]\s+|\s*\/\s*|,\s*/).map(x => x.trim()).filter(Boolean).slice(0, 6) : [];
    const yS = top + L.svcGap + (cuadrado ? 10 : feed ? 20 : 30);
    if (items.length) {
      const n = items.length, disp = W - 100, colW = Math.min(cuadrado ? 200 : 240, disp / n), x0 = W / 2 - colW * n / 2;
      let fs = L.svcFs; ctx.font = font(400, fs, DIN);
      while (fs > 13 && items.some(t => ctx.measureText(t).width > colW - 14)) { fs--; ctx.font = font(400, fs, DIN); }
      items.forEach((t, i) => {
        const cx = x0 + colW * (i + .5);
        ICON[iconoDe(t)](cx, yS, L.svcIc);
        ctx.font = font(400, fs, DIN); ctx.fillStyle = BLANCO; ctx.textAlign = 'center'; ctx.fillText(t, cx, yS + L.svcIc * .55 + fs * 1.15);
        if (i) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x0 + colW * i - 1, yS - L.svcIc * .55, 2, L.svcIc * 1.25 + fs); }
      });
    }

    // 6. Abajo: frase manuscrita | DESDE + precio + aclaración
    const precio = v('precio').trim(), cta = v('cta').trim(), conCta = cta && h.on('showCta');
    const MON = { usd: 'USD', ars: '$', $: '$', eur: '€' }, mon = MON[v('moneda')] ?? v('moneda').toUpperCase();
    const yR = L.rowY + Math.max(0, h.n('altura')) * (cuadrado ? .3 : .4);
    const xDiv = conCta ? W * .42 : -1;
    if (conCta) {
      // hasta 2 líneas: la primera palabra arriba, el resto abajo y corrido a la derecha, inclinado como el flyer
      const ws = cta.split(/\s+/), l1 = ws.length > 1 ? ws.slice(0, Math.ceil(ws.length / 2)).join(' ') : cta, l2 = ws.length > 1 ? ws.slice(Math.ceil(ws.length / 2)).join(' ') : '';
      let fs = L.scFs; ctx.font = font(400, fs, SC);
      const maxW = xDiv - 70; const mw = Math.max(ctx.measureText(l1).width, l2 ? ctx.measureText(l2).width + fs * .5 : 0); if (mw > maxW) fs *= maxW / mw;
      ctx.save(); ctx.translate(xDiv / 2 + 10, yR); ctx.rotate(-8 * Math.PI / 180);
      ctx.font = font(400, fs, SC); ctx.fillStyle = BLANCO; ctx.textAlign = 'center'; sombra(true, 10, .3);
      if (l2) { ctx.fillText(l1, -fs * .2, -fs * .15); ctx.fillText(l2, fs * .35, fs * .6); } else ctx.fillText(l1, 0, fs * .3);
      ctx.restore(); sombra(false);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(xDiv - 1.5, yR - L.precioFs * .62, 3, L.precioFs * 1.18);
    }
    if (precio) {
      const cx = conCta ? (xDiv + W - 40) / 2 + 10 : W / 2, maxW = conCta ? W - xDiv - 90 : W - 160;
      let ps = L.precioFs; ctx.font = font(800, ps, MO); const pw = ctx.measureText(precio).width; if (pw > maxW) ps *= maxW / pw;
      ctx.font = font(800, ps, MO); const pc = ctx.measureText('8').actualBoundingBoxAscent, yb = yR + pc * .42;
      ctx.fillStyle = BLANCO; ctx.textAlign = 'center'; sombra(true, 16, .3); ctx.fillText(precio, cx, yb); sombra(false);
      const desde = [v('desde').trim().toUpperCase(), mon].filter(Boolean).join(' ');
      if (desde) { ctx.font = font(400, L.baseFs * 1.25, DIN); ctx.fillStyle = BLANCO; espaciado(desde, cx, yb - pc - L.baseFs * .9, L.baseFs * .4, 'center'); }
      const base = v('base').trim().toUpperCase();
      if (base) {
        let fs = L.baseFs; ctx.font = font(400, fs, DIN); let sp = fs * .18, tw = anchoEsp(base, sp);
        if (tw > maxW + 40) { const k = (maxW + 40) / tw; fs *= k; sp *= k; ctx.font = font(400, fs, DIN); }
        espaciado(base, cx, yb + fs * 1.7, sp, 'center');
      }
    }
  }
};
