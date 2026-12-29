/* Plantilla del Generador de PDFs: GF Travel (estética del PDF "Sueños del Oeste + Miami", dic 2026).
   La carpeta se llama con el id de la agencia en el portal, igual que portal/flyers/<id>.
   Contrato con portal/pdfs.html y portal/js/pdf/motor.js:
   - fuentes (.ttf, para que el PDF las pueda incluir), css (todo bajo .kpdf), base (textos por defecto de un PDF nuevo).
   - armar(d, h): recibe los datos y devuelve { hojas: ['<section class="hoja">…'], itinerario: [{ desde, hasta, titulo }], avisos: [] }.
     h = MotorPDF (medir, paginar, txt, velos) + h.url(archivo de esta carpeta). Un dato vacío no se muestra: nunca queda un hueco ni un corchete. */
window.PlantillaPDF = {
  agencia: 'GF Travel',
  archivo: 'GF Travel',
  fuentes: [300, 400, 700, 800].map(w => ({ family: 'Lexend Deca', weight: w, file: `lexend-deca-${w}.ttf` })),
  base: {
    precio: { desde: 'desde', monto: '', moneda: 'usd', base: 'por persona - base doble', forma: 'precio', entrega: '', cuotas: '', valorCuota: '' },
    pasos: [
      { titulo: 'Escribinos', texto: 'Confirmamos lugares y precio del día.' },
      { titulo: 'Señá tu lugar', texto: 'Con la seña queda firme la reserva.' },
      { titulo: 'Pagá el saldo', texto: 'Antes de viajar, en la fecha acordada.' }
    ],
    cierre: 'Reservá Hoy', contacto: '@gftravelcerro',
    legales: 'Tarifa dinámica sujeta a disponibilidad. Incluye impuestos. Tarifa expresada en moneda dólar estadounidense. Tarifa en BASE DOBLE. GF Travel SRL Leg 17169'
  },
  css: `
.kpdf,.kpdf *{box-sizing:border-box}
.kpdf .hoja,.kpdf{font-family:"Lexend Deca",system-ui,sans-serif;font-kerning:none;font-variant-ligatures:none;color:#1a1b14;font-weight:400;line-height:1.5;letter-spacing:0;text-align:left}
.kpdf .hoja{position:relative;width:794px;height:1123px;overflow:hidden;background:#fff}
.kpdf h1,.kpdf h2,.kpdf h3,.kpdf p{margin:0;letter-spacing:0;text-transform:none;font-family:inherit}
.kpdf img{display:block;max-width:none}.kpdf svg{flex-shrink:0}
.kpdf .fl{display:inline-block;height:.62em;width:.88em;vertical-align:.02em;margin:0 .12em}
.kpdf .foto{object-fit:cover}
.kpdf .ala{display:inline-block;color:#f9f7f7;background:#1a1b14;font-weight:700}
.kpdf .cab{position:absolute;left:56px;top:48px;width:682px;height:45px;display:flex;justify-content:space-between;align-items:center}
.kpdf .cab .ala{border-radius:0 34px 0 34px;padding:7px 24px 9px;font-size:15px;line-height:18px}
.kpdf .cuerpo{position:absolute;left:56px;top:121px;width:682px}
.kpdf .pie{position:absolute;left:0;bottom:0;width:794px;height:64px;background:#990b07;padding:0 56px;display:flex;align-items:center;justify-content:space-between;color:#f9f7f7;font-size:13px}
.kpdf h1{font-size:40px;line-height:46px;font-weight:800;color:#990b07;text-wrap:balance}
.kpdf h2{font-size:24px;line-height:30px;font-weight:700;color:#990b07}
.kpdf b{font-weight:700}
.kpdf .dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}
.kpdf .inc{display:flex;gap:14px}.kpdf .inc h3{font-size:17px;line-height:23px;font-weight:700;color:#1a1b14}.kpdf .inc p{font-size:14px;line-height:20px}
.kpdf .fila{display:flex;border-bottom:1px solid #d9d3d2;font-size:14px;line-height:20px}.kpdf .fila>div{padding:9px 12px;overflow-wrap:anywhere}
.kpdf .fila.t>div{overflow-wrap:normal}.kpdf .fila.t{background:#1a1b14;color:#f9f7f7;font-weight:700;border-bottom:0}
.kpdf .der{text-align:right}
.kpdf .linea{font-size:15px;line-height:24px}
.kpdf .dia{display:flex;gap:24px}.kpdf .dia .n{flex:0 0 104px}.kpdf .dia .n div{background:#990b07;color:#f9f7f7;border-radius:0 36px 0 36px;padding:8px 6px 10px;font-size:16px;line-height:18px;font-weight:700;text-align:center}
.kpdf .dia .c{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.kpdf .dia h3{font-size:19px;line-height:26px;font-weight:700;color:#1a1b14}
.kpdf .dia p{font-size:15px;line-height:23px;text-wrap:pretty}.kpdf .dia .no{font-size:13px;line-height:20px}
.kpdf .promo{background:#1a1b14;color:#f9f7f7}.kpdf .promo .d{font-weight:700;color:#fbb03b}
.kpdf .precio{background:#990b07;color:#f9f7f7;border-radius:0 0 0 60px;padding:16px 40px 20px 36px;font-weight:300}
.kpdf .precio .a{font-size:22px;line-height:26px}.kpdf .precio .m{display:flex;align-items:flex-end;gap:12px;font-weight:700;white-space:nowrap}.kpdf .precio .u{font-size:32px;line-height:44px}.kpdf .precio .b{font-size:17px;line-height:24px}
.kpdf .cu{font-weight:700;white-space:nowrap;color:#fbb03b}
.kpdf .paso{display:flex;flex-direction:column;gap:6px}.kpdf .paso .n{font-size:40px;line-height:44px;font-weight:800;color:#990b07}.kpdf .paso h3{font-size:17px;line-height:23px;font-weight:700;color:#1a1b14}.kpdf .paso p{font-size:14px;line-height:21px}
.kpdf .ficha{display:flex;gap:28px}.kpdf .ficha h3{font-size:22px;line-height:28px;font-weight:700;color:#1a1b14}.kpdf .ficha p{font-size:15px;line-height:23px}.kpdf .ficha .e{font-size:14px;line-height:24px}
.kpdf .fin{position:absolute;left:0;bottom:0;width:794px;background:#990b07;border-radius:0 90px 0 0;padding:32px 56px 28px;color:#f9f7f7}
`,
  armar(d, h) {
    const t = h.txt, avisos = [], A = 682, si = v => !!String(v || '').trim();
    const ISO = (c, w, a) => `<img src="${h.url(`isotipo-${c}.svg`)}" alt="GF Travel" style="width:${w}px;height:${a}px">`;
    const LOGO = (w, a) => `<img src="${h.url('logotipo-blanco.svg')}" alt="GF travel" style="width:${w}px;height:${a}px">`;
    const foto = (f, estilo, alt, extra = '') => `<img class="foto" ${/^https?:/.test(f.url) ? 'crossorigin="anonymous"' : ''} src="${h.esc(f.url)}" alt="${h.esc(alt)}" ${extra} style="${estilo};object-position:${f.x == null ? 50 : f.x}% ${f.y == null ? 50 : f.y}%">`;
    // Achica un texto hasta que entre: prueba tamaños de mayor a menor
    const entra = (max, min, prueba) => { for (let s = max; s > min; s -= 2) if (prueba(s)) return s; return min; };
    const nombre = h.limpio(d.titulo).replace(/\s+/g, ' ').trim() || 'Tu viaje';

    const m = d.precio || {}, p = d.promo || {}, hayPromo = si(p.titulo) || si(p.destacado) || si(p.detalle), plan = m.forma === 'plan', hayCuotas = plan && si(m.cuotas) && si(m.valorCuota), hayPrecio = plan ? si(m.entrega) || hayCuotas : si(m.monto);
    const cifra = ancho => {
      const html = s => `<div class="m" style="width:max-content"><div style="font-size:${s}px;line-height:80px">${t(m.monto)}</div><div class="u">${t(m.moneda)}</div></div>`;
      return html(entra(84, 40, s => h.medir(html(s), 5).w <= ancho));
    };
    // Entrega + cuotas: la entrega grande y las cuotas en un renglón debajo
    const cajaPlan = (w, estilo) => {
      const libre = w - 92, cant = h.limpio(m.cuotas).trim();
      const ent = s => `<div class="m" style="width:max-content"><div style="font-size:${s}px;line-height:70px">${t(m.entrega)}</div><div class="u" style="font-size:30px;line-height:38px">${t(m.moneda)}</div></div>`;
      const cuo = s => `<div class="cu" style="width:max-content;font-size:${s}px;line-height:46px">${si(m.entrega) ? '+ ' : ''}${t(cant)} ${cant === '1' ? 'cuota' : 'cuotas'} de <span style="font-size:${s * 2}px;color:#f9f7f7">${t(m.valorCuota)}</span> <span style="color:#f9f7f7">${t(m.moneda)}</span></div>`;
      return `<div class="precio" style="width:${w}px;${estilo}"><div class="a">${si(m.entrega) ? 'entrega de' : 'en'}</div>${si(m.entrega) ? ent(entra(72, 36, s => h.medir(ent(s), 5).w <= libre)) : ''}${hayCuotas ? cuo(entra(22, 12, s => h.medir(cuo(s), 5).w <= libre + 20)) : ''}<div class="b" style="margin-top:4px">${t(m.base)}</div></div>`;
    };
    const cajaPrecio = (w, estilo) => plan ? cajaPlan(w, estilo) : `<div class="precio" style="width:${w}px;${estilo}">${si(m.desde) ? `<div class="a">${t(m.desde)}</div>` : ''}${cifra(w - 92)}<div class="b">${t(m.base)}</div></div>`;

    // ---------- 1. Portada ----------
    const portada = () => {
      const yPromo = plan ? 694 : 722, yPrecio = plan ? 808 : 836, tope = hayPromo ? (hayPrecio ? yPromo : yPrecio) : hayPrecio ? yPrecio : 990;
      const centro = s => `<div style="display:flex;flex-direction:column;align-items:center;gap:14px;width:${A}px">
${si(d.fechas) ? `<div class="ala" style="border-radius:0 44px 0 44px;padding:9px 30px 11px;font-size:24px;line-height:24px">${t(d.fechas)}</div>` : ''}
<h1 style="font-size:${s}px;line-height:${Math.round(s * .95)}px;text-align:center;color:#f9f7f7;max-width:${A}px">${t(d.titulo || 'Tu viaje')}</h1>
${si(d.etiqueta) ? `<div class="ala" style="background:#fbb03b;border-radius:0 52px 0 52px;margin-top:10px;padding:8px 38px 12px;font-size:32px;line-height:32px;white-space:nowrap">${t(d.etiqueta)}</div>` : ''}
${si(d.distintivo) ? `<div class="ala" style="background:#f9f7f7;color:#990b07;border-radius:0 48px 0 48px;margin-top:2px;padding:10px 34px 13px;font-size:25px;line-height:25px;font-weight:800;white-space:nowrap">${t(d.distintivo)}</div>` : ''}
${si(d.recorrido) ? `<p style="margin-top:4px;font-size:21px;line-height:31px;font-weight:700;text-align:center;max-width:620px;text-wrap:balance;color:#f9f7f7">${t(d.recorrido).replace(/ - /g, '&nbsp;- ')}</p>` : ''}
</div>`;
      const palabra = s => Math.max(...nombre.split(' ').map(x => h.medir(`<h1 style="font-size:${s}px;width:max-content">${h.esc(x)}</h1>`, 5).w));
      const s = entra(nombre.includes(' ') ? 112 : 150, 48, k => palabra(k) <= A && h.medir(`<h1 style="font-size:${k}px;line-height:100px;max-width:${A}px;text-align:center">${t(d.titulo)}</h1>`, A).h <= 210 && 206 + h.medir(centro(k), A).h <= tope - 12);
      if (206 + h.medir(centro(s), A).h > tope) avisos.push('La portada tiene mucho texto: acortá el título o el recorrido.');
      if (h.medir(centro(s), A).w > A + 1) avisos.push('La etiqueta o el distintivo de la portada son muy largos y se salen del ancho.');
      const rgb = '16,16,14', velo = [{ y: 0, h: 900, rgb, c: [[0, .78], [.76, .6], [1, 0]] }, { y: 843, h: 280, rgb, c: [[0, 0], [1, .85]] }];
      return `<section class="hoja" style="background:#1a1b14;color:#f9f7f7">
${d.portada ? foto(d.portada, 'position:absolute;left:0;top:0;width:794px;height:1123px', nombre, `data-velo='${JSON.stringify(velo)}'`) + h.velos(velo) : ''}
<div style="position:absolute;left:351px;top:64px">${ISO('blanco', 92, 76)}</div>
<div style="position:absolute;left:56px;top:206px">${centro(s)}</div>
${hayPromo ? `<div class="promo" style="position:absolute;right:0;${hayPrecio ? `bottom:${1123 - yPrecio}px` : `top:${yPrecio}px`};width:400px;border-radius:0 0 0 40px;padding:16px 32px 18px 36px">${si(p.titulo) ? `<div style="font-size:17px;line-height:23px">${t(p.titulo)}</div>` : ''}${si(p.destacado) ? `<div class="d" style="font-size:25px;line-height:31px">${t(p.destacado)}</div>` : ''}${si(p.detalle) ? `<div style="font-size:15px;line-height:21px">${t(p.detalle)}</div>` : ''}</div>` : ''}
${hayPrecio ? `<div style="position:absolute;right:0;top:${yPrecio}px">${cajaPrecio(400, '')}</div>` : ''}
<div style="position:absolute;left:56px;top:1032px">${LOGO(218, 35)}</div>
</section>`;
    };

    // ---------- Piezas ----------
    const TICK = '<svg aria-hidden="true" width="36" height="36" viewBox="0 0 66 66"><path d="M0 0H26A40 40 0 0 1 66 40V66H40A40 40 0 0 1 0 26Z" fill="#fbb03b"></path><path d="M18 34L29 45L49 22" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
    const inc = x => `<div class="inc">${TICK}<div>${si(x.titulo) ? `<h3>${t(x.titulo)}</h3>` : ''}${si(x.detalle) ? `<p>${t(x.detalle)}</p>` : ''}</div></div>`;
    // Tabla que se puede cortar entre hojas: solo columnas con datos; el encabezado se repite
    const tabla = (cols, filas) => {
      const vis = cols.filter(c => filas.some(f => si(f[c.k]))), tot = vis.reduce((s, c) => s + c.w, 0);
      const celdas = (f, tit) => vis.map((c, i) => `<div class="${c.der ? 'der' : ''}" style="flex:0 0 ${(c.w / tot * 100).toFixed(3)}%${!tit && !i ? ';font-weight:700' : ''}">${t(tit ? c.n : f[c.k])}</div>`).join('');
      const cab = `<div class="fila t">${celdas(null, true)}</div>`;
      return [{ html: cab, antes: 14, pega: true }, ...filas.map((f, i) => ({ html: `<div class="fila">${celdas(f)}</div>`, antes: 0, repite: i ? cab : '' }))];
    };
    const h2 = (x, antes = 30) => ({ html: `<h2>${x}</h2>`, antes, pega: true });

    // ---------- 2. El paquete ----------
    const B = [], inclu = (d.incluye || []).filter(x => si(x.titulo) || si(x.detalle));
    if (inclu.length) {
      B.push({ html: '<h1>El paquete incluye</h1>', pega: true });
      for (let i = 0; i < inclu.length; i += 2) B.push({ html: `<div class="dos">${inc(inclu[i])}${inclu[i + 1] ? inc(inclu[i + 1]) : ''}</div>`, antes: 20 });
    }
    const vu = (d.vuelos || []).filter(x => si(x.ruta) || si(x.fecha) || si(x.vuelo));
    if (vu.length) B.push(h2('Vuelos'), ...tabla([{ k: 'tramo', n: 'Tramo', w: 13 }, { k: 'fecha', n: 'Fecha', w: 17 }, { k: 'ruta', n: 'Ruta', w: 35 }, { k: 'horario', n: 'Sale - Llega', w: 20 }, { k: 'vuelo', n: 'Vuelo', w: 15 }], vu));
    const ho = (d.hoteles || []).filter(x => si(x.nombre) || si(x.destino));
    if (ho.length === 1 && (ho[0].foto || si(ho[0].descripcion))) {
      const x = ho[0], dato = (n, v) => si(v) ? `<div class="e"><b>${n}:</b> ${t(v)}</div>` : '';
      B.push(h2('Tu hotel'), { antes: 14, html: `<div class="ficha">${x.foto ? foto(x.foto, 'width:380px;height:300px;border-radius:0 60px 0 60px;flex-shrink:0', x.nombre) : ''}<div style="display:flex;flex-direction:column;gap:12px;min-width:0"><h3>${t(x.nombre || x.destino)}</h3>${si(x.descripcion) ? `<p>${t(x.descripcion)}</p>` : ''}<div>${dato('Ubicación', x.zona || (x.nombre ? x.destino : ''))}${dato('Habitación', x.habitacion)}${dato('Régimen', x.regimen)}${dato('Noches', x.noches)}</div></div></div>` });
    } else if (ho.length) B.push(h2('Dónde dormís'), ...tabla([{ k: 'destino', n: 'Destino', w: 30 }, { k: 'nombre', n: 'Hotel (o similar)', w: 44 }, { k: 'habitacion', n: 'Habitación', w: 22 }, { k: 'regimen', n: 'Régimen', w: 22 }, { k: 'noches', n: 'Noches', w: 17, der: true }], ho));
    const no = (d.noIncluye || []).filter(si);
    if (no.length) B.push(h2('No incluye'), ...no.map((x, i) => ({ html: `<div class="linea">${t(x)}</div>`, antes: i ? 0 : 10 })));

    const ALTO = 1123 - 121 - 64 - 28;
    if (B.length && !inclu.length) B[0].antes = 0;
    const hojasPaquete = B.length ? h.paginar(B, { ancho: A, alto: ALTO }) : [];

    // ---------- 3. Itinerario: hojas parejas, con foto que se estira para llenar ----------
    const dias = (d.itinerario || []).filter(x => si(x.titulo) || si(x.texto)), hojasIt = [];
    if (dias.length) {
      const dia = x => `<div class="dia"><div class="n">${si(x.dia) ? `<div>${t(x.dia)}</div>` : ''}</div><div class="c">${si(x.titulo) ? `<h3>${t(x.titulo)}</h3>` : ''}${si(x.texto) ? `<p>${t(x.texto)}</p>` : ''}${si(x.noche) ? `<div class="no"><b>Noche en:</b> ${t(x.noche)}</div>` : ''}</div></div>`;
      const htm = dias.map(dia), al = htm.map(x => h.medir(x, A).h), SEP = 24, MINF = 150, MAXF = 300;
      const alto = (a, b) => al.slice(a, b).reduce((s, v) => s + v, 0) + SEP * (b - a - 1);
      const fotoDe = i => ((d.hojas || [])[i] || {}).foto, titDe = i => ((d.hojas || [])[i] || {}).titulo;
      const lugar = i => ALTO - 46 - 22 - (fotoDe(i) ? MINF + 22 : 0);
      // Cuántas hojas hacen falta y, con esa cantidad, el reparto con la hoja más cargada lo más liviana posible
      const partir = n => {
        const memo = {}, f = (i, desde) => {
          const k = i + '|' + desde; if (k in memo) return memo[k];
          if (i === n - 1) { const v = alto(desde, dias.length); return memo[k] = v <= lugar(i) || dias.length - desde === 1 ? { max: v, c: [dias.length] } : null; }
          let mejor = null;
          for (let b = desde + 1; b <= dias.length - (n - 1 - i); b++) {
            const v = alto(desde, b); if (v > lugar(i) && b > desde + 1) break;
            const r = f(i + 1, b); if (!r) continue;
            const mx = Math.max(v, r.max); if (!mejor || mx < mejor.max) mejor = { max: mx, c: [b, ...r.c] };
          }
          return memo[k] = mejor;
        };
        return f(0, 0);
      };
      let cortes = null; for (let n = 1; n <= dias.length && !cortes; n++) cortes = partir(n);
      let desde = 0;
      cortes.c.forEach((hasta, i) => {
        const F = fotoDe(i), nums = dias.slice(desde, hasta).flatMap(x => /^d[ií]as?\b/i.test(x.dia || '') ? x.dia.match(/\d+/g) || [] : []);
        const auto = i && nums.length ? (nums.length > 1 ? `Días ${nums[0]} a ${nums[nums.length - 1]}` : `Día ${nums[0]}`) : 'Tu viaje, día por día';
        const tit = si(titDe(i)) ? titDe(i) : auto;
        const cab = `<h1>${t(tit)}</h1>`, hc = h.medir(cab, A).h;
        const libre = ALTO - hc - 22 - alto(desde, hasta), hf = F ? Math.max(MINF, Math.min(MAXF, libre - 22)) : 0;
        hojasIt.push({ desde, hasta, titulo: auto, foto: !!F, html: `${cab}${F ? `<div style="margin-top:22px">${foto(F, `width:${A}px;height:${Math.round(hf)}px;border-radius:0 60px 0 60px`, tit)}</div>` : ''}${htm.slice(desde, hasta).map((x, j) => `<div style="margin-top:${j ? SEP : 22}px">${x}</div>`).join('')}` });
        desde = hasta;
      });
    }

    // ---------- 4. Precio y reserva ----------
    const C = [];
    const promoChica = hayPromo ? `<div class="promo" style="border-radius:0 40px 0 40px;padding:12px 20px 14px 30px;margin-top:12px">${si(p.titulo) ? `<div style="font-size:15px;line-height:21px">${t(p.titulo)}</div>` : ''}${si(p.destacado) ? `<div class="d" style="font-size:20px;line-height:27px">${t(p.destacado)}</div>` : ''}${si(p.detalle) ? `<div style="font-size:13px;line-height:19px">${t(p.detalle)}</div>` : ''}</div>` : '';
    C.push({ html: `<div style="display:flex;gap:32px;align-items:center;${hayPrecio ? 'width:738px' : ''}"><div style="flex:1;min-width:0"><h1>${hayPrecio || (d.tarifas || []).length ? 'Precio y reserva' : 'Cómo reservar'}</h1>${promoChica}</div>${hayPrecio ? cajaPrecio(350, 'flex-shrink:0') : ''}</div>` });
    const ta = (d.tarifas || []).filter(x => si(x.base) || si(x.porPersona));
    if (ta.length) { const f = tabla([{ k: 'base', n: 'Base', w: 52 }, { k: 'porPersona', n: 'Por persona', w: 24, der: true }, { k: 'total', n: 'Total', w: 24, der: true }], ta); f[0].antes = 28; C.push(...f); }
    const pa = (d.pasos || []).filter(x => si(x.titulo) || si(x.texto));
    if (pa.length) C.push(h2('Cómo reservás', 28), { antes: 14, html: `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px">${pa.map((x, i) => `<div class="paso"><div class="n">${i + 1}</div><h3>${t(x.titulo)}</h3><p>${t(x.texto)}</p></div>`).join('')}</div>` });
    const an = (d.antes || []).filter(x => si(x.titulo) || si(x.texto));
    if (an.length) C.push(h2('Antes de viajar', 28), ...an.map((x, i) => ({ antes: i ? 0 : 10, html: `<div class="linea">${si(x.titulo) ? `<b>${t(x.titulo)}:</b> ` : ''}${t(x.texto)}</div>` })));
    const fin = (n, tot) => `<div class="fin"><div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:30px;line-height:36px;font-weight:800">${t(d.cierre || 'Reservá Hoy')}</div>${si(d.contacto) ? `<div style="font-size:17px;line-height:25px;margin-top:6px">${t(d.contacto)}</div>` : ''}</div>${LOGO(218, 35)}</div><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;font-size:12px;line-height:18px;margin-top:22px"><div>${t(d.legales)}</div><div style="font-size:13px;white-space:nowrap">${n} de ${tot}</div></div></div>`;
    const altoFin = h.medir(fin(10, 10).replace('class="fin"', 'class="fin" style="position:static"'), 794).h;
    const hojasPrecio = h.paginar(C, { ancho: A, alto: ALTO, altoUltima: 1123 - 121 - altoFin - 24 });

    // ---------- Armado ----------
    const cinta = [nombre, d.etiqueta && h.limpio(d.etiqueta).startsWith('+') ? '+ ' + h.limpio(d.etiqueta).replace(/^\+\s*(\d+\s+noches?\s+en\s+)?/i, '') : ''].filter(Boolean).join(' ');
    const cuerpos = [...hojasPaquete, ...hojasIt, ...hojasPrecio], tot = cuerpos.length + 1;
    const hojas = [portada(), ...cuerpos.map((x, i) => `<section class="hoja"><div class="cab">${ISO('rojo', 54, 45)}<div class="ala">${h.esc(cinta)}</div></div><div class="cuerpo">${x.html}</div>${i === cuerpos.length - 1 ? fin(tot, tot) : `<div class="pie">${LOGO(136, 22)}<div>${i + 2} de ${tot}</div></div>`}</section>`)];
    if (m.moneda && m.moneda !== 'usd' && /d[óo]lar/i.test(d.legales || '')) avisos.push('El texto legal habla de dólares y el precio está en otra moneda.');
    const sinHotel = ho.filter(x => !si(x.nombre)).map(x => h.limpio(x.destino)); if (sinHotel.length) avisos.push('Falta el nombre del hotel de ' + [...new Set(sinHotel)].join(', ') + '.');
    if (hayPrecio && /base doble/i.test(d.legales || '') && !/doble/i.test(m.base || '')) avisos.push('El texto legal dice "BASE DOBLE" y la aclaración del precio no.');
    return { hojas, itinerario: hojasIt.map(({ desde, hasta, titulo, foto }) => ({ desde, hasta, titulo, foto })), primeraIt: hojasPaquete.length + 1, avisos };
  }
};
