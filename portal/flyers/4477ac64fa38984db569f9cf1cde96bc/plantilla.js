/* Plantilla de flyer de Aterrizar (sucursal Villa María), del PSD "flyer_2026_edith" (versión dic 2026).
   Historia 1080×1920 (réplica del PSD) y cuadrado 1080×1080 (adaptación).
   Estructura: frase manuscrita + destino arriba, debajo una píldora violeta con lo que incluye en una línea
   ("Aéreos - 7 Noches - ...") y una píldora blanca con el llamado a la acción; abajo la caja del precio, la ola y el logo.
   Tipografías del PSD: Gilroy Heavy y Medium (títulos, píldoras y precio) y Travellia (la frase de arriba).
   El PSD usa Gilroy Bold en "Reservá Hoy!": acá va en Heavy (no tenemos el .woff2 de Bold).
   La ola y el logo son imágenes sacadas del PSD (pin.png queda en la carpeta porque lo usan las historias).
   Contrato con flyers.html: ver la plantilla de GF Travel. */
window.PlantillaFlyer = {
  archivo: 'flyer',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'Gilroy AVM', weight: 500, file: 'gilroy-medium.woff2' },
    { family: 'Gilroy AVM', weight: 900, file: 'gilroy-heavy.woff2' },
    { family: 'Travellia AVM', weight: 400, file: 'travellia.woff2' }
  ],
  imagenes: { zocalo: 'zocalo.png', logo: 'logo.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Paquete', campos: [
      { id: 'frase', label: 'Frase de arriba (opcional)', max: 24, hint: 'Va en letra manuscrita. Dejala vacía para no mostrarla.', valor: 'Vivi el encanto de:' },
      { id: 'destino', label: 'Destino', tipo: 'textarea', filas: 2, max: 24, lineas: 2, hint: 'Corto. Máximo 2 líneas (Enter = salto de línea).', valor: 'Maragogi' },
      { id: 'fecha', label: 'Fecha / salida (opcional)', max: 20, hint: 'Si la cargás, va primera en la píldora violeta, en negrita.', valor: '' },
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 4, max: 80, lineas: 5, hint: 'Un ítem por línea, hasta 5. Van todos en la píldora violeta separados por guiones. Ej: Aéreos / 7 Noches / Traslados / Desayuno', valor: 'Aéreos\n7 Noches\nTraslados\nDesayuno' },
      { id: 'cta', label: 'Texto de la píldora blanca (opcional)', max: 32, hint: 'Texto libre: un llamado a la acción (Reservá Hoy!) u otra info (Cupos limitados, Salida grupal, Financiá en cuotas). Dejalo vacío para no mostrarla.', valor: 'Reservá Hoy!' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'desde', label: 'Texto superior', max: 10, valor: 'desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 10, hint: 'Solo el número. Si hay varios, el más bajo.', valor: '899' },
      { id: 'base', label: 'Aclaración', max: 28, valor: 'por persona - base doble' }
    ]}
  ],
  // Qué campo completa cada dato del ordenador de información (IA)
  ia: { destino: 'destino', fecha: 'fecha', incluye: 'incluye', cta: 'cta', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.7, max: 1.8, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura del título', hint: 'más a la izquierda = más abajo', min: -500, max: 100, step: 1, valor: 0 },
    { id: 'luz', label: 'Luz detrás del texto', hint: 'aclara la izquierda de la foto', min: 0, max: 2, step: 0.01, valor: 1 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, FONT = "'Gilroy AVM'";
    const C = { white: '#F9F7F7', violeta: '#5E2D89' };
    const font = (w, s) => `${w} ${s}px ${FONT}`;
    const fit = (t, w, s, maxW) => {
      ctx.font = font(w, s); const m = ctx.measureText(t).width;
      if (m <= maxW) return { size: s, w: m };
      const s2 = s * maxW / m; ctx.font = font(w, s2); return { size: s2, w: ctx.measureText(t).width };
    };
    const rrect = (x, y, w, hh, r) => {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r);
      ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };
    // Sombra suave del PSD en la frase y el destino (opacidad 40 %, ángulo 30°, distancia 3, tamaño 9)
    const sombra = sc => { ctx.shadowColor = 'rgba(11,11,13,.4)'; ctx.shadowBlur = 9 * sc; ctx.shadowOffsetX = -2.6 * sc; ctx.shadowOffsetY = 1.5 * sc; };
    const sinSombra = () => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; };
    const v = h.v;
    const cuadrado = h.formato === 'cuadrado', feed = h.formato === 'feed';
    // s = escala del bloque de arriba (frase, destino y píldoras); ps = escala del precio; zs = escala de ola y logo
    const L = cuadrado
      ? { s: .6, base: 232, minTecho: 30, ps: .64, py: 655, boxMax: 520, zs: .72, zh: .62, zy: 1080 - 360, luzH: H }
      : feed
      ? { s: .82, base: 304, minTecho: 46, ps: .8, py: 838, boxMax: 600, zs: .85, zh: .75, zy: 1350 - 435, luzH: 900 }
      : { s: 1, base: 362.4, minTecho: 110, ps: 1, py: 1245, boxMax: 700, zs: 1, zh: 1, zy: 1340, luzH: 1226 };
    const s = L.s, CX = 540;

    // 1. Foto y luz suave a la izquierda (como la capa "Luz suave" del PSD)
    h.fondo();
    const k = h.n('luz');
    const g = ctx.createLinearGradient(0, 0, 500, 0);
    g.addColorStop(0, `rgba(224,241,255,${Math.min(1, .3 * k)})`);
    g.addColorStop(1, 'rgba(224,241,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 500, L.luzH);
    ctx.textBaseline = 'alphabetic';

    // 2. Destino (1 o 2 líneas) con la frase arriba. La última línea queda fija y el título crece hacia arriba.
    const lines = v('destino').split('\n').map(x => x.trim()).filter(Boolean);
    const kd = h.n('tamDestino') || 1;
    let tSize = 185.3 * s * kd, lead = 160 * s * kd;
    ctx.font = font(900, tSize);
    let maxW = Math.max(1, ...lines.map(l => ctx.measureText(l).width));
    const tope = 960;
    if (maxW > tope) { const f = tope / maxW; tSize *= f; lead *= f; ctx.font = font(900, tSize); }
    h.aviso('destino', tSize < 185.2 * s * kd ? 'El texto es largo: se achicó para que entre.' : '');
    // Si el destino quedó más grande que el diseño, la frase sube lo que crecen las mayúsculas (así no queda tapada)
    let crece = 0, asc = 0;
    if (lines.length) { asc = ctx.measureText(lines[0]).actualBoundingBoxAscent; ctx.font = font(900, 185.3 * s); crece = Math.max(0, asc - ctx.measureText(lines[0]).actualBoundingBoxAscent); ctx.font = font(900, tSize); }
    const frase = v('frase').trim();
    const sobreFrase = 153.2 * s + crece;   // de la base de la primera línea del destino a la base de la frase (PSD)
    let lastBase = L.base - h.n('altura') * (cuadrado ? .6 : feed ? .75 : 1), firstBase = lastBase - lead * (lines.length - 1);
    // Que nada se salga por arriba: si el título (o la frase) queda muy arriba, todo el bloque baja
    const techo = firstBase - (frase ? sobreFrase + 75 * s : asc);
    if (techo < L.minTecho) { lastBase += L.minTecho - techo; firstBase += L.minTecho - techo; }
    if (frase) {
      ctx.font = `400 ${102.3 * s}px 'Travellia AVM'`; ctx.textAlign = 'center'; ctx.fillStyle = C.white;
      sombra(s); ctx.fillText(frase, CX, firstBase - sobreFrase); sinSombra();
    }
    ctx.font = font(900, tSize); ctx.fillStyle = C.white; ctx.textAlign = 'center';
    sombra(s); lines.forEach((l, i) => ctx.fillText(l, CX, firstBase + lead * i)); sinSombra();

    // 3. Píldora violeta: fecha (en negrita) + lo que incluye, en una línea separada por guiones.
    //    Si no entra, la letra se achica hasta un 80 % y después pasa a 2 líneas.
    const items = v('incluye').split(/\n| - /).map(x => x.trim()).filter(Boolean).slice(0, 5);
    const fecha = v('fecha').trim();
    const partes = (fecha ? [{ t: fecha, w: 900 }] : []).concat(items.map(t => ({ t, w: 500 })));
    const SEP = ' - ', pill = 63 * s, rad = 30.3 * s, pad = 30 * s, maxPill = (cuadrado ? 940 : 1000);
    let y = lastBase + 46.6 * s;   // arriba de la primera píldora (PSD: 409 con la base del destino en 362)
    const medir = (fila, sz) => fila.reduce((a, p, i) => { ctx.font = font(p.w, sz); return a + ctx.measureText((i ? SEP : '') + p.t).width; }, 0);
    const escribir = (fila, sz, x, by) => {
      ctx.textAlign = 'left';
      fila.forEach((p, i) => { const t = (i ? SEP : '') + p.t; ctx.font = font(p.w, sz); ctx.fillText(t, x, by); x += ctx.measureText(t).width; });
    };
    if (partes.length) {
      let sz = 37.5 * s, filas = [partes];
      const anchoTexto = maxPill - 2 * pad;
      const w1 = medir(partes, sz);
      if (w1 > anchoTexto) {
        if (anchoTexto / w1 >= .8 || partes.length < 2) sz *= anchoTexto / w1;   // entra en una línea achicando hasta 80 %
        else {
          // Dos líneas: se corta donde queden más parejas
          let mejor = 1, dif = Infinity;
          for (let c = 1; c < partes.length; c++) { const d = Math.abs(medir(partes.slice(0, c), sz) - medir(partes.slice(c), sz)); if (d < dif) { dif = d; mejor = c; } }
          filas = [partes.slice(0, mejor), partes.slice(mejor)];
          const mw = Math.max(...filas.map(f => medir(f, sz)));
          if (mw > anchoTexto) sz *= anchoTexto / mw;
        }
      }
      const anchos = filas.map(f => medir(f, sz)), wMax = Math.max(...anchos);
      const linea = 44 * s, alto = pill + linea * (filas.length - 1), ancho = wMax + 2 * pad;
      rrect(CX - ancho / 2, y, ancho, alto, rad); ctx.fillStyle = C.violeta; ctx.fill();
      ctx.fillStyle = C.white;
      ctx.font = font(500, sz); const capV = ctx.measureText('H').actualBoundingBoxAscent;
      filas.forEach((f, i) => escribir(f, sz, CX - anchos[i] / 2, y + (pill + capV) / 2 + linea * i));
      y += alto + 10 * s;
    }

    // 4. Píldora blanca con el llamado a la acción
    const cta = v('cta').trim();
    if (cta) {
      const f = fit(cta, 900, 47.5 * s, (maxPill - 80) * s);
      const ancho = Math.max(568 * s, f.w + 80 * s);
      rrect(CX - ancho / 2, y, ancho, pill, rad); ctx.fillStyle = C.white; ctx.fill();
      ctx.font = font(900, f.size); ctx.fillStyle = C.violeta; ctx.textAlign = 'center';
      // Centrado según la altura real de las mayúsculas (sin contar tildes ni la cola de la "y")
      const cap = ctx.measureText('H').actualBoundingBoxAscent;
      ctx.fillText(cta, CX, y + (pill + cap) / 2);
    }

    // 5. Ola, logo y precio
    const zs = L.zs;
    // La ola ocupa siempre todo el ancho; en el cuadrado se aplana (zh) para que no tape la foto
    ctx.drawImage(h.img.zocalo, -176, L.zy, 1402, 580 * L.zh);
    ctx.drawImage(h.img.logo, 538 - 344 * zs, L.zy + 182 * L.zh, 688 * zs, 168 * zs);   // mismo lugar sobre la ola que en el PSD

    const p = v('precio').trim();
    if (p) {
      const ps = L.ps, Y = L.py, mon = v('moneda');
      const nSize = 156 * ps, mSize = 113.6 * ps;
      ctx.font = font(900, nSize); let wn = ctx.measureText(p).width;
      ctx.font = font(900, mSize); let wm = ctx.measureText(' ' + mon).width;
      let k2 = Math.min(1, (L.boxMax - 73 * ps) / (wn + wm));   // la caja crece hasta un tope; después se achica el número
      const x0 = 44 * ps, textR = x0 + (wn + wm) * k2;
      const boxR = Math.max(551 * ps, textR + 29 * ps);
      rrect(-88, Y, boxR + 88, 243 * ps, 50 * ps); ctx.fillStyle = C.violeta; ctx.fill();
      ctx.fillStyle = C.white; ctx.textAlign = 'left';
      ctx.font = font(900, nSize * k2); ctx.fillText(p, x0, Y + 161 * ps);
      ctx.font = font(900, mSize * k2); ctx.fillText(' ' + mon, x0 + wn * k2, Y + 161 * ps);
      ctx.textAlign = 'right'; ctx.font = font(500, 67 * ps); ctx.fillText(v('desde'), textR, Y + 73 * ps);
      ctx.textAlign = 'center'; const fb = fit(v('base'), 500, 41.3 * ps, boxR - 40 * ps);
      ctx.font = font(500, fb.size); ctx.fillText(v('base'), (x0 + textR) / 2, Y + 202 * ps);
    }
  }
};
