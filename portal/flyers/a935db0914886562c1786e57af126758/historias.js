/* Plantilla de la Secuencia de historias (1080×1920) de Ecos Viajes con sentido (dic 2026).
   Contrato: ver la plantilla de historias de GF Travel. Es distinta a las demás a propósito: la marca pide foto grande y de día,
   poco texto y nada de píldoras de colores.
   - hook: foto completa y frase en cursiva abajo.
   - info: foto arriba y, debajo, un panel hueso con destino, fecha y qué incluye (sin precio: va solo en el flyer).
   - cta: foto arriba y un panel oliva con el símbolo de la marca.
   Todo el texto queda entre y = 250 y y = 1620, fuera de lo que tapa Instagram. */
window.PlantillaHistorias = {
  fuentes: [
    { family: 'Ecos Cursiva', weight: 600, file: 'cormorant-italic-600.woff2' },
    { family: 'Ecos Poppins', weight: 400, file: 'poppins-400.woff2' },
    { family: 'Ecos Poppins', weight: 500, file: 'poppins-500.woff2' },
    { family: 'Ecos Poppins', weight: 600, file: 'poppins-600.woff2' }
  ],
  imagenes: { logo: 'logo-blanco.png', logoColor: 'logo-color.png', simbolo: 'simbolo-blanco.png' },
  muestra: { file: 'foto-muestra.jpg' },
  archivo: 'ecos',
  valores: {
    destino: 'Sicilia, Costa\nAmalfitana y Puglia', fecha: '17 de mayo 2027 · 20 días', incluye: 'Aéreos incluidos\nPensión completa con bebida\nVisitas con guía y entradas\nCoordinación permanente',
    cta: 'Escribime por WhatsApp', desde: 'Desde', moneda: 'usd', precio: '13.210', base: 'por persona, base doble', legales: 'Legajo N° 21241', whatsapp: '351 377-0112',
    hook: 'Hay un sur de Italia que *se recorre despacio*', hookBtn: 'Te cuento', ctaTitulo: 'Escribime y te cuento *cómo sigue*'
  },
  dibujar(tipo, ctx, h) {
    const W = 1080, H = 1920, X = 90, ANCHO = 900, v = id => h.v(id).trim();
    const C = { blanco: '#FFFFFF', hueso: '#F3EBE3', oliva: '#767D60', olivaProf: '#545B42', bronce: '#B7915E', broncePro: '#7A5A30', tinta: '#493124', claro: '#F0D9AE' };
    const cur = s => `600 ${s}px 'Ecos Cursiva'`, pop = (w, s) => `${w} ${s}px 'Ecos Poppins'`;
    const txt = (t, x, y, font, color, max) => { ctx.font = font; const m = ctx.measureText(t).width; if (max && m > max) ctx.font = font = font.replace(/([\d.]+)px/, (_, n) => (n * max / m) + 'px'); ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(t, x, y); return ctx.measureText(t).width; };
    const logo = (im, x, y, w) => ctx.drawImage(im, x, y, w, w * im.height / im.width);
    const recta = (x, y, w, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, 3); };
    // Texto en cursiva con *resaltado* y salto de línea automático: achica hasta que entra en maxL líneas
    const armar = (texto, tam, maxL) => {
      for (let s = tam; ; s -= 2) {
        ctx.font = cur(s); const sp = ctx.measureText(' ').width, ls = []; let hl = false;
        texto.split('\n').forEach(par => {
          let l = [], w = 0;
          par.trim().split(/\s+/).filter(Boolean).forEach(p => {
            const tr = []; let b = ''; for (const c of p) { if (c === '*') { if (b) tr.push([b, hl]); b = ''; hl = !hl; } else b += c; } if (b) tr.push([b, hl]);
            const pw = tr.reduce((a, q) => a + ctx.measureText(q[0]).width, 0);
            if (l.length && w + sp + pw > ANCHO) { ls.push(l); l = []; w = 0; }
            w += (l.length ? sp : 0) + pw; l.push({ tr, w: pw });
          });
          if (l.length) ls.push(l);
        });
        if ((ls.length <= maxL && ls.every(l => l.reduce((a, p) => a + p.w, 0) + sp * (l.length - 1) <= ANCHO)) || s <= 48) return { s, sp, ls, lh: s * .98 };
      }
    };
    const escribir = (a, y, color, res) => { ctx.font = cur(a.s); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; a.ls.forEach((l, i) => { let x = X; l.forEach((p, j) => { if (j) x += a.sp; p.tr.forEach(([t, r]) => { ctx.fillStyle = r ? res : color; ctx.fillText(t, x, y + a.lh * i + a.s * .76); x += ctx.measureText(t).width; }); }); }); return y + a.ls.length * a.lh; };
    // Botón: rectángulo hueso de puntas redondeadas
    const boton = (t, y, bg, color) => { ctx.font = pop(600, 42); const w = Math.min(ANCHO, ctx.measureText(t).width + 100); ctx.beginPath(); ctx.roundRect(X, y, w, 104, 52); ctx.fillStyle = bg; ctx.fill(); txt(t, X + 50, y + 67, pop(600, 42), color, w - 100); return y + 104; };
    // La foto ocupa la parte de arriba y el panel la de abajo: se corre para que lo que se ve sea el centro de la foto
    const fotoArriba = alto => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, alto); ctx.clip(); ctx.translate(0, -(H - alto) / 2); h.fondo(); const g = ctx.createLinearGradient(0, (H - alto) / 2 + 120, 0, (H - alto) / 2 + alto); g.addColorStop(0, `rgba(30,26,20,${Math.min(1, .34 * h.oscuro)})`); g.addColorStop(.75, 'rgba(30,26,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); };

    if (tipo === 'hook') {
      h.fondo();
      const a = armar(v('hook') || ' ', 132, 5), btn = v('hookBtn'), d = h.destino1(), alto = (d ? 70 : 0) + a.ls.length * a.lh + (btn ? 100 : 0);
      let y = 1620 - alto;
      const g = ctx.createLinearGradient(0, y - 340, 0, H), o = x => `rgba(30,26,20,${Math.min(1, x * h.oscuro)})`; g.addColorStop(0, o(0)); g.addColorStop(.42, o(.58)); g.addColorStop(1, o(.74)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      logo(h.img.logo, W - X - 190, 270, 190);
      if (d) { txt(d, X, y + 38, pop(500, 38), C.blanco, ANCHO); y += 70; }
      y = escribir(a, y, C.blanco, C.claro);
      if (btn) { const t = btn.replace(/\s*[→>]+\s*$/, ''), w = txt(t, X, y + 82, pop(600, 42), C.blanco, 760), x = X + w + 26, yy = y + 68; ctx.strokeStyle = C.blanco; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 56, yy); ctx.moveTo(x + 38, yy - 17); ctx.lineTo(x + 56, yy); ctx.lineTo(x + 38, yy + 17); ctx.stroke(); }
      return;
    }
    if (tipo === 'info') {
      const its = h.items().slice(0, 6), row = its.length > 5 ? 80 : 88, a = armar(v('destino') || ' ', 112, 3), fecha = v('fecha');
      const alto = a.ls.length * a.lh + (fecha ? 70 : 0) + 44 + its.length * row, top = Math.min(900, 1620 - alto - 80);
      ctx.fillStyle = C.hueso; ctx.fillRect(0, 0, W, H); fotoArriba(top);
      logo(h.img.logo, W - X - 190, 270, 190);
      let y = escribir(a, top + 80, C.olivaProf, C.broncePro);
      if (fecha) { txt(fecha, X, y + 56, pop(500, 40), C.tinta, ANCHO); y += 70; }
      y += 44;
      its.forEach((t, i) => { recta(X, y + i * row, ANCHO, C.bronce); txt(t, X, y + i * row + row / 2 + 16, pop(400, 40), C.tinta, ANCHO); });
      return;
    }
    // Llamado a la acción
    const a = armar(v('ctaTitulo') || ' ', 124, 4), precio = v('precio'), MON = { usd: 'USD ', ars: '$ ', $: '$ ', eur: '€ ' };
    const sub = v('ctaSub') || [v('fecha'), precio && [v('desde'), (MON[h.v('moneda')] || '') + precio].filter(Boolean).join(' ')].filter(Boolean).join(' · '), wa = v('whatsapp');
    const alto = a.ls.length * a.lh + (sub ? 74 : 0) + 56 + 104 + (wa ? 80 : 0) + 200, top = Math.max(620, Math.min(960, 1660 - alto - 80));
    ctx.fillStyle = C.oliva; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H - top); ctx.clip(); ctx.globalAlpha = .16; logo(h.img.simbolo, 420, 1240, 900); ctx.restore();
    fotoArriba(top);
    logo(h.img.logo, W - X - 190, 270, 190);
    let y = escribir(a, top + 80, C.blanco, C.claro);
    if (sub) { txt(sub, X, y + 58, pop(500, 38), C.blanco, ANCHO); y += 74; }
    y = boton(v('cta') || 'Escribime por WhatsApp', y + 56, C.hueso, C.olivaProf);
    if (wa) { txt('WhatsApp ' + wa, X, y + 66, pop(500, 40), C.blanco, ANCHO); y += 80; }
    if (h.vista) {   // Solo en la vista previa: dónde va el sticker de link (no sale en la descarga)
      const sy = Math.min(1520, y + 40);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.roundRect(X, sy, 560, 140, 28); ctx.stroke(); ctx.restore();
      txt('Acá va el sticker de link', X + 40, sy + 64, pop(500, 32), C.blanco); txt('Se agrega al publicar, no sale en la imagen', X + 40, sy + 102, pop(400, 22), C.blanco);
    }
    v('legales').split('\n').map(t => t.trim()).filter(Boolean).slice(0, 3).forEach((t, i) => txt(t, X, 1700 + i * 28, pop(400, 22), C.blanco, ANCHO));
  }
};
