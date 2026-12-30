/* Plantilla de flyer de Planisferio Villa María (dic 2026), de sus flyers de Búzios (feed y "buzios_1099_story").
   Historia 1080×1920, feed 4:5 para anuncios (1080×1350, sale en 1440×1800) y cuadrado 1080×1080. Estructura: salidas en una píldora con borde blanco, destino gigante en
   Montserrat Black con degradé blanco → celeste, frase en un zócalo azul arriba del precio, tarjeta blanca de
   precio pegada a la izquierda, servicios en círculos blancos con íconos azules y el logo sobre un degradé blanco abajo.
   Tipografía: Montserrat (Google Fonts, gratis), cargada como .woff2.
   El logo (logo-azul.png) se recortó del flyer: si la agencia pasa el original en PNG o SVG, reemplazarlo con el mismo nombre.
   Sucursal Uruguay (dic 2026): el botón "Logo de la sucursal" cambia al logo-uy-azul.png; la moneda uyu sale como $U.
   Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer-planisferio-vm',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [400, 500, 600, 700, 800, 900].map(w => ({ family: 'PVM Montserrat', weight: w, file: `montserrat-${w}.woff2` })),
  imagenes: { logo: 'logo-azul.png', logoUY: 'logo-uy-azul.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Sucursal', campos: [
      { id: 'sucursal', label: 'Logo de la sucursal', tipo: 'botones', opciones: ['Villa María', 'Uruguay'], valor: 'Villa María' }
    ]},
    { titulo: 'Paquete', campos: [
      { id: 'prefijo', label: 'Texto antes de la fecha', max: 14, hint: 'Ej: Salidas en · Salida el. Vacío = solo la fecha.', valor: 'Salidas en', medio: true },
      { id: 'fecha', label: 'Fecha', max: 22, hint: 'Ej: Enero 2026 · 14 de marzo', valor: 'Enero 2026', medio: true },
      { id: 'showFecha', label: 'Mostrar fecha', tipo: 'check', valor: true },
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 3, max: 44, lineas: 3, hint: 'Hasta 3 líneas (Enter = salto de línea). Para dos destinos largos, uno por línea: Maragogi + / Porto de Galinhas. Se achica solo para que entre.', valor: 'Búzios' },
      { id: 'frase', label: 'Frase arriba del precio (opcional)', max: 34, hint: 'Sale en un zócalo azul. Ej: Señas con el 20% · Playas, encanto y pura vibra. Vacía = no sale.', valor: 'Playas, encanto y pura vibra' },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 3, max: 70, hint: 'Hasta 4 ítems cortos, uno por línea o separados por guiones. El ícono se elige solo (aéreos, traslados, hotel, desayuno, asistencia).', valor: 'Aéreos\nTraslados\n7 noches con desayuno' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'desde', label: 'Texto chico', max: 10, valor: 'Desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur', 'uyu'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 9, hint: 'Solo el número (con punto de miles si querés: 1.150).', valor: '1.150' },
      { id: 'base', label: 'Aclaración', max: 30, valor: 'Por persona - base doble' }
    ]}
  ],
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.6, max: 1.3, step: 0.01, valor: 1 },
    { id: 'tamPrecio', label: 'Tamaño del precio', hint: 'agranda o achica toda la tarjeta de precio', min: 0.6, max: 1.4, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura de la tarjeta de precio', hint: 'se mueve por toda la imagen: más a la derecha = más abajo', min: -700, max: 900, step: 1, valor: 60 },
    { id: 'bloqueAbajo', label: 'Altura de servicios y logo', hint: 'más a la izquierda = más arriba', min: -350, max: 120, step: 1, valor: 0 },
    { id: 'sombra', label: 'Sombra detrás del texto de arriba', hint: 'para fotos claras (cielo muy blanco)', min: 0, max: 1, step: 0.01, valor: 0.25 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, v = h.v, cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed', F = "'PVM Montserrat'";
    const AZUL = '#0857B8', AZUL2 = '#0A3F8F', CELESTE = '#33C3F0', BLANCO = '#FFFFFF';
    const L = cuadrado
      ? { pillY: 76, pillH: 46, pillFs: 23, preY: 56, destTop: 162, destMax: 178, destW: 760, fraseFs: 22, cardY: 630, cardH: 165, cardFs: 108, svcCy: 852, svcD: 82, svcFs: 22, fadeY: 760, logoW: 360, logoCy: 1010 }
      : feed
      ? { pillY: 72, pillH: 54, pillFs: 25, preY: 0, destTop: 158, destMax: 250, destW: 900, fraseFs: 26, cardY: 755, cardH: 186, cardFs: 121, svcCy: 1072, svcD: 94, svcFs: 26, fadeY: 900, logoW: 420, logoCy: 1262 }
      : { pillY: 212, pillH: 58, pillFs: 26, preY: 0, destTop: 310, destMax: 300, destW: 900, fraseFs: 29, cardY: 786, cardH: 198, cardFs: 128, svcCy: 1480, svcD: 102, svcFs: 28, fadeY: 1220, logoW: 470, logoCy: 1680 };
    // Servicios + logo + degradé blanco se mueven juntos con el ajuste "Altura de servicios y logo"
    { const k = h.n('bloqueAbajo') * (cuadrado ? .5 : feed ? .6 : 1); L.svcCy += k; L.logoCy += k; L.fadeY += k; }
    // Zócalo azul de la frase: pegado a la izquierda, justo arriba de la tarjeta de precio
    const frase = v('frase').trim().toUpperCase(), Z = cuadrado ? { fs: 34, h: 66, sep: 12 } : feed ? { fs: 45, h: 88, sep: 14 } : { fs: 50, h: 98, sep: 16 };
    const font = (w, s) => `${w} ${s}px ${F}`;
    const rr = (x, y, w, hh, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, hh, r); };
    const sombra = (on, blur, a, col) => { ctx.shadowColor = on ? `rgba(${col || '4,30,70'},${a ?? .3})` : 'transparent'; ctx.shadowBlur = on ? (blur ?? 20) : 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = on ? 3 : 0; };
    const anchoEsp = (t, sp) => [...t].reduce((a, c) => a + ctx.measureText(c).width, 0) + sp * Math.max(0, [...t].length - 1);
    const espaciado = (t, x, y, sp, align) => {
      const total = anchoEsp(t, sp); let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
      const prev = ctx.textAlign; ctx.textAlign = 'left';
      for (const c of t) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + sp; }
      ctx.textAlign = prev; return total;
    };

    // Íconos azules dibujados en un cuadro de lado s centrado en (x, y). FG = color del ícono, BG = color del círculo.
    const FG = AZUL, BG = BLANCO;
    const ICON = {
      avion(x, y, s) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); const k = s / 2; ctx.fillStyle = FG;
        ctx.beginPath();
        ctx.moveTo(0, -k * .95); ctx.quadraticCurveTo(k * .13, -k * .85, k * .13, -k * .55); ctx.lineTo(k * .13, -k * .18);
        ctx.lineTo(k * .9, k * .22); ctx.lineTo(k * .9, k * .38); ctx.lineTo(k * .13, k * .16); ctx.lineTo(k * .1, k * .6);
        ctx.lineTo(k * .34, k * .78); ctx.lineTo(k * .34, k * .9); ctx.lineTo(0, k * .8); ctx.lineTo(-k * .34, k * .9); ctx.lineTo(-k * .34, k * .78);
        ctx.lineTo(-k * .1, k * .6); ctx.lineTo(-k * .13, k * .16); ctx.lineTo(-k * .9, k * .38); ctx.lineTo(-k * .9, k * .22); ctx.lineTo(-k * .13, -k * .18);
        ctx.lineTo(-k * .13, -k * .55); ctx.quadraticCurveTo(-k * .13, -k * .85, 0, -k * .95); ctx.closePath(); ctx.fill(); ctx.restore();
      },
      bus(x, y, s) {
        const w = s * .7, hh = s * .78, x0 = x - w / 2, y0 = y - hh / 2;
        ctx.lineWidth = s * .08; ctx.strokeStyle = FG; ctx.fillStyle = FG; ctx.lineJoin = 'round';
        rr(x0, y0, w, hh * .84, s * .12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, y0 + hh * .48); ctx.lineTo(x0 + w, y0 + hh * .48); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 + w * .2, y0 + hh * .14); ctx.lineTo(x0 + w * .8, y0 + hh * .14); ctx.stroke();
        [x0 + w * .24, x0 + w * .76].forEach(cx => { ctx.beginPath(); ctx.arc(cx, y0 + hh * .64, s * .05, 0, 7); ctx.fill(); });
        [x0 + w * .22, x0 + w * .78].forEach(cx => { rr(cx - s * .06, y0 + hh * .84, s * .12, hh * .16, s * .03); ctx.fill(); });
      },
      cama(x, y, s) {
        const w = s * .8, x0 = x - w / 2, y0 = y - s * .32; ctx.lineWidth = s * .08; ctx.strokeStyle = FG; ctx.fillStyle = FG; ctx.lineJoin = 'round';
        rr(x0 + s * .06, y0, w - s * .12, s * .3, s * .07); ctx.stroke();
        rr(x0 + s * .14, y0 + s * .12, s * .22, s * .1, s * .04); ctx.fill(); rr(x0 + w - s * .36, y0 + s * .12, s * .22, s * .1, s * .04); ctx.fill();
        rr(x0, y0 + s * .32, w, s * .22, s * .05); ctx.stroke();
        rr(x0 + s * .02, y0 + s * .56, s * .08, s * .1, s * .02); ctx.fill(); rr(x0 + w - s * .1, y0 + s * .56, s * .08, s * .1, s * .02); ctx.fill();
      },
      taza(x, y, s) {
        const w = s * .5, x0 = x - s * .33, y0 = y - s * .2; ctx.fillStyle = FG; ctx.strokeStyle = FG;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.lineTo(x0 + w * .9, y0 + s * .42); ctx.quadraticCurveTo(x0 + w * .86, y0 + s * .5, x0 + w * .75, y0 + s * .5);
        ctx.lineTo(x0 + w * .25, y0 + s * .5); ctx.quadraticCurveTo(x0 + w * .14, y0 + s * .5, x0 + w * .1, y0 + s * .42); ctx.closePath(); ctx.fill();
        ctx.lineWidth = s * .07; ctx.beginPath(); ctx.arc(x0 + w + s * .02, y0 + s * .17, s * .11, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        rr(x0 - s * .08, y0 + s * .55, w + s * .16, s * .06, s * .03); ctx.fill();
        ctx.lineWidth = s * .045; ctx.lineCap = 'round';
        [x0 + w * .3, x0 + w * .6].forEach(cx => { ctx.beginPath(); ctx.moveTo(cx, y0 - s * .1); ctx.quadraticCurveTo(cx + s * .06, y0 - s * .17, cx, y0 - s * .25); ctx.stroke(); });
      },
      escudo(x, y, s) {
        const k = s * .42; ctx.fillStyle = FG; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.lineTo(x + k * .85, y - k * .65); ctx.lineTo(x + k * .8, y + k * .05);
        ctx.quadraticCurveTo(x + k * .65, y + k * .7, x, y + k); ctx.quadraticCurveTo(x - k * .65, y + k * .7, x - k * .8, y + k * .05); ctx.lineTo(x - k * .85, y - k * .65); ctx.closePath(); ctx.fill();
        ctx.fillStyle = BG; rr(x - k * .12, y - k * .5, k * .24, k * .9, k * .05); ctx.fill(); rr(x - k * .45, y - k * .17, k * .9, k * .24, k * .05); ctx.fill();
      },
      check(x, y, s) {
        ctx.lineWidth = s * .11; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = FG;
        ctx.beginPath(); ctx.moveTo(x - s * .26, y + s * .02); ctx.lineTo(x - s * .07, y + s * .21); ctx.lineTo(x + s * .28, y - s * .2); ctx.stroke();
      }
    };
    const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const iconoDe = t => {
      const n = norm(t);
      if (/vuelo|aere|avion|pasaje/.test(n)) return 'avion';
      if (/trasl|transfer|bus|micro/.test(n)) return 'bus';
      if (/hotel|pousada|posada|aloj|resort|cabana|hosteria|noche/.test(n)) return 'cama';
      if (/desay|comida|pension|all inclusive|todo incluido|cena|almuerzo|bebida/.test(n)) return 'taza';
      if (/asist|seguro|medic/.test(n)) return 'escudo';
      return 'check';
    };

    // 1. Foto + sombra suave arriba (para el texto blanco) + degradé blanco abajo (servicios y logo)
    h.fondo();
    const sb = h.n('sombra');
    if (sb > 0) {
      const g = ctx.createLinearGradient(0, 0, 0, L.destTop + 420);
      g.addColorStop(0, `rgba(4,40,90,${.5 * sb})`); g.addColorStop(1, 'rgba(4,40,90,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, L.destTop + 420);
    }
    const gb = ctx.createLinearGradient(0, L.fadeY, 0, H);
    gb.addColorStop(0, 'rgba(255,255,255,0)'); gb.addColorStop(.45, 'rgba(255,255,255,.72)'); gb.addColorStop(1, 'rgba(255,255,255,.96)');
    ctx.fillStyle = gb; ctx.fillRect(0, L.fadeY, W, H - L.fadeY);

    // 2. Salidas: en la historia todo dentro de la píldora; en el cuadrado "SALIDAS EN" arriba y la fecha en la píldora
    const pre = v('prefijo').trim().toUpperCase(), fecha = v('fecha').trim().toUpperCase();
    if (fecha && h.on('showFecha')) {
      ctx.fillStyle = BLANCO; ctx.strokeStyle = BLANCO; sombra(true, 12, .35);
      let texto = fecha;
      if (pre && cuadrado) { ctx.font = font(500, L.pillFs * .95); espaciado(pre, W / 2, L.preY, L.pillFs * .5, 'center'); }
      else if (pre) texto = pre + ' ' + fecha;
      let fs = cuadrado ? L.pillFs * 1.4 : L.pillFs; ctx.font = font(500, fs); let sp = fs * (cuadrado ? .32 : .45);
      let tw = anchoEsp(texto, sp); const maxT = W - 240; if (tw > maxT) { const k = maxT / tw; fs *= k; sp *= k; ctx.font = font(500, fs); tw = maxT; }
      const ph = cuadrado ? L.pillH * 1.15 : L.pillH, pw = tw + ph * 2.2;
      ctx.lineWidth = cuadrado ? 2.5 : 3; rr(W / 2 - pw / 2, L.pillY, pw, ph, ph / 2); ctx.stroke();
      ctx.textBaseline = 'middle'; espaciado(texto, W / 2, L.pillY + ph / 2 + 1, sp, 'center'); ctx.textBaseline = 'alphabetic';
      sombra(false);
    }

    // 3. Destino gigante con degradé blanco → celeste
    let lineas = v('destino').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3);
    // Una sola línea demasiado larga (ej. "Maragogi y Porto de Galinhas"): se parte sola en 2, cortando después de "y" / "+" / "&" si hay
    if (lineas.length === 1 && /\s/.test(lineas[0])) {
      ctx.font = font(900, L.destMax * (h.n('tamDestino') || 1));
      if (ctx.measureText(lineas[0]).width > L.destW * 1.45) {
        const ws = lineas[0].split(/\s+/); let mejor = null;
        for (let i = 1; i < ws.length; i++) {
          const l1 = ws.slice(0, i).join(' '), l2 = ws.slice(i).join(' '), m = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width) * (/^(y|\+|&|e)$/i.test(ws[i - 1]) ? .85 : 1);
          if (!mejor || m < mejor.m) mejor = { m, l: [l1, l2] };
        }
        lineas = mejor.l;
      }
    }
    const kd = h.n('tamDestino') || 1, base0 = L.destMax * kd * (lineas.length > 2 ? .56 : lineas.length > 1 ? .72 : 1);
    let ds = base0; ctx.font = font(900, ds);
    const anchoMax = Math.max(1, ...lineas.map(l => ctx.measureText(l).width));
    if (anchoMax > L.destW) ds *= L.destW / anchoMax;
    h.aviso('destino', ds < L.destMax * kd * .42 ? 'El destino es largo: se achicó para que entre. Si querés más grande, cortalo en 2 o 3 líneas con Enter o subí el "Tamaño del destino".' : '');
    ctx.font = font(900, ds);
    const cap = ctx.measureText('B').actualBoundingBoxAscent, paso = ds * .98;
    // El destino arranca debajo de la píldora (si la primera línea lleva tilde, baja lo que sobresale) y crece hacia abajo
    const tilde = lineas.length ? Math.max(0, ctx.measureText(lineas[0]).actualBoundingBoxAscent - cap) : 0;
    const base1 = L.destTop + tilde + cap, destBase = base1 + Math.max(0, lineas.length - 1) * paso;
    ctx.textAlign = 'center'; sombra(true, 30, .28);
    lineas.forEach((l, i) => {   // degradé blanco → celeste en cada línea
      const yb = base1 + i * paso, g = ctx.createLinearGradient(0, yb - cap, 0, yb);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(.55, '#F2F8FF'); g.addColorStop(1, '#BFE0FA');
      ctx.fillStyle = g; ctx.fillText(l, W / 2, yb);
    });
    sombra(false);

    // 4. Frase en un zócalo azul (se achica sola si es larga). Se dibuja con la tarjeta de precio y se mueve con ella
    const alzo = frase ? Z.h + Z.sep : 0, yy = destBase + L.fraseFs * (frase ? .6 : 1.9) + alzo;
    const zocalo = (y, x0) => {
      let fs = Z.fs; ctx.font = font(800, fs); let sp = fs * .06, tw = anchoEsp(frase, sp);
      const maxT = W - x0 - (cuadrado ? 110 : 130); if (tw > maxT) { const k = maxT / tw; fs *= k; sp *= k; tw = maxT; ctx.font = font(800, fs); }
      const alto = ctx.measureText('H').actualBoundingBoxAscent;
      sombra(true, 24, .3); ctx.fillStyle = AZUL; ctx.beginPath(); ctx.roundRect(-40, y, x0 + tw + Z.h * .6 + 40, Z.h, [0, Z.h * .42, Z.h * .42, 0]); ctx.fill(); sombra(false);
      ctx.fillStyle = BLANCO; espaciado(frase, x0, y + Z.h / 2 + alto / 2, sp, 'left');
    };

    // 5. Tarjeta blanca de precio pegada a la izquierda
    const precio = v('precio').trim();
    if (precio) {
      const MON = { usd: 'USD', ars: '$', $: '$', eur: '€', uyu: '$U' }, mon = MON[v('moneda')] ?? v('moneda').toUpperCase();
      const desde = v('desde').trim(), base = v('base').trim().toUpperCase();
      const kp = h.n('tamPrecio') || 1, cardH = L.cardH * kp;   // "Tamaño del precio": escala toda la tarjeta
      const cy = Math.min(H - cardH - 30, Math.max(30 + alzo, Math.max(L.cardY, yy + (cuadrado ? 30 : feed ? 40 : 60)) + h.n('altura') * (cuadrado ? .55 : feed ? .7 : 1))), x0 = cuadrado ? 50 : 96;
      let ps = L.cardFs * kp; ctx.font = font(500, ps * .92); let wm = mon ? ctx.measureText(mon).width + ps * .12 : 0;
      ctx.font = font(900, ps); let wn = ctx.measureText(precio).width;
      const maxP = (cuadrado ? 620 : 700) * Math.max(1, kp); if (wm + wn > maxP) { const k = maxP / (wm + wn); ps *= k; wm *= k; wn *= k; }
      const bfs = (cuadrado ? 19 : 23) * kp, bsp = bfs * .42; ctx.font = font(700, bfs); const wb = base ? anchoEsp(base, bsp) : 0;
      const cw = Math.max(x0 + wm + wn, x0 + wb) + (cuadrado ? 48 : 70) * kp;
      sombra(true, 30, .22); ctx.fillStyle = 'rgba(255,255,255,.93)';
      ctx.beginPath(); ctx.roundRect(-40, cy, cw + 40, cardH, [0, cardH * .42, cardH * .42, 0]); ctx.fill(); sombra(false);
      if (frase) zocalo(cy - alzo, x0);
      ctx.textAlign = 'left'; ctx.fillStyle = AZUL;
      const yDesde = cy + cardH * .25, yPrecio = cy + cardH * .72, yBase = cy + cardH * .9;
      if (desde) { ctx.font = font(600, (cuadrado ? 30 : 38) * kp); ctx.fillText(desde, x0 + 2, yDesde); }
      if (mon) { ctx.font = font(500, ps * .92); ctx.fillText(mon, x0, yPrecio); }
      ctx.font = font(900, ps); const gp = ctx.createLinearGradient(0, yPrecio - ps * .75, 0, yPrecio); gp.addColorStop(0, '#0B68D6'); gp.addColorStop(1, AZUL2);
      ctx.fillStyle = gp; ctx.fillText(precio, x0 + wm, yPrecio);
      if (base) { ctx.font = font(700, bfs); ctx.fillStyle = AZUL2; espaciado(base, x0 + 4, yBase, bsp, 'left'); }
    } else if (frase) zocalo(yy - alzo + (cuadrado ? 30 : 60), cuadrado ? 50 : 96);   // sin precio: debajo del destino

    // 6. Servicios: círculos blancos con ícono azul, texto azul debajo y líneas finas entre columnas
    const crudo = v('incluye').trim();
    const items = crudo ? crudo.split(crudo.includes('\n') ? /\n/ : /\s+[-–|·]\s+|\s*\/\s*|,\s*/).map(x => x.trim()).filter(Boolean).slice(0, 4) : [];
    if (items.length) {
      const n = items.length, colW = Math.min(cuadrado ? 230 : 270, (W - 160) / n), x0 = W / 2 - colW * n / 2, d = L.svcD * (n === 4 ? .9 : 1);
      const partir = (t, maxW) => {
        const ws = t.split(/\s+/); if (ws.length < 2 || ctx.measureText(t).width <= maxW) return [t];
        let mejor = null;
        for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!mejor || m < mejor.m) mejor = { m, l: [a, b] }; }
        return mejor.l;
      };
      let fs = L.svcFs; ctx.font = font(700, fs);
      for (; fs > 14; fs--) { ctx.font = font(700, fs); if (items.every(t => Math.max(...partir(t, colW - 20).map(l => ctx.measureText(l).width)) <= colW - 14)) break; }
      items.forEach((t, i) => {
        const cx = x0 + colW * (i + .5);
        sombra(true, 18, .22); ctx.beginPath(); ctx.arc(cx, L.svcCy, d / 2, 0, 7); ctx.fillStyle = BLANCO; ctx.fill(); sombra(false);
        ICON[iconoDe(t)](cx, L.svcCy, d * .52);
        ctx.font = font(700, fs); ctx.fillStyle = AZUL; ctx.textAlign = 'center';
        partir(t, colW - 20).forEach((l, j) => ctx.fillText(l, cx, L.svcCy + d / 2 + fs * 1.25 + j * fs * 1.08));
        if (i) { ctx.fillStyle = 'rgba(8,87,184,.75)'; ctx.fillRect(x0 + colW * i - 1.5, L.svcCy - d * .45, 3, d * 1.05); }
      });
    }

    // 7. Logo abajo, centrado
    const lg = v('sucursal') === 'Uruguay' ? h.img.logoUY : h.img.logo, lh = L.logoW * lg.height / lg.width;
    ctx.drawImage(lg, W / 2 - L.logoW / 2, L.logoCy - lh / 2, L.logoW, lh);
  }
};
