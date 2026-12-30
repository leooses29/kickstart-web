/* Plantilla de flyer de Ecos Viajes con sentido (dic 2026). Estética del manual de marca y de los 4 estilos que se le
   presentaron a Paulina: Editorial, Cursiva, Lámina y Eco (campo "Estilo"). Cuando elija uno, dejarlo en `valor` y sacar los demás
   de `opciones`: los flyers guardados con otro estilo se siguen abriendo.
   La foto manda: en el flyer van solo destino, fecha, precio (opcional) y logo. "Qué incluye" no se dibuja: pasa a la Secuencia de historias.
   Contrato con flyers.html: ver la plantilla de GF Travel. h.fondo(x, y, w, h) dibuja la foto dentro de un recuadro (estilo Lámina). */
window.PlantillaFlyer = {
  archivo: 'ecos',
  formatos: [
    { id: 'historia', nombre: 'Historia', W: 1080, H: 1920 },
    { id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 },
    { id: 'cuadrado', nombre: 'Cuadrado', W: 1080, H: 1080 }
  ],
  // "Ecos Cursiva" es Cormorant Garamond itálica: se carga como normal para no tener que pedirla como itálica en cada texto
  fuentes: [
    { family: 'Ecos Cursiva', weight: 600, file: 'cormorant-italic-600.woff2' },
    { family: 'Ecos Romana', weight: 500, file: 'cormorant-500.woff2' },
    { family: 'Ecos Cinzel', weight: 400, file: 'cinzel-400.woff2' },
    { family: 'Ecos Poppins', weight: 400, file: 'poppins-400.woff2' },
    { family: 'Ecos Poppins', weight: 500, file: 'poppins-500.woff2' },
    { family: 'Ecos Poppins', weight: 600, file: 'poppins-600.woff2' }
  ],
  imagenes: { logo: 'logo-blanco.png', logoColor: 'logo-color.png' },
  muestra: { file: 'foto-muestra.jpg', ox: 0, oy: 0 },

  secciones: [
    { titulo: 'Estilo', campos: [
      { id: 'estilo', label: 'Estilo del flyer', tipo: 'botones', opciones: ['Editorial', 'Cursiva', 'Lámina', 'Eco'], valor: 'Editorial', hint: 'Los datos y la foto se mantienen al cambiar de estilo.' }
    ]},
    { titulo: 'Viaje', campos: [
      { id: 'destino', label: 'Destino o nombre del viaje', tipo: 'textarea', filas: 3, max: 60, lineas: 3, hint: 'Hasta 3 líneas (Enter = salto de línea). En Editorial se destaca la línea del medio, o la segunda si hay dos.', valor: 'Sicilia, Costa\nAmalfitana\ny Puglia' },
      { id: 'fecha', label: 'Fecha y duración', max: 40, hint: 'Ej: 17 de mayo 2027 · 20 días. Para un viaje a medida: Tu recorrido, tu tiempo', valor: '17 de mayo 2027 · 20 días' },
      { id: 'tipo', label: 'Tipo de viaje', max: 34, hint: 'Solo sale en el estilo Cursiva. Ej: Viaje diseñado a tu medida', valor: 'Salida grupal acompañada' }
    ]},
    { titulo: 'Precio', campos: [
      { id: 'showPrecio', label: 'Mostrar el precio', tipo: 'check', valor: true },
      { id: 'desde', label: 'Texto anterior', max: 14, valor: 'Desde', medio: true },
      { id: 'moneda', label: 'Moneda', tipo: 'select', opciones: ['usd', 'ars', '$', 'eur'], valor: 'usd', medio: true },
      { id: 'precio', label: 'Precio', max: 14, hint: 'Solo el número. Si lo dejás vacío, no sale.', valor: '13.210', medio: true },
      { id: 'base', label: 'Aclaración', max: 34, valor: 'por persona, base doble', medio: true }
    ]},
    { titulo: 'Letra chica', campos: [
      { id: 'legales', label: 'Texto legal', tipo: 'textarea', filas: 2, max: 170, lineas: 2, hint: 'Hasta 2 líneas. Sale solo cuando el flyer lleva precio.', valor: 'Tarifa en dólares, sujeta a disponibilidad. No incluye percepciones.' },
      { id: 'legajo', label: 'Legajo', max: 40, previo: 'Legajo N° 21241', hint: 'Sale siempre, con o sin precio.', valor: 'Legajo N° 21241' }
    ]},
    { titulo: 'Para las historias', campos: [
      { id: 'incluye', label: 'Qué incluye', tipo: 'textarea', filas: 4, max: 160, lineas: 5, hint: 'No sale en el flyer: pasa a la Secuencia de historias. Un ítem por línea.', valor: 'Aéreos incluidos\nPensión completa con bebida\nVisitas con guía y entradas\nCoordinación permanente' }
    ]}
  ],
  ia: { destino: 'destino', fechaLarga: 'fecha', etiqueta: 'tipo', incluye: 'incluye', precio: 'precio', moneda: 'moneda', aclaracion: 'base' },
  iaLineas: ['incluye'],
  ajustes: [
    { id: 'tam', label: 'Tamaño del título', min: .6, max: 1.4, step: .01, valor: 1 },
    { id: 'altura', label: 'Altura del texto', hint: 'más a la derecha = más arriba', min: 0, max: 400, step: 1, valor: 0 },
    { id: 'oscuro', label: 'Oscurecido detrás del texto', min: 0, max: 1.5, step: .01, valor: 1 }
  ],

  dibujar(ctx, h) {
    const W = h.W, H = h.H, v = id => h.v(id).trim(), estilo = h.v('estilo');
    const C = { blanco: '#FFFFFF', hueso: '#F3EBE3', oliva: '#767D60', olivaProf: '#545B42', tinta: '#493124' };
    const f = (fam, w, s) => `${w} ${s}px 'Ecos ${fam}'`, X = 90;
    // Medidas por formato: s = escala del texto, piso = hasta dónde llega el bloque de texto, logo = [ancho, y]
    const L = h.formato === 'historia' ? { s: 1, piso: 1658, logo: [190, 270], ley: 1712 } : h.formato === 'feed' ? { s: .86, piso: 1252, logo: [168, 72], ley: 1288 } : { s: .78, piso: 992, logo: [150, 60], ley: 1026 };
    const k = h.n('tam') || 1, sube = h.n('altura') * L.s, osc = a => Math.min(1, a * h.n('oscuro'));
    const medir = (t, font) => { ctx.font = font; return ctx.measureText(t).width; };
    const txt = (t, x, y, font, color, al = 'left') => { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillText(t, x, y); };
    // Mayúsculas con aire entre letras, dibujadas letra por letra (así sale igual en todos los navegadores)
    const anchoAire = (t, font, a) => { ctx.font = font; return [...t].reduce((s, c) => s + ctx.measureText(c).width + a, -a); };
    const aire = (t, x, y, font, a, color) => { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; [...t].forEach(c => { ctx.fillText(c, x, y); x += ctx.measureText(c).width + a; }); };
    const velo = (y0, y1, paradas) => { const g = ctx.createLinearGradient(0, y0, 0, y1); paradas.forEach(([p, a]) => g.addColorStop(p, `rgba(30,26,20,${osc(a)})`)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const logo = (im, x, y, w) => ctx.drawImage(im, x, y, w, w * im.height / im.width);

    const lineas = v('destino').split('\n').map(x => x.trim()).filter(Boolean);
    const MON = { usd: 'USD ', ars: '$ ', $: '$ ', eur: '€ ' };
    const precio = h.on('showPrecio') && v('precio') ? [v('desde'), (MON[h.v('moneda')] || '') + v('precio')].filter(Boolean).join(' ') : '';
    const base = precio ? v('base') : '';
    h.aviso('legales', precio && h.v('moneda') !== 'usd' && /d[óo]lar/i.test(v('legales')) ? 'Ojo: el texto legal habla de dólares y el precio está en otra moneda.' : '');
    h.aviso('tipo', estilo !== 'Cursiva' && v('tipo') ? 'En este estilo no se muestra.' : '');
    // Achica el título para que entre en el ancho y avisa
    const ajusta = (quiero, ancho, mide) => { const m = Math.max(1, ...lineas.map((l, i) => mide(l, quiero, i))), t = m > ancho ? quiero * ancho / m : quiero; h.aviso('destino', t < quiero * .97 ? 'El texto es largo: se achicó para que entre.' : ''); return t; };
    // Fecha y precio, uno debajo del otro. Devuelve el alto que ocupan
    const datos = [v('fecha') && ['fecha', v('fecha')], precio && ['precio', precio]].filter(Boolean);
    const altoDatos = datos.length * 56 * L.s;
    const datosEn = (x, y, color, al, ancho) => datos.forEach(([tipo, t], i) => {
      const yy = y + (i * 56 + 40) * L.s; let s = 39 * L.s;
      const b = tipo === 'precio' && base ? ' ' + base : '';
      const total = z => medir(t, f('Poppins', 500, z)) + (b ? medir(b, f('Poppins', 400, z * .78)) : 0);
      if (total(s) > ancho) s *= ancho / total(s);
      const x0 = al === 'center' ? x - total(s) / 2 : x;
      txt(t, x0, yy, f('Poppins', 500, s), color); if (b) txt(b, x0 + medir(t, f('Poppins', 500, s)), yy, f('Poppins', 400, s * .78), color);
    });
    const legales = (color, x = W / 2, al = 'center', y = L.ley, ancho = W - 180) => { [...(precio ? v('legales').split('\n').map(t => t.trim()).filter(Boolean).slice(0, 2) : []), v('legajo')].filter(Boolean).forEach((t, i) => { let s = 22; const m = medir(t, f('Poppins', 400, s)); if (m > ancho) s *= ancho / m; txt(t, x, y + i * 28, f('Poppins', 400, s), color, al); }); };

    if (estilo === 'Lámina') {   // Foto limpia, enmarcada en hueso, y el texto debajo
      const s = L.s, m = 48 * (h.formato === 'historia' ? 1 : .8), wl = 184 * s, ancho = W - X * 2 - wl - 40;
      const t = ajusta(88 * s * k, ancho, (l, z) => medir(l, f('Cursiva', 600, z))), lh = t * .98;
      const alto = lineas.length * lh + 18 * s + altoDatos, y = L.piso - sube - Math.max(alto, wl * .98), fin = y - 36 * s;
      ctx.fillStyle = C.hueso; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(m, m, W - m * 2, fin - m); ctx.clip(); h.fondo(m, m, W - m * 2, fin - m); ctx.restore();
      lineas.forEach((l, i) => txt(l, X, y + lh * i + t * .76, f('Cursiva', 600, t), C.olivaProf));
      datosEn(X, y + lineas.length * lh + 18 * s, C.tinta, 'left', ancho);
      logo(h.img.logoColor, W - X - wl, y, wl);
      legales(C.tinta, X, 'left');
      return;
    }

    h.fondo();
    if (estilo === 'Cursiva') {   // Título en cursiva abajo, sobre un velo
      const s = L.s, wl = 184 * s, ancho = W - X * 2;
      const t = ajusta(116 * s * k, ancho, (l, z) => medir(l, f('Cursiva', 600, z))), lh = t * .95;
      const pie = Math.max(altoDatos, 56 * s), alto = (v('tipo') ? 66 * s : 0) + lineas.length * lh + 30 * s + pie;
      let y = L.piso - sube - alto;
      velo(y - 300 * s, H, [[0, 0], [.42, .56], [1, .72]]);
      if (v('tipo')) { txt(v('tipo'), X, y + 36 * s, f('Poppins', 500, 36 * s), C.blanco); y += 66 * s; }
      lineas.forEach((l, i) => txt(l, X, y + lh * i + t * .76, f('Cursiva', 600, t), C.blanco));
      y += lineas.length * lh + 30 * s;
      datosEn(X, y + pie - altoDatos, C.blanco, 'left', ancho - wl - 64);
      // Logo abajo a la derecha; si la última línea del título llega hasta ahí, va en la esquina de arriba
      const ly = y + pie - wl * .98 + 8 * s, choca = ly < y - 20 * s && X + medir(lineas[lineas.length - 1] || '', f('Cursiva', 600, t)) > W - X - wl - 40;
      if (choca) logo(h.img.logo, W - X - L.logo[0], L.logo[1], L.logo[0]); else logo(h.img.logo, W - X - wl, ly, wl);
      legales(C.blanco, X, 'left');
      return;
    }
    if (estilo === 'Eco') {   // Círculo oliva y anillos que salen del símbolo
      const s = L.s, R = 500 * s, cx = 330 * s, cy = L.piso - 98 * s - sube, x = X * (s < 1 ? .8 : 1);
      [[690, 3, .85], [628, 6, .9], [566, 11, .95]].forEach(([r, g, a]) => { ctx.beginPath(); ctx.arc(cx, cy, r * s - g / 2, 0, Math.PI * 2); ctx.lineWidth = g; ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.stroke(); });
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = C.oliva; ctx.fill();
      const may = l => l.toUpperCase(), ancho = 690 * s;
      let t = ajusta(92 * s * k, ancho, (l, z) => medir(may(l), f('Cinzel', 400, z))), lh, alto, y;
      // Cada línea tiene que quedar adentro del círculo, con aire hasta el borde
      const entra = () => lineas.every((l, i) => { const dy = Math.max(Math.abs(y + lh * i + t * .1 - cy), Math.abs(y + lh * i + t * .9 - cy)); return dy < R && x + medir(may(l), f('Cinzel', 400, t)) <= cx + Math.sqrt(R * R - dy * dy) - 36 * s; });
      for (;; t *= .97) { lh = t * 1.12; alto = lineas.length * lh + 24 * s + altoDatos + (base ? 40 * s : 0); y = cy + 98 * s - alto; if (entra() || t < 40 * s) break; }
      lineas.forEach((l, i) => txt(may(l), x, y + lh * i + t * .86, f('Cinzel', 400, t), C.blanco));
      const y2 = y + lineas.length * lh + 24 * s;
      datos.forEach(([, d], i) => { let z = 38 * s; const m = medir(d, f('Poppins', 500, z)); if (m > ancho) z *= ancho / m; txt(d, x, y2 + (i * 56 + 40) * s, f('Poppins', 500, z), C.blanco); });
      if (base) txt(base, x, y2 + altoDatos + 26 * s, f('Poppins', 400, 29 * s), C.blanco);
      logo(h.img.logo, W - X - L.logo[0], L.logo[1], L.logo[0]);
      legales(C.blanco, x, 'left', L.ley, 640 * s);
      return;
    }
    // Editorial: serif y mayúsculas anchas, en escalera
    if (lineas.length === 1) { const m = /^(.+ y) (.+)$/i.exec(lineas[0]); if (m) lineas.splice(0, 1, m[1], m[2]); }   // "Turquía y Grecia" en una línea se parte en dos
    const s = L.s, ancho = W - X * 2, fuerte = lineas.length > 1 ? 1 : 0;
    const fam = i => i === fuerte ? 'f' : 'r';
    const mide = (l, z, i) => fam(i) === 'f' ? anchoAire(l.toUpperCase(), f('Poppins', 600, z * .89), z * .08) : medir(l, f('Romana', 500, z)) + z * .4;
    const quiero = 112 * s * k, t = ajusta(quiero, ancho, (l, z, i) => fam(i) === 'f' ? 0 : mide(l, z, i));   // la línea fuerte se ajusta sola
    const lf = lineas[fuerte] || '', tf = lf ? Math.min(t, t * ancho / Math.max(1, mide(lf, t, fuerte))) : t;
    const altos = lineas.map((l, i) => fam(i) === 'f' ? tf * 1.12 : t), alto = altos.reduce((a, b) => a + b, 0) + 40 * s + altoDatos;
    let y = L.piso - sube - alto - (h.formato === 'historia' ? 110 : 0);
    const y0 = y;
    velo(0, H, [[0, .26], [.3, .08], [Math.max(.31, (y0 - 260 * s) / H), .1], [Math.min(.98, (y0 + 80 * s) / H), .5], [1, .55]]);
    lineas.forEach((l, i) => {
      if (fam(i) === 'f') { const u = l.toUpperCase(), ft = f('Poppins', 600, tf * .89), a = tf * .08; aire(u, W / 2 - anchoAire(u, ft, a) / 2, y + altos[i] * .8, ft, a, C.blanco); }
      else { const w = medir(l, f('Romana', 500, t)), x = i < fuerte ? X + t * .36 : W - X - w - t * .5; txt(l, Math.max(X, x), y + t * .78, f('Romana', 500, t), C.blanco); }
      y += altos[i];
    });
    datosEn(W / 2, y + 40 * s, C.blanco, 'center', ancho);
    logo(h.img.logo, W - X - L.logo[0], L.logo[1], L.logo[0]);
    legales(C.blanco);
  }
};
