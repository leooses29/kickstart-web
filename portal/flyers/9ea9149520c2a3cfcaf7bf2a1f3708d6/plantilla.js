/* Plantilla de flyer de Babel Viajes (sucursal Villa Mercedes), del PSD "edit_flyer_2027" (historia 1080×1920).
   Historia: réplica del PSD (posiciones y tamaños de sus capas). Cuadrado 1080×1080: adaptación (bloque de arriba más
   chico, columna de servicios a la derecha, precio abajo a la derecha y logo abajo a la izquierda).
   Tipografías del PSD: LEMON MILK (Bold, Regular, Regular Italic y Medium Italic) y Billion Dreams (las frases
   manuscritas), pasadas a .woff2.
   Logo e íconos de los servicios (avión, luna, micro, hotel) son capas del PSD; el ícono de cada servicio se elige solo
   según el texto, y si no coincide con ninguno va un tilde dibujado acá con el mismo estilo.
   Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer-babel',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'Babel Sans', weight: 400, file: 'lemonmilk-regular.woff2' },
    { family: 'Babel Sans', weight: 400, style: 'italic', file: 'lemonmilk-regular-italic.woff2' },
    { family: 'Babel Sans', weight: 500, style: 'italic', file: 'lemonmilk-medium-italic.woff2' },
    { family: 'Babel Sans', weight: 700, file: 'lemonmilk-bold.woff2' },
    { family: 'Babel Script', weight: 400, file: 'billion-dreams.woff2' }
  ],
  imagenes: { logo: 'logo.png', avion: 'icono-avion.png', luna: 'icono-luna.png', bus: 'icono-bus.png', hotel: 'icono-hotel.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Paquete', campos: [
      { id: 'fecha', label: 'Salida (opcional)', max: 22, hint: 'Va en la píldora azul de arriba. Ej: Salida en Junio. Dejala vacía para no mostrarla.', valor: 'Salida en Junio' },
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 2, max: 20, lineas: 2, hint: 'Corto. Va en mayúsculas. Máximo 2 líneas (Enter = salto de línea).', valor: 'Miami' },
      { id: 'frase', label: 'Frase manuscrita (opcional)', max: 18, hint: 'Va debajo del destino, a la derecha. Ej: Colorido!, Paraíso caribeño.', valor: 'Colorido!' },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 4, max: 140, lineas: 5, hint: 'Un ítem por línea, hasta 5. Para una segunda línea más chica usá "/": Aéreos / desde Buenos Aires. El ícono se elige solo (aéreos, noches, traslados, hotel).', valor: 'Aéreos / desde Buenos Aires\n8 noches\nTraslados\nThe Whitelaw Hotel' },
      { id: 'etiqueta', label: 'Etiqueta roja (opcional)', max: 18, hint: 'Va debajo de los servicios. Ej: Últimos cupos, Salida grupal. Dejala vacía para no mostrarla.', valor: 'Últimos cupos' },
      { id: 'cta', label: 'Llamado a la acción (opcional)', tipo: 'textarea', filas: 2, max: 24, lineas: 2, hint: 'Va en rojo, manuscrito, a la izquierda. Enter = salto de línea.', valor: 'Reservá\nHoy!' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'desde', label: 'Texto superior', max: 10, valor: 'desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['USD', 'ARS', '$', 'EUR'], valor: 'USD', medio: true },
      { id: 'precio', label: 'Precio', max: 10, hint: 'Solo el número. Si hay varios, el más bajo.', valor: '1260' },
      { id: 'base', label: 'Aclaración', max: 30, valor: 'por persona - base doble' }
    ]}
  ],
  // Qué campo completa cada dato del ordenador de información (IA)
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', cta: 'cta', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.6, max: 1.4, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura del título', hint: 'más a la derecha = más abajo', min: -60, max: 300, step: 1, valor: 0 },
    { id: 'oscuro', label: 'Degradé azul de abajo', hint: 'oscurece la parte de abajo de la foto', min: 0, max: 1.5, step: 0.01, valor: 1 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, v = h.v;
    const SANS = "'Babel Sans'", SCRIPT = "'Babel Script'";
    const C = { white: '#FBF9F7', azul: 'rgba(0,93,190,.5)', pill: 'rgba(14,69,225,.5)', rojo: '#A02424', ring: '#245DBA' };
    const sans = (w, s, it) => `${it ? 'italic ' : ''}${w} ${s}px ${SANS}`;
    const script = s => `400 ${s}px ${SCRIPT}`;
    const up = t => String(t || '').toLocaleUpperCase('es');
    const rrect = (x, y, w, hh, r) => {
      r = Math.min(r, hh / 2, w / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r);
      ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };
    // Sombras de las capas del PSD (opacidad, tamaño y distancia; la luz viene de arriba)
    const sombra = (op, size, dist, k) => { ctx.shadowColor = `rgba(5,5,5,${op})`; ctx.shadowBlur = size * k; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = dist * k; };
    const sinSombra = () => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; };
    const ancho = (t, f) => { ctx.font = f; return ctx.measureText(t).width; };
    const cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed';
    // Medidas de cada formato (historia = PSD). s = escala de cada bloque.
    const L = cuadrado ? {
      top: { s: .62, base: 300, minTop: 34 },
      col: { s: .74, x: 738, bottom: 800 },
      cta: { s: .72, x: 150, y: 640 },
      precio: { s: .8, cx: 860, y: 905 },
      logo: { s: .66, x: 42, y: 975 }, suc: { s: .7, cx: 860, y: 1040 },
      grad: { y0: 260, y1: 1080 }
    } : feed ? {
      top: { s: .82, base: 345, minTop: 50 },
      col: { s: .85, x: 736, bottom: 898 },
      cta: { s: .88, x: 165, y: 820 },
      precio: { s: .9, cx: 830, y: 1112 },
      logo: { s: .87, x: 60, y: 1166 }, suc: { s: .87, cx: 852, y: 1232 },
      grad: { y0: 290, y1: 1350 }
    } : {
      top: { s: 1, base: 519, minTop: 120 },
      col: { s: 1, x: 692, bottom: 1202 },
      cta: { s: 1, x: 175, y: 1093.6 },
      precio: { s: 1, cx: 813, y: 1439 },
      logo: { s: 1, x: 69, y: 1498 }, suc: { s: 1, cx: 856.5, y: 1573 },
      grad: { y0: 320, y1: 1920 }
    };

    // 1. Foto y degradé azul de abajo (capa "Relleno degradado 1")
    h.fondo();
    const k = h.n('oscuro');
    const g = ctx.createLinearGradient(0, L.grad.y0, 0, L.grad.y1);
    g.addColorStop(0, 'rgba(0,39,83,0)');
    g.addColorStop(1, `rgba(0,53,125,${Math.min(1, .92 * k)})`);
    ctx.fillStyle = g; ctx.fillRect(0, L.grad.y0, W, L.grad.y1 - L.grad.y0);
    ctx.textBaseline = 'alphabetic';

    // 2. Destino (1 o 2 líneas, en mayúsculas). La última línea queda fija y el título crece hacia arriba.
    const T = L.top, s = T.s;
    const lines = v('destino').split('\n').map(x => up(x.trim())).filter(Boolean);
    const kd = h.n('tamDestino') || 1;
    let tSize = 223.2 * s * kd;
    let maxW = Math.max(1, ...lines.map(l => ancho(l, sans(700, tSize))));
    const tope = cuadrado ? 900 : 1000;
    if (maxW > tope) { tSize *= tope / maxW; maxW = tope; }
    h.aviso('destino', tSize < 223.1 * s * kd ? 'El texto es largo: se achicó para que entre.' : '');
    ctx.font = sans(700, tSize);
    const asc = lines.length ? ctx.measureText('M').actualBoundingBoxAscent : 0, lead = tSize * .9;
    let lastBase = T.base + h.n('altura') * (cuadrado ? .6 : feed ? .75 : 1), firstBase = lastBase - lead * (lines.length - 1);
    // Píldora de la salida: su borde de abajo queda 56 px arriba de las mayúsculas (como en el PSD)
    const fecha = up(v('fecha').trim());
    const pillH = 49 * s, pillGap = 56 * s;
    const techo = firstBase - asc - (fecha ? pillGap + pillH : 0);
    if (techo < T.minTop) { lastBase += T.minTop - techo; firstBase += T.minTop - techo; }
    if (fecha) {
      const fz = 31.3 * s, f = sans(500, fz, true);
      let w = ancho(fecha, f), fz2 = fz;
      if (w > 700 * s) { fz2 = fz * 700 * s / w; w = 700 * s; }
      const pw = Math.max(347 * s, w + 50 * s), py = firstBase - asc - pillGap - pillH;
      rrect(540 + 25 * s - pw / 2, py, pw, pillH, 15 * s); ctx.fillStyle = C.pill; ctx.fill();
      ctx.font = sans(500, fz2, true); ctx.fillStyle = C.white; ctx.textAlign = 'center';
      sombra(.9, 6, 0, s); ctx.fillText(fecha, 540 + 25 * s, py + pillH / 2 + fz2 * .36); sinSombra();
    }
    ctx.font = sans(700, tSize); ctx.fillStyle = C.white; ctx.textAlign = 'center';
    sombra(.35, 18, 1, s); lines.forEach((l, i) => ctx.fillText(l, 540, firstBase + lead * i)); sinSombra();

    // 3. Frase manuscrita debajo del destino, alineada a su borde derecho (contorno azul y sombra)
    const frase = v('frase').trim();
    if (frase) {
      let fz = 77.8 * s, w = ancho(frase, script(fz));
      if (w > 520 * s) { fz *= 520 * s / w; w = 520 * s; }
      const right = Math.min(W - 30, 540 + maxW / 2 + 14 * s), x = Math.max(w + 30, right), y = lastBase + 54.6 * s;
      ctx.font = script(fz); ctx.textAlign = 'right'; ctx.lineJoin = 'round';
      sombra(.55, 16, 2, s); ctx.lineWidth = 6 * s; ctx.strokeStyle = C.ring; ctx.strokeText(frase, x, y); sinSombra();
      ctx.fillStyle = C.white; ctx.fillText(frase, x, y);
    }

    // 4. Columna de servicios: barras azules con ícono (hasta 5). El bloque crece hacia arriba desde la última barra.
    const iconoDe = t => {
      const n = t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      if (/aere|vuelo|avion|aerolinea/.test(n)) return 'avion';
      if (/noche|dia|estadia/.test(n)) return 'luna';
      if (/traslad|transfer|bus|micro|excursi|tour|city/.test(n)) return 'bus';
      if (/hotel|resort|inclusive|desayuno|pension|alojamiento|cabana|posada|hostel|apart/.test(n)) return 'hotel';
      return '';
    };
    const tilde = (cx, cy, r) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#F5F6F6'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r * .84, 0, Math.PI * 2); ctx.fillStyle = '#005DBE'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - r * .38, cy + r * .02); ctx.lineTo(cx - r * .1, cy + r * .3); ctx.lineTo(cx + r * .42, cy - r * .3);
      ctx.lineWidth = r * .16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.lineCap = 'butt';
    };
    // Un ítem por renglón. Si llegan en un solo renglón separados por " - ", "·", "|" o "+" (así los devuelve
    // "Ordenar con IA"), se separan igual, para que cada servicio quede en su píldora con su ícono.
    const items = v('incluye').split(/\n|\s+[-–—·|+]\s+|\s*[·|]\s*/).map(x => x.trim()).filter(Boolean).slice(0, 5);
    const K = feed && items.length > 4 ? { s: .76, x: 762, bottom: L.col.bottom } : L.col, cs = K.s, barW = 373 * cs, barH = 100 * cs, paso = 102.5 * cs, tx = K.x + 102 * cs, tMax = barW - 102 * cs - 16 * cs;
    let y0 = K.bottom - items.length * paso + 2.5 * cs;
    items.forEach((it, i) => {
      const y = y0 + i * paso;
      rrect(K.x, y, barW, barH, 50 * cs); ctx.fillStyle = C.azul; ctx.fill();
      const ic = iconoDe(it), icS = 62 * cs, icX = K.x + 14 * cs, icY = y + (barH - icS) / 2;
      if (ic) ctx.drawImage(h.img[ic], icX, icY, icS, icS); else tilde(icX + icS / 2, icY + icS / 2, icS / 2);
      // Texto: "principal / secundario" (la segunda línea va más chica y en itálica). Si no entra, pasa a 2 líneas.
      const [a, b] = it.split(/\s+\/\s+|\s*\/\s*/).map(x => up(x.trim()));
      let filas;
      const fA = 30.9 * cs, fB = 24 * cs;
      if (b) filas = [{ t: a, w: 700, it: false, z: fA }, { t: b, w: 400, it: true, z: fB }];
      else {
        filas = [{ t: a, w: 700, it: false, z: fA }];
        if (ancho(a, sans(700, fA)) > tMax) {
          const pal = a.split(' '); let mejor = null;
          for (let c = 1; c < pal.length; c++) {
            const l1 = pal.slice(0, c).join(' '), l2 = pal.slice(c).join(' ');
            const m = Math.max(ancho(l1, sans(700, fA)), ancho(l2, sans(700, fA)));
            if (!mejor || m < mejor.m) mejor = { m, l1, l2 };
          }
          if (mejor) filas = [{ t: mejor.l1, w: 700, it: false, z: fA }, { t: mejor.l2, w: 700, it: false, z: fA }];
        }
      }
      filas.forEach(f => { const w = ancho(f.t, sans(f.w, f.z, f.it)); if (w > tMax) f.z *= tMax / w; });
      const gap = 6 * cs, alto = filas.reduce((acc, f) => acc + f.z * .72, 0) + gap * (filas.length - 1);
      let by = y + (barH - alto) / 2;
      ctx.textAlign = 'left'; ctx.fillStyle = C.white;
      sombra(.6, 6, 1, cs);
      filas.forEach(f => { by += f.z * .72; ctx.font = sans(f.w, f.z, f.it); ctx.fillText(f.t, tx, by); by += gap; });
      sinSombra();
    });

    // 5. Etiqueta roja debajo de la última barra
    const et = up(v('etiqueta').trim());
    if (et) {
      let fz = 22.5 * cs, w = ancho(et, sans(400, fz));
      if (w > 330 * cs) { fz *= 330 * cs / w; w = 330 * cs; }
      const ew = Math.max(216 * cs, w + 34 * cs), eh = 49 * cs;
      const ey = items.length ? K.bottom - 9 * cs : K.bottom - 40 * cs;   // pisa el borde de abajo de la última barra
      const cx = Math.min(W - 10 - ew / 2, K.x + 182 * cs);
      ctx.fillStyle = C.rojo; ctx.fillRect(cx - ew / 2, ey, ew, eh);
      ctx.font = sans(400, fz); ctx.fillStyle = C.white; ctx.textAlign = 'center';
      ctx.fillText(et, cx, ey + eh / 2 + fz * .36);
    }

    // 6. "Reservá Hoy!" manuscrito en rojo con contorno blanco, inclinado como en el PSD
    // El llamado a la acción va en 2 renglones como en el PSD: si viene en uno solo y tiene 2 palabras o más, se parte al medio.
    let cta = v('cta').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 2);
    if (cta.length === 1 && /\s/.test(cta[0])) {
      const pal = cta[0].split(/\s+/); let mejor = 1, dif = Infinity;
      for (let i = 1; i < pal.length; i++) { const d = Math.abs(pal.slice(0, i).join(' ').length - pal.slice(i).join(' ').length); if (d < dif) { dif = d; mejor = i; } }
      cta = [pal.slice(0, mejor).join(' '), pal.slice(mejor).join(' ')];
    }
    if (cta.length) {
      const R = L.cta, rs = R.s;
      let fz = 82.9 * rs;
      const mw = Math.max(...cta.map(t => ancho(t, script(fz))));
      if (mw > 330 * rs) fz *= 330 * rs / mw;
      ctx.save(); ctx.translate(R.x, R.y); ctx.rotate(-7.4 * Math.PI / 180);
      ctx.font = script(fz); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      cta.forEach((t, i) => {
        const yy = i * fz * .95;
        ctx.lineWidth = 12 * rs; ctx.strokeStyle = '#FCFCFC'; ctx.strokeText(t, 0, yy);
        ctx.fillStyle = C.rojo; ctx.fillText(t, 0, yy);
      });
      ctx.restore();
    }

    // 7. Precio: "desde" arriba a la izquierda, moneda y número en una línea, aclaración abajo
    const p = v('precio').trim();
    if (p) {
      const P = L.precio, ps = P.s, mon = up(v('moneda'));
      let nz = 80.8 * ps;
      const linea = mon ? `${mon}   ${p}` : p;
      let w = ancho(linea, sans(700, nz));
      if (w > 470 * ps) { nz *= 470 * ps / w; w = 470 * ps; }
      const izq = Math.max(30, Math.min(W - 30 - w, P.cx - w / 2)), cx = izq + w / 2;
      sombra(.55, 16, 2, ps);
      ctx.fillStyle = C.white;
      ctx.font = sans(700, nz); ctx.textAlign = 'left'; ctx.fillText(linea, izq, P.y);
      const desde = up(v('desde').trim());
      if (desde) { ctx.font = sans(400, 20.6 * ps); ctx.fillText(desde, izq + 2 * ps, P.y - 75 * ps); }
      const base = up(v('base').trim());
      if (base) {
        let bz = 20.6 * ps; const bw = ancho(base, sans(400, bz)); if (bw > w + 60 * ps) bz *= (w + 60 * ps) / bw;
        ctx.font = sans(400, bz); ctx.textAlign = 'center'; ctx.fillText(base, cx + 2 * ps, P.y + 29 * ps);
      }
      sinSombra();
    }

    // 8. Logo de Babel y sucursal
    const G = L.logo;
    sombra(.36, 9, 10, G.s); ctx.drawImage(h.img.logo, G.x, G.y, 490 * G.s, 114 * G.s); sinSombra();
    ctx.font = sans(700, 47.7 * L.suc.s); ctx.fillStyle = C.white; ctx.textAlign = 'center';
    ctx.fillText('V.MERCEDES', L.suc.cx, L.suc.y);
  }
};
