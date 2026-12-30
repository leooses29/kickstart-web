/* Plantilla de flyer de GF Travel, con dos diseños (campo "Diseño"):
   - Nuevo (dic 2026): replica el flyer "Sueños del Oeste". Título grande, recorrido, etiqueta amarilla, promo y precio.
   - Clásico: estética del PSD "estetica_2_final".
   La carpeta se llama con el id de la agencia en el portal (hash de su usuario), igual que portal/data/<id>.json,
   así que solo la ve la agencia que entra con ese usuario. La carga y usa portal/flyers.html.

   Contrato con flyers.html:
   - campos: lo que completa la agencia (secciones del formulario).
   - ajustes: deslizadores propios de esta plantilla (además de zoom y encuadre, que da flyers.html).
   - dibujar(ctx, h): dibuja el flyer. h.formato = id del formato elegido, h.W / h.H = tamaño. h.v(id) = texto de un campo, h.on(id) = casilla marcada,
     h.n(id) = valor de un ajuste, h.img[nombre] = imágenes cargadas, h.fondo() = dibuja la foto de fondo,
     h.aviso(id, texto) = muestra un aviso debajo de un campo. */
window.PlantillaFlyer = {
  archivo: 'flyer',
  // Formatos de descarga. El primero es el de inicio.
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  fuentes: [
    { family: 'Lexend Deca', weight: 300, file: 'lexend-deca-300.woff2' },
    { family: 'Lexend Deca', weight: 400, file: 'lexend-deca-400.woff2' },
    { family: 'Lexend Deca', weight: 700, file: 'lexend-deca-700.woff2' },
    { family: 'Lexend Deca', weight: 800, file: 'lexend-deca-800.woff2' }
  ],
  imagenes: { logoSup: 'logo-superior.png', logoInf: 'logo-inferior.png', isoBlanco: 'isotipo-blanco.svg', logoBlanco: 'logotipo-blanco.svg' },
  muestra: { file: 'foto-muestra-2.jpg', ox: 0, oy: 0 },

  // "previo": valor que toma el campo al abrir un flyer guardado antes de que el campo existiera
  secciones: [
    { titulo: 'Diseño', campos: [
      { id: 'diseno', label: 'Diseño del flyer', tipo: 'botones', opciones: ['Nuevo', 'Clásico'], valor: 'Nuevo', previo: 'Clásico', hint: 'Nuevo: suma recorrido, etiqueta y promo. Clásico: el de siempre.' }
    ]},
    { titulo: 'Paquete', campos: [
      { id: 'destino', label: 'Destino o nombre del viaje', tipo: 'textarea', filas: 2, max: 30, lineas: 2, hint: 'Corto. Máximo 2 líneas (Enter = salto de línea).', valor: 'Sueños\ndel Oeste' },
      { id: 'fecha', label: 'Fecha / salida', max: 32, hint: 'Ej: Enero 2027 · Salida 14/03 · 27 de Mayo al 12 de Junio 2027', valor: '27 de Mayo al 12 de Junio 2027' },
      { id: 'showFecha', label: 'Mostrar fecha', tipo: 'check', valor: true },
      { id: 'recorrido', label: 'Recorrido (diseño nuevo)', max: 110, previo: '', hint: 'Ciudades separadas por guiones. Si lo dejás vacío, en ese lugar sale "Qué incluye".', valor: 'Los Ángeles - San Diego - Las Vegas - Grand Canyon - Yosemite - San Francisco - Monterey - Miami' },
      { id: 'etiqueta', label: 'Etiqueta amarilla (diseño nuevo)', max: 24, previo: '', hint: 'Ej: Grupal Acompañada · 15 Noches. Si la dejás vacía, sale el llamado a la acción.', valor: 'Grupal Acompañada' },
      { id: 'incluye', label: 'Qué incluye', max: 48, hint: '2 a 4 ítems cortos separados por guiones.', valor: '15 Noches - Desayunos - Guía en español' },
      { id: 'cta', label: 'Llamado a la acción', max: 14, valor: 'Reservá Hoy' },
      { id: 'showCta', label: 'Mostrar llamado a la acción', tipo: 'check', valor: true }
    ]},
    { titulo: 'Promo (diseño nuevo)', campos: [
      { id: 'promo1', label: 'Para quién', max: 30, previo: '', hint: 'Si dejás los tres vacíos, el recuadro no sale.', valor: 'Primeros 10 pasajeros' },
      { id: 'promo2', label: 'Beneficio', max: 26, previo: '', valor: '100 usd de descuento' },
      { id: 'promo3', label: 'Condición', max: 40, previo: '', valor: 'Para reservas hasta el 10 de Enero' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'forma', label: 'Cómo mostrar el precio', tipo: 'botones', opciones: ['Precio', 'Entrega + cuotas'], valor: 'Precio', previo: 'Precio' },
      { id: 'desde', label: 'Texto superior', max: 18, valor: 'desde', medio: true, si: ['forma', 'Precio'] },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 16, hint: 'Solo el número. Si hay varios, el más bajo.', valor: '6590', si: ['forma', 'Precio'] },
      { id: 'entrega', label: 'Entrega', max: 14, previo: '', hint: 'Solo el número. Ej: 1700', valor: '', si: ['forma', 'Entrega + cuotas'] },
      { id: 'cuotas', label: 'Cantidad de cuotas', max: 2, previo: '', hint: 'Ej: 4', valor: '', medio: true, si: ['forma', 'Entrega + cuotas'] },
      { id: 'valorCuota', label: 'Valor de cada cuota', max: 14, previo: '', hint: 'Ej: 1245', valor: '', medio: true, si: ['forma', 'Entrega + cuotas'] },
      { id: 'base', label: 'Aclaración', max: 45, valor: 'por persona - base doble' }
    ]},
    { titulo: 'Legales', campos: [
      { id: 'legales', label: 'Texto legal', tipo: 'textarea', filas: 3, max: 300, lineas: 4, hint: 'Hasta 4 líneas. Si el precio es en pesos, cambiá la moneda acá también.',
        valor: 'Tarifa dinámica sujeta a disponibilidad. Incluye impuestos.\nTarifa expresada en moneda dólar estadounidense. Tarifa en BASE DOBLE.\nGF Travel SRL Leg 17169' }
    ]}
  ],
  // Qué campo completa cada dato del ordenador de información (IA)
  ia: { destino: 'destino', fechaLarga: 'fecha', recorrido: 'recorrido', etiqueta: 'etiqueta', promo1: 'promo1', promo2: 'promo2', promo3: 'promo3', incluye: 'incluye', cta: 'cta', precio: 'precio', moneda: 'moneda', aclaracion: 'base', forma: 'forma', entrega: 'entrega', cuotas: 'cuotas', valorCuota: 'valorCuota' },

  ajustes: [
    { id: 'tamDestino', label: 'Tamaño del destino', hint: 'agrandá los destinos cortos o achicá los largos', min: 0.7, max: 1.8, step: 0.01, valor: 1 },
    { id: 'altura', label: 'Altura del bloque de texto', hint: 'más a la derecha = más arriba', min: 0, max: 300, step: 1, valor: 170 },
    { id: 'oscuro', label: 'Oscurecido del fondo', min: 0, max: 1.3, step: 0.01, valor: 1 }
  ],

  dibujar(ctx, h) { return h.v('diseno') === 'Clásico' ? this.clasico(ctx, h) : this.nuevo(ctx, h); },

  // Precio en entrega + cuotas: null si está elegido el precio común. "cu" = texto antes del valor de la cuota.
  plan(h) {
    const v = id => h.v(id).trim(), si = v('forma') === 'Entrega + cuotas', ent = v('entrega'), n = v('cuotas'), val = v('valorCuota');
    h.aviso('entrega', si && !ent ? 'Falta la entrega.' : ''); h.aviso('valorCuota', si && !(n && val) ? 'Faltan la cantidad o el valor de las cuotas.' : '');
    return si ? { ent, val: n && val ? val : '', cu: `${ent ? '+ ' : ''}${n} ${n === '1' ? 'cuota' : 'cuotas'} de` } : null;
  },

  // ---------- Diseño nuevo: flyer "Sueños del Oeste" ----------
  nuevo(ctx, h) {
    const W = h.W, H = h.H, cua = h.formato === 'cuadrado', feed = h.formato === 'feed', v = id => h.v(id).trim();
    const C = { white: '#F9F7F7', yellow: '#FBB03B', red: '#990B07', dark: '#1A1B14' };
    const font = (w, s) => `${w} ${s}px 'Lexend Deca'`;
    const ancho = (t, w, s) => { ctx.font = font(w, s); return ctx.measureText(t).width; };
    const fit = (t, w, s, max) => { const m = ancho(t, w, s); return m <= max ? s : s * max / m; };
    // Texto dentro de un renglón de alto "lh" que empieza en "y"
    const txt = (t, x, y, w, s, lh, color, al = 'left') => { ctx.font = font(w, s); ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color; ctx.fillText(t, x, y + lh / 2 + s * .375); };
    // Etiqueta: esquinas superior derecha e inferior izquierda redondeadas
    const etiqueta = (t, y, s, lh, pad, arr, aba, bg) => {
      const f = fit(t, 700, s, 900 - pad * 2), w = ancho(t, 700, f) + pad * 2, hh = lh + arr + aba, x = W / 2 - w / 2, r = Math.min(hh, w / 2);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + hh); ctx.lineTo(x + r, y + hh); ctx.arcTo(x, y + hh, x, y + hh - r, r); ctx.closePath(); ctx.fillStyle = bg; ctx.fill();
      txt(t, W / 2, y + arr, 700, f, lh, C.white, 'center'); return y + hh;
    };
    // Recuadro pegado al borde derecho, con la esquina inferior izquierda redondeada
    const caja = (x, y, hh, r, bg) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(W + 2, y); ctx.lineTo(W + 2, y + hh); ctx.lineTo(x + r, y + hh); ctx.arcTo(x, y + hh, x, y + hh - r, r); ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); };

    // s = tamaño del bloque de arriba, ps = tamaño de promo y precio
    const L = cua
      ? { s: .72, ps: .72, iso: [500, 28, 80, 66], top: 112, minTop: 100, hueco: .7, base: 902, logo: [428, 926, 224, 37], ley: 976, leS: 16, leH: 21, v1: 720, v2: 640 }
      : feed
      ? { s: .85, ps: .85, iso: [491, 34, 98, 81], top: 136, minTop: 124, hueco: .85, base: 1130, logo: [398, 1154, 284, 47], ley: 1222, leS: 18, leH: 25, v1: 860, v2: 900 }
      : { s: 1, ps: 1, iso: [480, 41, 120, 99], top: 172, minTop: 150, hueco: 1, base: 1608, logo: [370, 1650, 340, 56], ley: 1732, leS: 20, leH: 27, v1: 1180, v2: 1420 };
    const s = L.s, g = L.hueco, ps = L.ps * ((cua || feed) && v('forma') === 'Entrega + cuotas' ? .92 : 1);

    // 1. Foto y oscurecido arriba y abajo
    h.fondo();
    const k = h.n('oscuro'), osc = a => `rgba(16,16,14,${Math.min(1, a * k)})`;
    const g1 = ctx.createLinearGradient(0, 0, 0, L.v1); g1.addColorStop(0, osc(.72)); g1.addColorStop(.7, osc(.58)); g1.addColorStop(1, osc(0));
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createLinearGradient(0, L.v2, 0, H); g2.addColorStop(0, osc(0)); g2.addColorStop(.6, osc(.85)); g2.addColorStop(1, osc(.85));
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(h.img.isoBlanco, ...L.iso);

    // 2. Fecha, título, recorrido (o qué incluye) y etiqueta (o llamado a la acción), de arriba hacia abajo
    let y = Math.max(L.minTop, L.top - (h.n('altura') - 170) * s);
    if (h.on('showFecha') && v('fecha')) y = etiqueta(v('fecha'), y, 34 * Math.max(s, .8), 34 * Math.max(s, .8), 44 * s, 13 * s, 17 * s, C.dark) + 20 * g;
    const lineas = v('destino').split('\n').map(x => x.trim()).filter(Boolean);
    if (lineas.length) {
      const quiero = 178 * s * (h.n('tamDestino') || 1), t = Math.min(...lineas.map(l => fit(l, 800, quiero, 960))), lh = t * 164 / 178;
      h.aviso('destino', t < quiero - .5 ? 'El texto es largo: se achicó para que entre.' : '');
      lineas.forEach((l, i) => txt(l, W / 2, y + lh * i, 800, t, lh, C.white, 'center'));
      y += lh * lineas.length + 26 * g;
    } else h.aviso('destino', '');
    const sub = v('recorrido') || v('incluye');
    if (sub) {
      // Corta entre ciudades y reparte en renglones parejos (1 a 3)
      const it = sub.split(/\s+[-–·|]\s+/).filter(Boolean), t = 32 * Math.max(s, .78), une = a => a.join(' - ');
      let mejor = [it];
      if (ancho(une(it), 700, t) > 960) for (let n = 2; n <= 3; n++) {
        let min = Infinity;
        const partir = (desde, n, hechas) => {
          if (n === 1) { const r = [...hechas, it.slice(desde)], m = Math.max(...r.map(a => ancho(une(a), 700, t))); if (m < min) { min = m; mejor = r; } return; }
          for (let i = desde + 1; i <= it.length - n + 1; i++) partir(i, n - 1, [...hechas, it.slice(desde, i)]);
        };
        if (it.length >= n) partir(0, n, []);
        if (min <= 960) break;
      }
      const f = Math.min(...mejor.map(a => fit(une(a), 700, t, 960)));
      mejor.forEach((a, i) => txt(une(a), W / 2, y + t * 1.44 * i, 700, f, t * 1.44, C.white, 'center'));
      y += t * 1.44 * mejor.length + 28 * g;
    }
    h.aviso('incluye', v('recorrido') && v('incluye') ? 'Con el recorrido cargado, esto no sale en el diseño nuevo.' : '');
    const et = v('etiqueta') || (h.on('showCta') ? v('cta') : '');
    if (et) y = etiqueta(et, y, 48 * s, 48 * s, 58 * s, 13 * s, 17 * s, C.yellow);

    // 3. Promo y precio: salen del borde derecho y se agrandan hacia la izquierda si el texto es largo
    const plan = this.plan(h), p = plan ? plan.ent || plan.val : v('precio'), promo = [[v('promo1'), 400, 26, 34, C.white], [v('promo2'), 700, 38, 48, C.yellow], [v('promo3'), 400, 24, 32, C.white]].filter(x => x[0]);
    const izq = 50 * ps, der = 40 * ps, mon = v('moneda'), aMon = ancho(mon, 700, 46 * ps) + 16 * ps;
    const tN = (plan ? 104 : 122) * ps, aCu = plan && plan.val ? ancho(plan.cu, 700, 29 * ps) + ancho(plan.val, 700, 62 * ps) + ancho(mon, 700, 30 * ps) + 24 * ps : 0;   // renglón de cuotas
    const pide = Math.max(502 * ps, ...promo.map(x => ancho(x[0], x[1], x[2] * ps) + izq + der), p ? ancho(p, 700, tN) + aMon + izq + der : 0, aCu ? aCu + izq + der : 0, p ? ancho(v('base'), 300, 25 * ps) + izq + der : 0);
    const X = Math.max(40, W - pide), libre = W - X - izq - der;
    let piso = L.base;
    if (plan && p) {
      const hh = (20 + 38 + (plan.ent ? 98 : 0) + (plan.val ? 70 : 0) + 6 + 34 + 26) * ps, Y = piso - hh; caja(X, Y, hh, 80 * ps, C.red);
      let yy = Y + 20 * ps;
      txt(plan.ent ? 'entrega de' : 'en', X + izq, yy, 300, 32 * ps, 38 * ps, C.white); yy += 38 * ps;
      if (plan.ent) {
        const f = fit(plan.ent, 700, tN, libre - aMon), an = ancho(plan.ent, 700, f);
        txt(plan.ent, X + izq, yy, 700, f, 98 * ps, C.white); txt(mon, X + izq + an + 16 * ps, yy + 42 * ps, 700, 42 * ps, 50 * ps, C.white); yy += 98 * ps;
      }
      if (plan.val) {
        // Todo el renglón apoyado en la misma línea de base
        const e = Math.min(1, libre / aCu), b = yy + 56 * ps; let x = X + izq;
        [[plan.cu, 29, C.yellow], [plan.val, 62, C.white], [mon, 30, C.white]].forEach(([t, z, c]) => { ctx.font = font(700, z * ps * e); ctx.textAlign = 'left'; ctx.fillStyle = c; ctx.fillText(t, x, b); x += ctx.measureText(t).width + 12 * ps * e; });
        yy += 70 * ps;
      }
      txt(v('base'), X + izq, yy + 6 * ps, 300, fit(v('base'), 300, 25 * ps, libre), 34 * ps, C.white);
      piso = Y - 8 * ps;
    } else if (p) {
      const hh = 232 * ps, Y = piso - hh; caja(X, Y, hh, 80 * ps, C.red);
      txt(v('desde'), X + izq, Y + 20 * ps, 300, 32 * ps, 38 * ps, C.white);
      const f = fit(p, 700, 122 * ps, libre - aMon), an = ancho(p, 700, f);
      txt(p, X + izq, Y + 58 * ps, 700, f, 114 * ps, C.white);
      txt(mon, X + izq + an + 16 * ps, Y + 108 * ps, 700, 46 * ps, 64 * ps, C.white);
      txt(v('base'), X + izq, Y + 172 * ps, 300, fit(v('base'), 300, 25 * ps, libre), 34 * ps, C.white);
      piso = Y - 8 * ps;
    }
    if (promo.length) {
      const hh = (48 + promo.reduce((a, x) => a + x[3], 0)) * ps; let yy = piso - hh; caja(X, yy, hh, 58 * ps, C.dark); yy += 22 * ps;
      promo.forEach(x => { txt(x[0], X + izq, yy, x[1], fit(x[0], x[1], x[2] * ps, libre), x[3] * ps, x[4]); yy += x[3] * ps; });
      piso -= hh;
    }
    if (y > piso && (p || promo.length)) h.aviso('destino', 'El bloque de texto llega hasta la promo: achicá el destino o subí el bloque.');

    // 4. Logo y legales
    ctx.drawImage(h.img.logoBlanco, ...L.logo);
    v('legales').split('\n').slice(0, 4).forEach((l, i) => txt(l, W / 2, L.ley + L.leH * i, 400, fit(l, 400, L.leS, 1000), L.leH, C.white, 'center'));
    h.aviso('legales', mon !== 'usd' && /d[óo]lar/i.test(v('legales')) ? 'Ojo: el texto legal habla de dólares y el precio está en otra moneda.' : '');
  },

  // ---------- Diseño clásico: PSD "estetica_2_final" ----------
  clasico(ctx, h) {
    const W = h.W, H = h.H, FONT = "'Lexend Deca'";
    const C = { white: '#F9F7F7', yellow: '#FBB03B', red: '#990B07', dark: '#1A1B14', legal: '#1A2020' };
    const font = (w, s) => `${w} ${s}px ${FONT}`;
    // Píldoras y caja de precio: esquinas superior derecha e inferior izquierda redondeadas
    const leaf = (x, y, w, hh, r, color) => {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + hh); ctx.lineTo(x + r, y + hh); ctx.arcTo(x, y + hh, x, y + hh - r, r); ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
    };
    // Achica el texto si no entra en maxW
    const fit = (t, w, s, maxW) => {
      ctx.font = font(w, s); const m = ctx.measureText(t).width;
      if (m <= maxW) return { size: s, w: m };
      const s2 = s * maxW / m; ctx.font = font(w, s2); return { size: s2, w: ctx.measureText(t).width };
    };
    const v = h.v;

    // Posiciones de cada formato. La historia replica el PSD; el cuadrado es una adaptación con el bloque de texto al 80 %.
    // "altura" (deslizador) sube el bloque de texto; 170 es la posición por defecto.
    const alt = h.n('altura') - 170;
    const L = h.formato === 'cuadrado'
      // Cuadrado: todo centrado y arriba (logo → fecha → destino → incluye → CTA), armado de arriba hacia abajo
      ? { s: .8, logoSup: [500, 34, 80, 66], cx: 540, arriba: 124 - alt * .5, titleMax: 900, fechaMinY: 110, incCx: 540, ctaCx: 540, centrado: true,
          px: 648, py: 676, ps: .72, logoInf: [325.5, 936, 429, 71], legX: 540, legY: 1030 }
      : h.formato === 'feed'
      ? { s: .92, logoSup: [483, 36, 114, 94], cx: 540, arriba: 158 - alt * .7, titleMax: 930, fechaMinY: 142, incCx: 540, ctaCx: 540, centrado: true,
          px: 648, py: 905, ps: .86, logoInf: [325.5, 1176, 429, 71], legX: 540, legY: 1274 }
      : { s: 1, logoSup: [470, 62, 133, 110], cx: 555.5, lastBase: 580 - alt, titleMax: 940, fechaMinY: 190, incCx: 566, ctaCx: 557,
          px: 648, py: 1432, logoInf: [314, 1726, 429, 71], legX: 543.4, legY: 1827.3 };
    const s = L.s;

    // 1. Foto y degradado (oscuro arriba a la izquierda → transparente)
    h.fondo();
    const k = h.n('oscuro'), a = x => Math.min(1, x * k), fy = H / 1920;
    const g = ctx.createLinearGradient(289.25, 6.1 * fy, 790.75, 1913.9 * fy);
    g.addColorStop(0, `rgba(49,30,30,${a(.85)})`);
    g.addColorStop(.30, `rgba(88,23,21,${a(.41)})`);
    g.addColorStop(.58, 'rgba(128,16,13,0)');
    g.addColorStop(1, 'rgba(128,16,13,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(h.img.logoSup, ...L.logoSup);
    ctx.textBaseline = 'alphabetic';

    // 2. Destino: crece hacia arriba, la última línea queda fija
    const lines = v('destino').split('\n').map(x => x.trim()).filter(Boolean);
    const kd = h.n('tamDestino') || 1;   // tamaño del destino elegido por la agencia
    let tSize = 154.4 * s * kd, lead = 137.2 * s * kd;
    ctx.font = font(800, tSize);
    let maxW = Math.max(1, ...lines.map(l => ctx.measureText(l).width));
    if (maxW > L.titleMax) { const f = L.titleMax / maxW; tSize *= f; lead *= f; ctx.font = font(800, tSize); maxW = Math.max(...lines.map(l => ctx.measureText(l).width)); }
    h.aviso('destino', tSize < 154.3 * s * kd ? 'El texto es largo: se achicó para que entre.' : '');
    const asc = lines.length ? ctx.measureText(lines[0]).actualBoundingBoxAscent : 0;
    const conFecha = h.on('showFecha') && v('fecha').trim();
    let firstBase, lastBase;
    if (L.arriba != null) {   // de arriba hacia abajo: la fecha arriba y el destino debajo
      firstBase = L.arriba + (conFecha ? (58 + 16) * s : 0) + asc;
      lastBase = firstBase + lead * (lines.length - 1);
    } else {                  // historia: la última línea queda fija y el destino crece hacia arriba
      lastBase = L.lastBase; firstBase = lastBase - lead * (lines.length - 1);
    }
    ctx.fillStyle = C.white; ctx.textAlign = 'center';
    lines.forEach((l, i) => ctx.fillText(l, L.cx, firstBase + lead * i));
    const titleTop = firstBase - asc, titleRight = L.cx + maxW / 2;

    // 3. Fecha: píldora oscura arriba del destino
    ctx.textAlign = 'left';
    if (conFecha) {
      const t = v('fecha').trim(), f = fit(t, 700, 36 * s, 700 * s);
      const w = f.w + 56 * s, hh = 58 * s, right = Math.min(W - 30, Math.max(titleRight + 13 * s, w + 40));
      const y = Math.max(L.fechaMinY, titleTop - 16 * s - hh), x = L.centrado ? L.cx - w / 2 : right - w;
      leaf(x, y, w, hh, hh, C.dark);
      ctx.font = font(700, f.size); ctx.fillStyle = C.white; ctx.fillText(t, x + 30 * s, y + 36.7 * s);
    }
    // 4. Qué incluye
    const incY = lastBase + 23 * s, ctaY = incY + 74 * s;
    if (v('incluye').trim()) {
      const t = v('incluye').trim(), f = fit(t, 700, 30.4 * s, 860 * (s < 1 ? 1.1 * s : 1));
      h.aviso('incluye', f.size < 30.3 * s ? 'Texto largo: se achicó. Probá abreviarlo.' : '');
      const w = f.w + 92 * s, x = L.incCx - w / 2; leaf(x, incY, w, 58 * s, 58 * s, C.yellow);
      ctx.font = font(700, f.size); ctx.fillStyle = C.white; ctx.fillText(t, x + 52 * s, incY + 36.7 * s);
    } else h.aviso('incluye', '');
    // 5. Llamado a la acción
    if (h.on('showCta') && v('cta').trim()) {
      const t = v('cta').trim(), f = fit(t, 700, 49.9 * s, 800 * s);
      const w = f.w + 81 * s, x = L.ctaCx - w / 2; leaf(x, ctaY, w, 58 * s, 58 * s, C.yellow);
      ctx.font = font(700, f.size); ctx.fillStyle = C.white; ctx.fillText(t, x + 49 * s, ctaY + 43.1 * s);
    }
    // 6. Precio (sin precio cargado, no va la caja)
    // La caja sale del borde derecho y se agranda hacia la izquierda si el precio es largo (en vez de achicar el número).
    // ps = tamaño del bloque de precio (1 = como el PSD).
    const plan = this.plan(h), p = plan ? '' : v('precio').trim(), ps = L.ps || 1,
      Y = L.py + 178 * (1 - ps) - (h.formato === 'feed' && plan && plan.ent && plan.val ? 78 * ps : 0);   // con cuotas la caja es más alta: sube para no pisar la franja del logo
    if (plan && (plan.ent || plan.val)) {
      const mon = v('moneda'), m = (t, w, z) => { ctx.font = font(w, z * ps); return ctx.measureText(t).width; }, gap = 12 * ps;
      const aE = plan.ent ? m(plan.ent, 700, 100) + m(mon, 700, 42) + 16 * ps : 0, aC = plan.val ? m(plan.cu, 700, 28) + m(plan.val, 700, 58) + m(mon, 700, 28) + gap * 2 : 0;
      const X = Math.max(40, Math.min(L.px + 432 * (1 - ps), W - Math.max(aE, aC, m(v('base'), 300, 24)) - 82 * ps)), x0 = X + 42 * ps, libre = W - x0 - 40 * ps;
      const renglon = (b, l, ancho) => { const e = Math.min(1, libre / ancho); let x = x0; l.forEach(([t, z, c]) => { ctx.font = font(700, z * ps * e); ctx.fillStyle = c; ctx.fillText(t, x, b); x += ctx.measureText(t).width + gap * e; }); };
      const hh = (plan.ent && plan.val ? 262 : 184) * ps; leaf(X, Y, W - X + 200, hh, 80 * ps, C.red);
      ctx.textAlign = 'left'; ctx.fillStyle = C.white; ctx.font = font(300, 32 * ps); ctx.fillText(plan.ent ? 'entrega de' : 'en', x0, Y + 44 * ps);
      let b = Y + 44 * ps;
      if (plan.ent) renglon(b += 88 * ps, [[plan.ent, 100, C.white], [mon, 42, C.white]], aE);
      if (plan.val) renglon(b += 70 * ps, [[plan.cu, 28, C.yellow], [plan.val, 58, C.white], [mon, 28, C.white]], aC);
      ctx.fillStyle = C.white; ctx.font = font(300, fit(v('base'), 300, 24 * ps, libre).size); ctx.fillText(v('base'), x0, Y + hh - 20 * ps);
    }
    if (p) {
      ctx.font = font(700, 119.3 * ps);
      const anchoNum = ctx.measureText(p).width, sobra = (34 + 46 + 40) * ps;   // margen izq. + moneda + margen der.
      const X = Math.max(40, Math.min(L.px + 432 * (1 - ps), W - (anchoNum + sobra)));
      leaf(X, Y, W - X + 200, 178 * ps, 80 * ps, C.red);
      ctx.fillStyle = C.white; ctx.textAlign = 'left';
      ctx.font = font(300, 33.3 * ps); ctx.fillText(v('desde'), X + 44 * ps, Y + 44 * ps);
      const fp = fit(p, 700, 119.3 * ps, W - X - sobra);
      ctx.font = font(700, fp.size); ctx.fillText(p, X + 34 * ps, Y + 137 * ps);
      ctx.save(); ctx.translate(X + 34 * ps + fp.w + 46 * ps, Y + 93 * ps); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
      const fm = fit(v('moneda'), 700, 47 * ps, 160 * ps); ctx.font = font(700, fm.size); ctx.fillText(v('moneda'), 0, 0); ctx.restore();
      ctx.textAlign = 'left'; ctx.font = font(300, fit(v('base'), 300, 24 * ps, Math.max(340 * ps, W - X - 60 * ps)).size); ctx.fillText(v('base'), X + 41 * ps, Y + 160 * ps);
    }
    h.aviso('legales', v('moneda') !== 'usd' && /d[óo]lar/i.test(v('legales')) ? 'Ojo: el texto legal habla de dólares y el precio está en otra moneda.' : '');
    // 7. Logo inferior y legales. En el cuadrado van sobre una franja clara para que se lean con cualquier foto.
    if (h.formato !== 'historia') {
      const yf = H - (h.formato === 'feed' ? 250 : 210), f = ctx.createLinearGradient(0, yf, 0, H);
      f.addColorStop(0, 'rgba(249,247,247,0)'); f.addColorStop(.45, 'rgba(249,247,247,.82)'); f.addColorStop(1, 'rgba(249,247,247,.92)');
      ctx.fillStyle = f; ctx.fillRect(0, yf, W, H - yf);
    }
    ctx.drawImage(h.img.logoInf, ...L.logoInf);
    ctx.fillStyle = C.legal; ctx.textAlign = 'center';
    v('legales').split('\n').slice(0, 4).forEach((l, i) => { const f = fit(l, 700, 20.1, 1000); ctx.font = font(700, f.size); ctx.fillText(l, L.legX, L.legY + 19.9 * i); });
  }
};
