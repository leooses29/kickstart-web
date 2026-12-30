/* Plantilla de flyer de Aterrizar (sucursal Oliva), del PSD "Flyer_2027" (historia 1080×1920, dic 2026).
   Historia: réplica del PSD (posiciones y tamaños de sus capas). Cuadrado 1080×1080: adaptación (título arriba,
   lista a la izquierda, precio abajo a la derecha y logo abajo al centro).
   Estructura: frase manuscrita + destino arriba, fecha en una píldora verde agua, "Incluye:" con los servicios en
   píldoras violetas pegadas al borde izquierdo, "Reservá Hoy!" manuscrito inclinado, caja verde agua con el precio
   y el logo violeta "aterrizar · Sucursal Oliva".
   Tipografías del PSD: Gilroy (Heavy y Medium) y Travellia. El PSD usa Gilroy Bold en la lista y la fecha: acá va en
   Heavy hasta tener su .woff2 (subirlo y sumarlo a "fuentes" con weight 700, y cambiar BOLD abajo).
   Logo y caja del precio son capas del PSD; logo-blanco.png es el violeta recoloreado (opción "Color del logo"). logo.png (blanco, más chico) queda para la Secuencia de historias.
   Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'Gilroy AO', weight: 500, file: 'gilroy-medium.woff2' },
    { family: 'Gilroy AO', weight: 900, file: 'gilroy-heavy.woff2' },
    { family: 'Travellia AO', weight: 400, file: 'travellia.woff2' }
  ],
  imagenes: { logo: 'logo-violeta.png', logoBlanco: 'logo-blanco.png', caja: 'precio-caja.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Paquete', campos: [
      { id: 'frase', label: 'Frase de arriba (opcional)', max: 24, hint: 'Va en letra manuscrita. Dejala vacía para no mostrarla.', valor: 'Viajemos juntos a:' },
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 2, max: 24, lineas: 2, hint: 'Corto. Máximo 2 líneas (Enter = salto de línea).', valor: 'Maragogi' },
      { id: 'fecha', label: 'Fecha / salida (opcional)', max: 22, hint: 'Va en la píldora verde, debajo del destino. Ej: Abril - Mayo.', valor: 'Abril - Mayo' },
      { id: 'titulo', label: 'Título de la lista (opcional)', max: 14, hint: 'Va en letra manuscrita arriba de los servicios.', valor: 'Incluye:' },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 4, max: 120, lineas: 5, hint: 'Un ítem por línea, hasta 5. Cada uno va en su píldora violeta.', valor: 'Aéreos incluidos\n7 Noches\nTraslados incluidos\nAll inclusive' },
      { id: 'destacado', label: 'Destacado (opcional)', max: 20, hint: 'Cortito, en cápsula blanca con letras violetas. Ej: Seña: 200 USD. Dejalo vacío para no mostrarlo.', valor: '', previo: '' },
      { id: 'cta', label: 'Llamado a la acción (opcional)', max: 20, hint: 'Va en letra manuscrita violeta, inclinado. Dejalo vacío para no mostrarlo.', valor: 'Reservá Hoy!' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'desde', label: 'Texto superior', max: 10, valor: 'desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 10, hint: 'Solo el número. Si hay varios, el más bajo.', valor: '899' },
      { id: 'base', label: 'Aclaración', max: 28, valor: 'por persona - base doble' }
    ]},
    { titulo: 'Logo', campos: [
      { id: 'colorLogo', label: 'Color del logo', tipo: 'botones', opciones: ['Violeta', 'Blanco'], valor: 'Violeta', hint: 'Blanco para fotos oscuras o con mucho color atrás del logo.' }
    ]}
  ],
  // Qué campo completa cada dato del ordenador de información (IA)
  iaLineas: ['incluye'],   // la IA devuelve "A - B - C": en el formulario se pasa a un ítem por línea
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', cta: 'cta', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.7, max: 1.6, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura del título', hint: 'más a la derecha = más abajo', min: -150, max: 150, step: 1, valor: 0 },
    { id: 'alturaInfo', label: 'Altura de la info del paquete', hint: '"Incluye:" y sus servicios; más a la derecha = más abajo', min: -250, max: 250, step: 1, valor: 0 },
    { id: 'alturaPrecio', label: 'Altura del "Reservá Hoy" y el precio', hint: 'más a la derecha = más abajo', min: -250, max: 250, step: 1, valor: 0 }
  ],

  dibujar(ctx, h) {
    const W = h.W, v = h.v;
    const FONT = "'Gilroy AO'", SCRIPT = "'Travellia AO'", BOLD = 900;
    const C = { white: '#F9F7F7', violeta: '#5E2D89', verde: 'rgba(97,172,170,.94)', trazo: '#61A5A8' };
    const font = (w, s) => `${w} ${s}px ${FONT}`;
    const script = s => `400 ${s}px ${SCRIPT}`;
    const ancho = (t, f) => { ctx.font = f; return ctx.measureText(t).width; };
    const rrect = (x, y, w, hh, r) => {
      r = Math.min(r, hh / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r);
      ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };
    const sinSombra = () => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; };
    // Texto con contorno por fuera (los "Trazo exterior" del PSD): primero el contorno al doble de ancho, después el relleno
    const conTrazo = (t, x, y, relleno, trazo, grosor) => {
      ctx.lineJoin = 'round'; ctx.lineWidth = grosor * 2; ctx.strokeStyle = trazo; ctx.strokeText(t, x, y);
      ctx.fillStyle = relleno; ctx.fillText(t, x, y);
    };
    const cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed', kAlt = cuadrado ? .6 : feed ? .75 : 1;
    const dyP = h.n('alturaPrecio') * kAlt;   // mueve juntos el "Reservá Hoy" y la caja del precio
    // Medidas de cada formato (historia = PSD). s = escala de cada bloque.
    const L = cuadrado ? {
      top: { s: .62, cx: 540, base: 245, minTop: 30 },
      lista: { s: .78, tituloY: 400, y: 418, paso: 56.4 },
      cta: { s: .78, x: 250, y: 860 },
      precio: { s: .78, y: 745 },
      logo: { s: .62, y: 962 }
    } : feed ? {
      top: { s: .82, cx: 546, base: 300, minTop: 46 },
      lista: { s: .86, tituloY: 518, y: 531, paso: 62.2 },
      cta: { s: .86, x: 256, y: 1008 },
      precio: { s: .86, y: 908 },
      logo: { s: .82, y: 1152 }
    } : {
      top: { s: 1, cx: 552, base: 617.4, minTop: 110 },
      lista: { s: 1, tituloY: 834, y: 848, paso: 72.3 },
      cta: { s: 1, x: 295.2, y: 1365 },
      precio: { s: 1, y: 1252 },
      logo: { s: 1, y: 1528 }
    };

    h.fondo();
    ctx.textBaseline = 'alphabetic';

    // 1. Destino (1 o 2 líneas) con la frase manuscrita arriba. La última línea queda fija y el título crece hacia arriba.
    const T = L.top, s = T.s, CX = T.cx;
    const lines = v('destino').split('\n').map(x => x.trim()).filter(Boolean);
    const kd = h.n('tamDestino') || 1;
    let tSize = 185.3 * s * kd, lead = 160 * s * kd;
    let maxW = Math.max(1, ...lines.map(l => ancho(l, font(900, tSize))));
    const tope = cuadrado ? 940 : 980;
    if (maxW > tope) { const f = tope / maxW; tSize *= f; lead *= f; maxW = tope; }
    h.aviso('destino', tSize < 185.2 * s * kd ? 'El texto es largo: se achicó para que entre.' : '');
    ctx.font = font(900, tSize);
    const asc = lines.length ? ctx.measureText(lines[0]).actualBoundingBoxAscent : 0;
    const frase = v('frase').trim();
    const sobreFrase = 129.2 * s + Math.max(0, asc - 134 * s);   // de la base del destino a la base de la frase (PSD)
    let lastBase = T.base + h.n('altura') * kAlt, firstBase = lastBase - lead * (lines.length - 1);
    const techo = firstBase - (frase ? sobreFrase + 70 * s : asc);
    if (techo < T.minTop) { lastBase += T.minTop - techo; firstBase += T.minTop - techo; }
    if (frase) {
      let fz = 102.3 * s; const fw = ancho(frase, script(fz)); if (fw > 900 * s) fz *= 900 * s / fw;
      ctx.font = script(fz); ctx.textAlign = 'center'; ctx.fillStyle = C.white;
      ctx.fillText(frase, CX + 49 * s, firstBase - sobreFrase);
    }
    ctx.font = font(900, tSize); ctx.fillStyle = C.white; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(11,11,13,.4)'; ctx.shadowBlur = 9 * s; ctx.shadowOffsetX = -2.6 * s; ctx.shadowOffsetY = 1.5 * s;
    lines.forEach((l, i) => ctx.fillText(l, CX, firstBase + lead * i));
    sinSombra();

    // 2. Fecha en la píldora verde, debajo del destino y alineada a su borde derecho
    const fecha = v('fecha').trim(), dest = v('destacado').trim();
    // Destacado: cápsula blanca con letras violetas, a la izquierda de la fecha y desde el borde izquierdo del título
    let dz = 50 * s, dw = 0; const dpad = 30 * s, dh = 80 * s, sep = 24 * s;
    if (dest) { dw = ancho(dest, font(900, dz)); if (dw > 470 * s) { dz *= 470 * s / dw; dw = 470 * s; } dw += dpad * 2; }
    let dx = fecha ? CX - maxW / 2 : CX - dw / 2, derFecha = Math.min(W - 20, CX + maxW / 2 + 28 * s);
    if (dest && fecha) {   // si el título es corto, el par destacado + fecha se centra debajo
      const fw = Math.min(600 * s, ancho(fecha, font(BOLD, 37.5 * s))) + 45 * s, total = dw + sep + fw;
      if (dx + total > derFecha) { dx = Math.max(24, Math.min(CX - total / 2, W - 24 - total)); derFecha = dx + total; }
    }
    if (dest) {
      const dy0 = lastBase + 52.6 * s;
      ctx.shadowColor = 'rgba(11,11,13,.28)'; ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 4 * s;
      rrect(dx, dy0, dw, dh, 34 * s); ctx.fillStyle = '#FFFFFF'; ctx.fill(); sinSombra();
      ctx.font = font(900, dz); ctx.fillStyle = C.violeta; ctx.textAlign = 'left'; ctx.fillText(dest, dx + dpad, dy0 + dh / 2 + dz * .355);
    }
    if (fecha) {
      let fz = 37.5 * s, w = ancho(fecha, font(BOLD, fz));
      if (w > 600 * s) { fz *= 600 * s / w; w = 600 * s; }
      const pw = w + 45 * s, ph = 41 * s, right = derFecha, px = Math.max(20, right - pw), py = lastBase + 52.6 * s + (dest ? (dh - ph) / 2 : 0);
      rrect(px, py, pw, ph, 19.5 * s); ctx.fillStyle = C.verde; ctx.fill();
      ctx.font = font(BOLD, fz); ctx.fillStyle = C.white; ctx.textAlign = 'left';
      ctx.fillText(fecha, px + 25 * s, py + ph / 2 + fz * .36);
    }

    // 3. "Incluye:" y los servicios en píldoras violetas que salen del borde izquierdo (todas del mismo ancho)
    const S = L.lista, ls = S.s, dy = h.n('alturaInfo') * kAlt;
    // Un ítem por línea; si vienen en una sola línea separados por guiones (como los deja la IA), se parten igual
    const items = v('incluye').split(/\n|\s+[-–·|]\s+/).map(x => x.trim()).filter(Boolean).slice(0, 5);
    const titulo = v('titulo').trim();
    if (items.length && titulo) {
      ctx.font = script(65.2 * ls); ctx.textAlign = 'left';
      conTrazo(titulo, 98.8 * ls, S.tituloY + dy, C.white, C.trazo, 6 * ls);
    }
    if (items.length) {
      const iz = 37.5 * ls, tx = 40 * ls, ph = 61.5 * ls, maxTexto = (cuadrado ? 520 : 560);
      const anchos = items.map(t => ancho(t, font(BOLD, iz)));
      const pillR = Math.max(378 * ls, Math.min(Math.max(...anchos), maxTexto) + tx + 25 * ls);
      items.forEach((t, i) => {
        const y = S.y + dy + i * S.paso;
        rrect(-43, y, pillR + 43, ph, 26 * ls); ctx.fillStyle = C.violeta; ctx.fill();
        let z = iz; if (anchos[i] > maxTexto) z *= maxTexto / anchos[i];
        ctx.font = font(BOLD, z); ctx.fillStyle = C.white; ctx.textAlign = 'left';
        ctx.fillText(t, tx, y + ph / 2 + z * .36);
      });
    }

    // 4. "Reservá Hoy!" manuscrito violeta con contorno blanco, inclinado como en el PSD
    const cta = v('cta').trim();
    if (cta) {
      const R = L.cta;
      let fz = 87.5 * R.s; const cw = ancho(cta, script(fz)); if (cw > 520 * R.s) fz *= 520 * R.s / cw;
      ctx.save(); ctx.translate(R.x, R.y + dyP); ctx.rotate(-6 * Math.PI / 180);
      ctx.font = script(fz); ctx.textAlign = 'center';
      conTrazo(cta, 0, 0, C.violeta, '#F0F2F4', 6 * R.s);
      ctx.restore();
    }

    // 5. Caja verde con el precio (sale del borde derecho; si el número es largo, la caja se estira hacia la izquierda)
    const p = v('precio').trim();
    if (p) {
      const P = { ...L.precio, y: L.precio.y + dyP }, ps = P.s, mon = v('moneda');
      let nz = 107.6 * ps, mz = 78.2 * ps;
      let wn = ancho(p + ' ', font(900, nz)), wm = ancho(mon, font(900, mz));
      const maxP = 470 * ps;
      if (wn + wm > maxP) { const k = maxP / (wn + wm); nz *= k; mz *= k; wn *= k; wm *= k; }
      const wLinea = wn + wm;
      const cx = W - (1080 - 818.8) * ps, izqTexto = cx - wLinea / 2;
      const cajaX = Math.min(W - 455 * ps, izqTexto - 28 * ps);
      ctx.drawImage(h.img.caja, cajaX, P.y, W - cajaX + 124 * ps, 199 * ps);
      ctx.fillStyle = C.white;
      ctx.font = font(500, 41.4 * ps); ctx.textAlign = 'left';
      ctx.fillText(v('desde'), izqTexto, P.y + 49.5 * ps);
      ctx.font = font(900, nz); ctx.fillText(p + ' ', izqTexto, P.y + 136.5 * ps);
      ctx.font = font(900, mz); ctx.fillText(mon, izqTexto + wn, P.y + 136.5 * ps);
      const base = v('base').trim();
      if (base) {
        let bz = 28.1 * ps; const bw = ancho(base, font(500, bz)); const lim = Math.max(wLinea, 330 * ps) + 20 * ps; if (bw > lim) bz *= lim / bw;
        ctx.font = font(500, bz); ctx.textAlign = 'center'; ctx.fillText(base, cx + 1.3 * ps, P.y + 168.5 * ps);
      }
    }

    // 6. Logo violeta con su resplandor claro, o blanco (mismo logo recoloreado) con una sombra oscura suave
    const G = L.logo, lw = 582 * G.s, lh = 153 * G.s, blanco = v('colorLogo') === 'Blanco';
    if (blanco) { ctx.shadowColor = 'rgba(11,11,13,.45)'; ctx.shadowBlur = 12 * G.s; ctx.shadowOffsetX = -2.6 * G.s; ctx.shadowOffsetY = 2 * G.s; }
    else { ctx.shadowColor = 'rgba(230,230,232,.48)'; ctx.shadowBlur = 9 * G.s; ctx.shadowOffsetX = -8.7 * G.s; ctx.shadowOffsetY = 5 * G.s; }
    ctx.drawImage(blanco ? h.img.logoBlanco : h.img.logo, cuadrado || feed ? (W - lw) / 2 : 251, G.y, lw, lh);
    sinSombra();
  }
};
