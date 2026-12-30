/* Plantilla del Generador de PDFs: Ecos Viajes con sentido (dic 2026), según su manual de marca.
   Contrato con portal/pdfs.html y portal/js/pdf/motor.js: ver la plantilla de GF Travel (de ahí sale el armado de hojas).
   Tipografías: el motor elige la fuente del PDF por peso, así que cada peso es una letra distinta:
   700 = Cormorant Garamond cursiva (títulos), 600 = Poppins seminegrita, 400 = Poppins. Un dato vacío no se muestra.
   Todas las hojas llevan foto de borde a borde, que se estira hasta llenar el lugar libre: las del itinerario salen de d.hojas; las del
   paquete y la del precio, de d.fotosPaquete y d.fotosPrecio. Si falta una, va una banda oliva con el eco y un aviso. */
window.PlantillaPDF = {
  agencia: 'Ecos Viajes con sentido',
  archivo: 'Ecos',
  fuentes: [{ family: 'Ecos PDF', weight: 400, file: 'poppins-400.ttf' }, { family: 'Ecos PDF', weight: 600, file: 'poppins-600.ttf' }, { family: 'Ecos PDF', weight: 700, file: 'cormorant-italic-600.ttf' }],
  base: {
    precio: { desde: 'Desde', monto: '', moneda: 'usd', base: 'por persona, base doble', forma: 'precio', entrega: '', cuotas: '', valorCuota: '' },
    pasos: [
      { titulo: 'Conversamos', texto: 'Me contás qué viaje tenés en mente y te respondo todas las dudas.' },
      { titulo: 'Reservás tu lugar', texto: 'Con la seña queda confirmada tu reserva.' },
      { titulo: 'Preparamos el viaje', texto: 'Completás el saldo en la fecha acordada y repasamos juntos cada detalle.' }
    ],
    cierre: '¿Empezamos a prepararlo?', contacto: 'WhatsApp 351 377-0112 · @ecosviajesconsentido',
    legales: 'Tarifa por persona en base doble, expresada en dólares estadounidenses y sujeta a disponibilidad al momento de reservar. No incluye percepciones. Legajo N° 21241'
  },
  css: `
.kpdf,.kpdf *{box-sizing:border-box}
.kpdf .hoja,.kpdf{font-family:"Ecos PDF",system-ui,sans-serif;font-kerning:none;font-variant-ligatures:none;color:#493124;font-weight:400;line-height:1.5;letter-spacing:0;text-align:left}
.kpdf .hoja{position:relative;width:794px;height:1123px;overflow:hidden;background:#fff}
.kpdf h1,.kpdf h2,.kpdf h3,.kpdf p{margin:0;letter-spacing:0;text-transform:none;font-family:inherit}
.kpdf img{display:block;max-width:none}.kpdf svg{flex-shrink:0}
.kpdf .fl{display:inline-block;height:.62em;width:.88em;vertical-align:.02em;margin:0 .12em}
.kpdf .foto{object-fit:cover}
.kpdf .cab{position:absolute;left:56px;top:44px;width:682px;height:50px;display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#7a5a30}
.kpdf .cab.b{color:#ffffff}
.kpdf .cuerpo{position:absolute;left:56px;width:682px}
.kpdf .pie.b{background:transparent;color:#ffffff}
.kpdf .pie{position:absolute;left:0;bottom:0;width:794px;height:64px;background:#f3ebe3;padding:0 56px;display:flex;align-items:center;justify-content:space-between;color:#7a5a30;font-size:13px}
.kpdf h1{font-size:54px;line-height:56px;font-weight:700;color:#545b42;text-wrap:balance}
.kpdf h2{font-size:32px;line-height:38px;font-weight:700;color:#545b42}
.kpdf b{font-weight:600}
.kpdf .dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}
.kpdf .inc{border-bottom:2px solid #b7915e;padding-bottom:12px}.kpdf .inc h3{font-size:16px;line-height:23px;font-weight:600;color:#493124}.kpdf .inc p{font-size:14px;line-height:21px}
.kpdf .fila{display:flex;border-bottom:1px solid #d9caae;font-size:14px;line-height:20px}.kpdf .fila>div{padding:9px 12px;overflow-wrap:anywhere}
.kpdf .fila.t>div{overflow-wrap:normal}.kpdf .fila.t{background:#ede3d1;color:#493124;font-weight:600;border-bottom:0}
.kpdf .der{text-align:right}
.kpdf .linea{font-size:15px;line-height:24px}
.kpdf .dia{display:flex;gap:24px}.kpdf .dia .n{flex:0 0 96px}.kpdf .dia .n div{color:#7a5a30;font-size:15px;line-height:26px;font-weight:600}
.kpdf .dia .c{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.kpdf .dia h3{font-size:25px;line-height:28px;font-weight:700;color:#545b42}
.kpdf .dia p{font-size:14.5px;line-height:23px;text-wrap:pretty}.kpdf .dia .no{font-size:13px;line-height:20px;color:#7a5a30}
.kpdf .promo{background:#ede3d1;color:#493124}.kpdf .promo .d{font-weight:600;color:#545b42}
.kpdf .precio{background:#767d60;color:#ffffff;padding:20px 32px 22px}
.kpdf .precio .a{font-size:17px;line-height:26px}.kpdf .precio .m{display:flex;align-items:flex-end;gap:10px;font-weight:600;white-space:nowrap}.kpdf .precio .u{font-size:24px;line-height:36px}.kpdf .precio .b{font-size:15px;line-height:24px}
.kpdf .cu{font-weight:600;white-space:nowrap;color:#ffffff}
.kpdf .paso{display:flex;flex-direction:column;gap:6px;border-bottom:2px solid #b7915e;padding-bottom:14px}.kpdf .paso h3{font-size:23px;line-height:27px;font-weight:700;color:#545b42}.kpdf .paso p{font-size:14px;line-height:21px}
.kpdf .ficha{display:flex;gap:28px}.kpdf .ficha h3{font-size:28px;line-height:32px;font-weight:700;color:#545b42}.kpdf .ficha p{font-size:15px;line-height:23px}.kpdf .ficha .e{font-size:14px;line-height:24px}
.kpdf .fin{position:absolute;left:0;bottom:0;width:794px;background:#767d60;padding:34px 56px 28px;color:#ffffff}
`,
  armar(d, h) {
    const t = h.txt, avisos = [], A = 682, si = v => !!String(v || '').trim();
    const ISO = (c, w) => `<img src="${h.url(`simbolo-${c}.svg`)}" alt="Ecos" style="width:${w}px;height:${Math.round(w * .912)}px">`;
    const LOGO = (c, w) => `<img src="${h.url(`logo-${c}.svg`)}" alt="Ecos, Viajes con sentido" style="width:${w}px;height:${Math.round(w * .978)}px">`;
    const foto = (f, estilo, alt, extra = '') => `<img class="foto" ${/^https?:/.test(f.url) ? 'crossorigin="anonymous"' : ''} src="${h.esc(f.url)}" alt="${h.esc(alt)}" ${extra} style="${estilo};object-position:${f.x == null ? 50 : f.x}% ${f.y == null ? 50 : f.y}%">`;
    // Achica un texto hasta que entre: prueba tamaños de mayor a menor
    const entra = (max, min, prueba) => { for (let s = max; s > min; s -= 2) if (prueba(s)) return s; return min; };
    const nombre = h.limpio(d.titulo).replace(/\s+/g, ' ').trim() || 'Tu viaje';

    const m = d.precio || {}, p = d.promo || {}, hayPromo = si(p.titulo) || si(p.destacado) || si(p.detalle), plan = m.forma === 'plan', hayCuotas = plan && si(m.cuotas) && si(m.valorCuota), hayPrecio = plan ? si(m.entrega) || hayCuotas : si(m.monto);
    const mon = t({ usd: 'USD', ars: '$', eur: '€' }[m.moneda] || m.moneda);
    const cifra = ancho => {
      const html = s => `<div class="m" style="width:max-content"><div class="u">${mon}</div><div style="font-size:${s}px;line-height:58px">${t(m.monto)}</div></div>`;
      return html(entra(56, 30, s => h.medir(html(s), 5).w <= ancho));
    };
    // Entrega + cuotas: la entrega grande y las cuotas en un renglón debajo
    const cajaPlan = (w, estilo) => {
      const libre = w - 64, cant = h.limpio(m.cuotas).trim();
      const ent = s => `<div class="m" style="width:max-content"><div style="font-size:${s}px;line-height:70px">${t(m.entrega)}</div><div class="u" style="font-size:30px;line-height:38px">${mon}</div></div>`;
      const cuo = s => `<div class="cu" style="width:max-content;font-size:${s}px;line-height:46px">${si(m.entrega) ? '+ ' : ''}${t(cant)} ${cant === '1' ? 'cuota' : 'cuotas'} de <span style="font-size:${s * 2}px;color:#ffffff">${t(m.valorCuota)}</span> <span>${mon}</span></div>`;
      return `<div class="precio" style="width:${w}px;${estilo}"><div class="a">${si(m.entrega) ? 'entrega de' : 'en'}</div>${si(m.entrega) ? ent(entra(72, 36, s => h.medir(ent(s), 5).w <= libre)) : ''}${hayCuotas ? cuo(entra(22, 12, s => h.medir(cuo(s), 5).w <= libre + 20)) : ''}<div class="b" style="margin-top:4px">${t(m.base)}</div></div>`;
    };
    const cajaPrecio = (w, estilo) => plan ? cajaPlan(w, estilo) : `<div class="precio" style="width:${w}px;${estilo}">${si(m.desde) ? `<div class="a">${t(m.desde)}</div>` : ''}${cifra(w - 64)}<div class="b">${t(m.base)}</div></div>`;

    // ---------- 1. Portada ----------
    const portada = () => {
      // Foto completa; abajo, sobre un velo, el título en cursiva y los datos justos
      const pr = hayPrecio ? cajaPrecio(300, 'flex-shrink:0') : '';
      const texto = s => `<div style="width:${A}px;color:#ffffff">
${si(d.etiqueta) ? `<p style="font-size:19px;line-height:28px;font-weight:600">${t(d.etiqueta)}</p>` : ''}
<h1 style="font-size:${s}px;line-height:${Math.round(s * .94)}px;color:#ffffff;margin-top:8px;text-wrap:wrap">${t(d.titulo || 'Tu viaje')}</h1>
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-top:20px"><div style="flex:1;min-width:0">
${si(d.fechas) ? `<p style="font-size:21px;line-height:30px;font-weight:600">${t(d.fechas)}</p>` : ''}
${si(d.distintivo) ? `<p style="font-size:17px;line-height:26px">${t(d.distintivo)}</p>` : ''}
${hayPromo ? `<p style="font-size:15px;line-height:23px;margin-top:8px">${[p.titulo, p.destacado, p.detalle].filter(si).map(t).join('. ')}</p>` : ''}
</div>${pr}</div></div>`;
      const palabra = s => Math.max(...(String(d.titulo || '').includes('\n') ? h.limpio(d.titulo).split('\n') : nombre.split(' ')).map(x => h.medir(`<h1 style="font-size:${s}px;width:max-content">${h.esc(x)}</h1>`, 5).w));
      const s = entra(100, 48, k => palabra(k) <= A && h.medir(`<h1 style="font-size:${k}px;line-height:${k}px;text-wrap:wrap">${t(d.titulo)}</h1>`, A).h <= k * 3.2 && h.medir(texto(k), A).h <= 520);
      const alto = h.medir(texto(s), A).h, y = 1123 - 60 - alto;
      if (alto > 640) avisos.push('La portada tiene mucho texto: acortá el título.');
      const rgb = '30,26,20', y1 = Math.max(200, Math.round(y - 260)), velo = [{ y: 0, h: 320, rgb, c: [[0, .38], [1, 0]] }, { y: y1, h: 1123 - y1, rgb, c: [[0, 0], [.42, .6], [1, .74]] }];
      return `<section class="hoja" style="background:#545b42;color:#ffffff">
${d.portada ? foto(d.portada, 'position:absolute;left:0;top:0;width:794px;height:1123px', nombre, `data-velo='${JSON.stringify(velo)}'`) + h.velos(velo) : ''}
<div style="position:absolute;left:606px;top:56px">${LOGO('blanco', 132)}</div>
<div style="position:absolute;left:56px;top:${Math.round(y)}px">${texto(s)}</div>
</section>`;
    };

    // ---------- Foto de cada hoja ----------
    // Arriba: de borde a borde, con el encabezado encima. Abajo: ocupa lo que queda libre, con el pie encima.
    const FIN = 1123 - 64 - 28, AIRE = 34, MINF = 220, MAXF = 440, MINB = 200, CAB = 121, BANDA = 200, OSC = '30,26,20';
    const lista = v => (Array.isArray(v) ? v : []), slots = [];
    const imagen = (f, y, alto, alt, abajo) => {
      if (!f) return `<div style="position:absolute;left:0;top:${y}px;width:794px;height:${alto}px;background:#767d60"></div><img src="${h.url('eco-oliva.svg')}" alt="" style="position:absolute;left:430px;top:${abajo ? y + 20 : y + alto - 400}px;width:417px;height:380px">`;
      const velo = abajo ? [{ y: alto - 130, h: 130, rgb: OSC, c: [[0, 0], [1, .66]] }] : [{ y: 0, h: 150, rgb: OSC, c: [[0, .6], [.55, .36], [1, 0]] }];
      return `<div style="position:absolute;left:0;top:${y}px;width:794px;height:${alto}px">${foto(f, `position:absolute;left:0;top:0;width:794px;height:${alto}px`, alt, `data-velo='${JSON.stringify(velo)}'`)}${h.velos(velo)}</div>`;
    };

    // ---------- Piezas ----------
    const inc = x => `<div class="inc"><div>${si(x.titulo) ? `<h3>${t(x.titulo)}</h3>` : ''}${si(x.detalle) ? `<p>${t(x.detalle)}</p>` : ''}</div></div>`;
    // Tabla que se puede cortar entre hojas: solo columnas con datos; el encabezado se repite
    const tabla = (cols, filas) => {
      const vis = cols.filter(c => filas.some(f => si(f[c.k]))), tot = vis.reduce((s, c) => s + c.w, 0);
      const celdas = (f, tit) => vis.map((c, i) => `<div class="${c.der ? 'der' : ''}" style="flex:0 0 ${(c.w / tot * 100).toFixed(3)}%${!tit && !i ? ';font-weight:600' : ''}">${t(tit ? c.n : f[c.k])}</div>`).join('');
      const cab = `<div class="fila t">${celdas(null, true)}</div>`;
      return [{ html: cab, antes: 14, pega: true }, ...filas.map((f, i) => ({ html: `<div class="fila">${celdas(f)}</div>`, antes: 0, repite: i ? cab : '' }))];
    };
    const h2 = (x, antes = 30) => ({ html: `<h2>${x}</h2>`, antes, pega: true });

    // ---------- 2. El paquete ----------
    const SEC = [], sec = (nombre, ...bl) => SEC.push({ nombre, bl }), inclu = (d.incluye || []).filter(x => si(x.titulo) || si(x.detalle));
    if (inclu.length) {
      const B = [{ html: '<h1>Qué incluye el viaje</h1>', pega: true }];
      for (let i = 0; i < inclu.length; i += 2) B.push({ html: `<div class="dos">${inc(inclu[i])}${inclu[i + 1] ? inc(inclu[i + 1]) : ''}</div>`, antes: 20 });
      sec('Qué incluye', ...B);
    }
    if (si(d.recorrido)) sec('El recorrido', h2('El recorrido'), { antes: 8, html: `<p style="font-size:15px;line-height:25px">${t(d.recorrido)}</p>` });
    const vu = (d.vuelos || []).filter(x => si(x.ruta) || si(x.fecha) || si(x.vuelo));
    if (vu.length) sec('Vuelos', h2('Vuelos'), ...tabla([{ k: 'tramo', n: 'Tramo', w: 13 }, { k: 'fecha', n: 'Fecha', w: 17 }, { k: 'ruta', n: 'Ruta', w: 29 }, { k: 'horario', n: 'Sale - Llega', w: 26 }, { k: 'vuelo', n: 'Vuelo', w: 15 }], vu));
    const ho = (d.hoteles || []).filter(x => si(x.nombre) || si(x.destino));
    if (ho.length === 1 && (ho[0].foto || si(ho[0].descripcion))) {
      const x = ho[0], dato = (n, v) => si(v) ? `<div class="e"><b>${n}:</b> ${t(v)}</div>` : '';
      sec('Hotel', h2('Tu hotel'), { antes: 14, html: `<div class="ficha">${x.foto ? foto(x.foto, 'width:380px;height:300px;flex-shrink:0', x.nombre) : ''}<div style="display:flex;flex-direction:column;gap:12px;min-width:0"><h3>${t(x.nombre || x.destino)}</h3>${si(x.descripcion) ? `<p>${t(x.descripcion)}</p>` : ''}<div>${dato('Ubicación', x.zona || (x.nombre ? x.destino : ''))}${dato('Habitación', x.habitacion)}${dato('Régimen', x.regimen)}${dato('Noches', x.noches)}</div></div></div>` });
    } else if (ho.length) sec('Hoteles', h2('Dónde dormís'), ...tabla([{ k: 'destino', n: 'Destino', w: 30 }, { k: 'nombre', n: 'Hotel (o similar)', w: 44 }, { k: 'habitacion', n: 'Habitación', w: 22 }, { k: 'regimen', n: 'Régimen', w: 22 }, { k: 'noches', n: 'Noches', w: 17, der: true }], ho));
    const no = (d.noIncluye || []).filter(si);
    if (no.length) sec('No incluye', h2('No incluye'), ...no.map((x, i) => ({ html: `<div class="linea">${t(x)}</div>`, antes: i ? 0 : 10 })));

    // Cada tema queda entero en una hoja siempre que entre. La primera lleva la foto arriba; las demás, abajo.
    const hojasPaquete = [], capaz = i => i ? 1123 - CAB - MINB - 28 : FIN - MINF - AIRE;
    const mide = bl => h.paginar(bl, { ancho: A, alto: 1e6 })[0];
    let act = null;
    const cerrar = () => { if (act) hojasPaquete.push(act); act = null; };
    for (const x of SEC) {
      const junto = act && mide([...act.bl, ...x.bl]);
      if (junto && junto.alto <= capaz(hojasPaquete.length)) { act = { bl: [...act.bl, ...x.bl], ...junto, nombre: act.nombre }; continue; }
      cerrar();
      let uno = mide(x.bl);
      if (uno.alto > capaz(hojasPaquete.length)) {
        const partes = h.paginar(x.bl, { ancho: A, alto: Math.min(capaz(0), capaz(1)) });
        partes.slice(0, -1).forEach(p => hojasPaquete.push({ ...p, nombre: x.nombre })); uno = partes[partes.length - 1];
        act = { bl: [{ html: uno.html }], ...uno, nombre: x.nombre };
      } else act = { bl: x.bl, ...uno, nombre: x.nombre };
    }
    cerrar();
    hojasPaquete.forEach((x, i) => {
      x.k = `fotosPaquete.${i}`; x.foto = lista(d.fotosPaquete)[i]; x.abajo = i > 0;
      if (x.abajo) { x.top = CAB; x.y = Math.round(Math.max(CAB + x.alto + 32, x.foto ? 1123 - 560 : 1123 - BANDA)); x.hf = 1123 - x.y; }
      else { x.hf = Math.round(Math.max(MINF, Math.min(x.foto ? MAXF : BANDA, FIN - AIRE - x.alto))); x.top = x.hf + AIRE; }
    });

    // ---------- 3. Itinerario: hojas parejas, con foto que se estira para llenar ----------
    const dias = (d.itinerario || []).filter(x => si(x.titulo) || si(x.texto)), hojasIt = [];
    if (dias.length) {
      const dia = x => `<div class="dia"><div class="n">${si(x.dia) ? `<div>${t(x.dia)}</div>` : ''}</div><div class="c">${si(x.titulo) ? `<h3>${t(x.titulo)}</h3>` : ''}${si(x.texto) ? `<p>${t(x.texto)}</p>` : ''}${si(x.noche) ? `<div class="no"><b>Noche en:</b> ${t(x.noche)}</div>` : ''}</div></div>`;
      const htm = dias.map(dia), al = htm.map(x => h.medir(x, A).h), SEP = 24;
      const alto = (a, b) => al.slice(a, b).reduce((s, v) => s + v, 0) + SEP * (b - a - 1);
      const fotoDe = i => ((d.hojas || [])[i] || {}).foto, titDe = i => ((d.hojas || [])[i] || {}).titulo;
      const lugar = i => FIN - 56 - 22 - AIRE - (fotoDe(i) ? MINF : BANDA);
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
        const auto = i && nums.length ? (nums.length > 1 ? `Días ${nums[0]} a ${nums[nums.length - 1]}` : `Día ${nums[0]}`) : 'El viaje, día por día';
        const tit = si(titDe(i)) ? titDe(i) : auto;
        const cab = `<h1>${t(tit)}</h1>`, hc = h.medir(cab, A).h;
        const cont = hc + 22 + alto(desde, hasta), hf = Math.round(F ? Math.max(MINF, Math.min(MAXF, FIN - AIRE - cont)) : BANDA);
        hojasIt.push({ desde, hasta, titulo: auto, conFoto: !!F, foto: F, hf, top: hf + AIRE, nombre: tit, html: `${cab}${htm.slice(desde, hasta).map((x, j) => `<div style="margin-top:${j ? SEP : 22}px">${x}</div>`).join('')}` });
        desde = hasta;
      });
    }

    // ---------- 4. Precio y reserva ----------
    const C = [];
    const promoChica = hayPromo ? `<div class="promo" style="padding:14px 20px;margin-top:12px">${si(p.titulo) ? `<div style="font-size:15px;line-height:21px">${t(p.titulo)}</div>` : ''}${si(p.destacado) ? `<div class="d" style="font-size:20px;line-height:27px">${t(p.destacado)}</div>` : ''}${si(p.detalle) ? `<div style="font-size:13px;line-height:19px">${t(p.detalle)}</div>` : ''}</div>` : '';
    // La caja del precio se apoya sobre la foto: sube SOBRE px y el título queda a su izquierda
    const SOBRE = 84, caja = hayPrecio ? cajaPrecio(330, '') : '', altoCaja = caja ? Math.max(0, h.medir(caja, 330).h - SOBRE) : 0;
    C.push({ html: `<div style="min-height:${Math.round(altoCaja)}px;padding-right:${caja ? 362 : 0}px"><h1${caja ? ' style="font-size:46px;line-height:48px"' : ''}>${hayPrecio || (d.tarifas || []).length ? 'Precio y reserva' : 'Cómo reservar'}</h1>${promoChica}</div>` });
    const ta = (d.tarifas || []).filter(x => si(x.base) || si(x.porPersona));
    if (ta.length) { const f = tabla([{ k: 'base', n: 'Base', w: 52 }, { k: 'porPersona', n: 'Por persona', w: 24, der: true }, { k: 'total', n: 'Total', w: 24, der: true }], ta); f[0].antes = 28; C.push(...f); }
    const pa = (d.pasos || []).filter(x => si(x.titulo) || si(x.texto));
    if (pa.length) C.push(h2('Cómo reservás', 28), { antes: 14, html: `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px">${pa.map(x => `<div class="paso"><h3>${t(x.titulo)}</h3><p>${t(x.texto)}</p></div>`).join('')}</div>` });
    const an = (d.antes || []).filter(x => si(x.titulo) || si(x.texto));
    if (an.length) C.push(h2('Antes de viajar', 28), ...an.map((x, i) => ({ antes: i ? 0 : 10, html: `<div class="linea">${si(x.titulo) ? `<b>${t(x.titulo)}:</b> ` : ''}${t(x.texto)}</div>` })));
    const fin = (n, tot) => `<div class="fin"><div style="display:flex;justify-content:space-between;align-items:center;gap:32px"><div style="flex:1;min-width:0"><div style="font-size:38px;line-height:42px;font-weight:700">${t(d.cierre || '¿Empezamos a prepararlo?')}</div>${si(d.contacto) ? `<div style="font-size:16px;line-height:25px;margin-top:10px">${t(d.contacto)}</div>` : ''}</div>${LOGO('blanco', 118)}</div><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;font-size:12px;line-height:18px;margin-top:20px"><div>${t(d.legales)}</div><div style="font-size:13px;white-space:nowrap">${n} de ${tot}</div></div></div>`;
    const altoFin = h.medir(fin(10, 10).replace('class="fin"', 'class="fin" style="position:static"'), 794).h;
    const topeFin = 1123 - altoFin - 26, hojasPrecio = h.paginar(C, { ancho: A, alto: FIN - AIRE - MINF, altoUltima: topeFin - AIRE - 200 });
    hojasPrecio.forEach((x, i) => {
      const ult = i === hojasPrecio.length - 1, hasta = ult ? topeFin : FIN;
      x.k = `fotosPrecio.${i}`; x.nombre = i ? 'Reserva y datos importantes' : 'Precio y reserva'; x.foto = lista(d.fotosPrecio)[i];
      x.hf = Math.round(Math.max(200, Math.min(x.foto ? MAXF : BANDA, hasta - AIRE - x.alto))); x.top = x.hf + AIRE;
      if (!i && caja) x.encima = `<div style="position:absolute;left:408px;top:${x.top - SOBRE}px">${caja}</div>`;
    });

    // ---------- Armado ----------
    const cuerpos = [...hojasPaquete, ...hojasIt, ...hojasPrecio], tot = cuerpos.length + 1;
    const hojas = [portada(), ...cuerpos.map((x, i) => {
      const ult = i === cuerpos.length - 1, b = x.abajo ? '' : ' b';
      return `<section class="hoja">${imagen(x.foto, x.abajo ? x.y : 0, x.hf, x.foto ? `${nombre}: ${h.limpio(x.nombre)}` : '', x.abajo)}<div class="cab${b}">${ISO(x.abajo ? 'bronce' : 'blanco', 48)}<div>${h.esc(nombre)}</div></div><div class="cuerpo" style="top:${x.top}px">${x.html}</div>${x.encima || ''}${ult ? fin(tot, tot) : `<div class="pie${x.abajo ? ' b' : ''}"><div>Ecos, Viajes con sentido</div><div>${i + 2} de ${tot}</div></div>`}</section>`;
    })];
    // Lugares para foto que el portal ofrece además de la portada y el itinerario, con una búsqueda sugerida para cada uno
    const abren = new Set(hojasIt.map(x => dias.slice(x.desde, x.hasta).find(z => si(z.busquedaFoto)))), otros = dias.filter(x => si(x.busquedaFoto) && !abren.has(x));
    const extra = cuerpos.map((x, i) => ({ ...x, hoja: i + 2 })).filter(x => x.k);
    extra.forEach((x, i) => { const o = otros[Math.floor((i + .5) * otros.length / extra.length)]; slots.push({ k: x.k, nombre: `Hoja ${x.hoja}: ${x.nombre}`, buscar: o ? o.busquedaFoto : d.busquedaPortada || nombre }); });
    const sinFoto = cuerpos.map((x, i) => x.foto ? 0 : i + 2).filter(Boolean);
    if (sinFoto.length) avisos.push(`Falta la foto de ${sinFoto.length > 1 ? 'las hojas' : 'la hoja'} ${sinFoto.join(', ')}.`);
    if (m.moneda && m.moneda !== 'usd' && /d[óo]lar/i.test(d.legales || '')) avisos.push('El texto legal habla de dólares y el precio está en otra moneda.');
    const sinHotel = ho.filter(x => !si(x.nombre)).map(x => h.limpio(x.destino)); if (sinHotel.length) avisos.push('Falta el nombre del hotel de ' + [...new Set(sinHotel)].join(', ') + '.');
    if (hayPrecio && /base doble/i.test(d.legales || '') && !/doble/i.test(m.base || '')) avisos.push('El texto legal dice "BASE DOBLE" y la aclaración del precio no.');
    return { hojas, itinerario: hojasIt.map(({ desde, hasta, titulo, conFoto }) => ({ desde, hasta, titulo, foto: conFoto })), primeraIt: hojasPaquete.length + 1, fotos: slots, avisos };
  }
};
