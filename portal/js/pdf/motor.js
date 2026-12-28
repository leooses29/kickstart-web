/* Motor del Generador de PDFs. No sabe nada de ninguna agencia: la estética está en portal/pdfs/<id>/plantilla.js.
   - paginar: reparte bloques de contenido en hojas A4 midiendo cuánto ocupa cada uno.
   - aPDF: convierte las hojas (HTML) en un PDF de verdad, con texto que se puede seleccionar, sin pasar por "imprimir".
   - aHTML: las mismas hojas en un solo archivo .html con todo adentro.
   Las hojas miden 794 × 1123 px (A4). El conversor entiende: fondos lisos con esquinas redondeadas, líneas inferiores,
   imágenes (object-fit: cover, con esquinas), svg y texto. Si una plantilla necesita otra cosa, hay que sumarla acá. */
window.MotorPDF = (function () {
  const W = 794, H = 1123, K = 595.28 / W;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Texto de la agencia: escapado, sin caracteres que la tipografía no tiene (emojis) y con las flechas dibujadas
  const FLECHA = '<svg class="fl" viewBox="0 0 20 14" width="20" height="14" role="img" aria-label="a"><path d="M1 7H18M12 1L18 7L12 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  const limpio = s => String(s == null ? '' : s).normalize('NFC').replace(/[\u2010\u2011\u2012\u2212]/g, '-').replace(/[^\n\u0020-\u007E\u00A0-\u024F\u2013\u2014\u2018-\u201E\u2022\u2026\u20AC\u2122\u2192]/g, '');
  const txt = s => esc(limpio(s)).replace(/\s*(?:→|-&gt;|=&gt;)\s*/g, ` ${FLECHA} `).replace(/\n/g, '<br>');

  // Las hojas viven aisladas (shadow DOM) para que los estilos del portal no las toquen: así vista previa, PDF y HTML son iguales
  function raiz(host, css) {
    const r = host.shadowRoot || host.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>:host{all:initial;display:block}${css}</style><div class="kpdf"></div>`;
    return r.querySelector('.kpdf');
  }
  // Caja escondida donde se miden los bloques, con el mismo estilo que las hojas
  let caja = null;
  function iniciar(css) {
    const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;left:-9999px;top:0;height:0;overflow:hidden;visibility:hidden';
    const host = document.createElement('div'); d.appendChild(host); document.body.appendChild(d); caja = raiz(host, css);
  }
  function medir(html, ancho) {
    const d = document.createElement('div'); d.style.cssText = `width:${ancho}px;display:flow-root`; d.innerHTML = html;
    caja.appendChild(d); const h = d.getBoundingClientRect().height, w = d.scrollWidth; d.remove(); return { h, w };
  }

  /* bloques: [{ html, antes (espacio arriba), pega (no puede quedar último en la hoja), repite (html que se repite arriba si el bloque
     abre una hoja nueva: encabezado de tabla) }]. Devuelve [{ html, alto }] por hoja. altoUltima: lugar disponible en la última hoja. */
  function paginar(bloques, { ancho, alto, altoUltima = alto }) {
    const bs = bloques.map(b => ({ antes: 0, ...b, h: medir(b.html, ancho).h, hr: b.repite ? medir(b.repite, ancho).h : 0 }));
    const suma = l => l.reduce((s, b, i) => s + b.h + (i ? b.antes : b.hr), 0);
    const cortar = (l, max) => {   // hojas llenas de a una, sin dejar un título solo al pie
      const hojas = []; let act = [];
      for (const b of l) {
        if (act.length && suma([...act, b]) > max) {
          const cola = []; while (act.length > 1 && act[act.length - 1].pega) cola.unshift(act.pop());
          hojas.push(act); act = cola;
        }
        act.push(b);
      }
      if (act.length) hojas.push(act);
      return hojas;
    };
    const hojas = cortar(bs, alto);
    if (altoUltima < alto && hojas.length && suma(hojas[hojas.length - 1]) > altoUltima) {
      const ult = hojas.pop(); let i = ult.length;
      while (i > 1 && suma(ult.slice(0, i)) > altoUltima) i--;
      // lo que no entra junto al pie grande pasa a otra hoja; la anterior queda con pie común
      let corte = i; while (corte > 1 && ult[corte - 1].pega) corte--;
      hojas.push(ult.slice(0, corte)); hojas.push(...cortar(ult.slice(corte), altoUltima));
    }
    return hojas.map(l => ({ alto: suma(l), html: l.map((b, i) => (i === 0 && b.repite ? b.repite : '') + `<div style="display:flow-root;margin-top:${i ? b.antes : 0}px">${b.html}</div>`).join('') }));
  }

  // --- Carga de librerías (solo cuando hace falta el PDF) ---
  const dir = document.currentScript.src.replace(/[^/]*$/, '');
  const script = src => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('libreria')); document.head.appendChild(s); });
  let libs = null;
  const cargarLibs = () => libs || (libs = Promise.all([script(dir + 'pdf-lib.min.js'), script(dir + 'fontkit.min.js')]).catch(e => { libs = null; throw e; }));

  const cargarImg = src => new Promise((ok, mal) => { const im = new Image(); if (/^https?:/.test(src) && !src.startsWith(location.origin)) im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => mal(new Error('foto')); im.src = src; });
  const color = c => { const m = String(c).match(/[\d.]+/g); if (!m) return null; const a = m[3] === undefined ? 1 : +m[3]; return a ? { r: m[0] / 255, g: m[1] / 255, b: m[2] / 255, a } : null; };

  // Dibuja la foto recortada como object-fit: cover, con el velo ya mezclado (así no hay transparencias en el PDF)
  async function fotoCanvas(el, w, h, escala) {
    const im = await cargarImg(el.currentSrc || el.src);
    const c = document.createElement('canvas'); c.width = Math.round(w * escala); c.height = Math.round(h * escala);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const cs = getComputedStyle(el);
    if (cs.objectFit === 'cover') {
      const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
      const [px, py] = cs.objectPosition.split(' ').map(v => parseFloat(v) / 100);
      x.drawImage(im, (c.width - iw) * px, (c.height - ih) * py, iw, ih);
    } else x.drawImage(im, 0, 0, c.width, c.height);
    if (el.dataset.velo) for (const v of JSON.parse(el.dataset.velo)) {
      const g = x.createLinearGradient(0, v.y * escala, 0, (v.y + v.h) * escala);
      v.c.forEach(([p, a]) => g.addColorStop(p, `rgba(${v.rgb},${a})`));
      x.fillStyle = g; x.fillRect(0, v.y * escala, c.width, v.h * escala);
    }
    return c;
  }
  // El velo en la vista previa y en el HTML: los mismos datos, como degradados de CSS
  const velos = l => l.map(v => `<div data-nopdf style="position:absolute;left:0;top:${v.y}px;width:100%;height:${v.h}px;background:linear-gradient(${v.c.map(([p, a]) => `rgba(${v.rgb},${a}) ${p * 100}%`).join(',')})"></div>`).join('');

  // hojas: elementos .hoja ya dibujados (sin escalar). fuentes: [{ weight, url }]. Devuelve los bytes del PDF.
  async function aPDF(hojas, { fuentes, titulo, autor, paso = () => {} }) {
    await cargarLibs();
    const P = window.PDFLib, doc = await P.PDFDocument.create();
    doc.registerFontkit(window.fontkit);
    doc.setTitle(titulo || 'Paquete', { showInWindowTitleBar: true }); if (autor) doc.setAuthor(autor); doc.setLanguage('es-AR'); doc.setCreator('Portal de Agencias'); doc.setProducer('Kickstart Marketing');
    const fs = {};
    for (const f of fuentes) fs[f.weight] = await doc.embedFont(await fetch(f.url).then(r => { if (!r.ok) throw new Error('fuente'); return r.arrayBuffer(); }), { subset: true, features: { liga: false, kern: false } });
    const pesos = Object.keys(fs).map(Number);
    const fuente = w => fs[pesos.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a)];
    const imgs = new Map(), asc = new Map();
    const lienzo = document.createElement('canvas').getContext('2d');
    const ascenso = cs => { const k = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if (!asc.has(k)) { lienzo.font = k; asc.set(k, lienzo.measureText('H').fontBoundingBoxAscent); } return asc.get(k); };

    let n = 0;
    for (const hoja of hojas) {
      paso(++n, hojas.length);
      const pg = doc.addPage([W * K, H * K]), o = hoja.getBoundingClientRect();
      const X = x => (x - o.left) * K, Y = y => (H - (y - o.top)) * K;
      // Camino con las 4 esquinas; los radios que no entran se achican igual que en el navegador
      const camino = (r, cs) => {
        let q = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(e => parseFloat(cs[`border${e}Radius`]) || 0);
        const f = Math.min(1, r.width / (q[0] + q[1] || 1), r.width / (q[2] + q[3] || 1), r.height / (q[0] + q[3] || 1), r.height / (q[1] + q[2] || 1));
        const [a, b, c, d] = q.map(v => v * f), l = r.left, t = r.top, R = r.right, B = r.bottom, z = .5523;
        const ops = [P.moveTo(X(l + a), Y(t)), P.lineTo(X(R - b), Y(t))];
        const cv = (x1, y1, x2, y2, x, y) => ops.push(P.appendBezierCurve(X(x1), Y(y1), X(x2), Y(y2), X(x), Y(y)));
        if (b) cv(R - b + b * z, t, R, t + b - b * z, R, t + b); ops.push(P.lineTo(X(R), Y(B - c)));
        if (c) cv(R, B - c + c * z, R - c + c * z, B, R - c, B); ops.push(P.lineTo(X(l + d), Y(B)));
        if (d) cv(l + d - d * z, B, l, B - d + d * z, l, B - d); ops.push(P.lineTo(X(l), Y(t + a)));
        if (a) cv(l, t + a - a * z, l + a - a * z, t, l + a, t); ops.push(P.closePath());
        return ops;
      };
      const recorrer = async el => {
        if (el.hasAttribute('data-nopdf')) return;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const fondo = color(cs.backgroundColor);
        if (fondo && r.width && r.height) pg.pushOperators(P.pushGraphicsState(), P.setFillingRgbColor(fondo.r, fondo.g, fondo.b), ...camino(r, cs), P.fill(), P.popGraphicsState());
        const bb = parseFloat(cs.borderBottomWidth), bc = bb && cs.borderBottomStyle !== 'none' && color(cs.borderBottomColor);
        if (bc) pg.drawRectangle({ x: X(r.left), y: Y(r.bottom), width: r.width * K, height: bb * K, color: P.rgb(bc.r, bc.g, bc.b) });
        const tag = el.tagName.toLowerCase();
        if (tag === 'img' || tag === 'svg') {
          if (!r.width || !r.height) return;
          const esFoto = el.classList.contains('foto');
          const src = tag === 'svg' ? (() => { const c = el.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.style.color = cs.color; return 'data:image/svg+xml,' + encodeURIComponent(c.outerHTML); })() : el.src;
          const k = [src, r.width.toFixed(1), r.height.toFixed(1), cs.objectPosition, el.dataset.velo || ''].join('|');
          if (!imgs.has(k)) {
            let c;
            if (tag === 'svg') { const im = await cargarImg(src); c = document.createElement('canvas'); c.width = Math.round(r.width * 6); c.height = Math.round(r.height * 6); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); }
            else c = await fotoCanvas(el, r.width, r.height, esFoto ? 2 : 6);
            const b = await new Promise((ok, mal) => { try { c.toBlob(x => x ? ok(x) : mal(new Error('foto')), esFoto ? 'image/jpeg' : 'image/png', .86); } catch (e) { mal(e); } });
            const by = await b.arrayBuffer();
            imgs.set(k, esFoto ? await doc.embedJpg(by) : await doc.embedPng(by));
          }
          const caja = { x: X(r.left), y: Y(r.bottom), width: r.width * K, height: r.height * K };
          if (esFoto) { pg.pushOperators(P.pushGraphicsState(), ...camino(r, cs), P.clip(), P.endPath()); pg.drawImage(imgs.get(k), caja); pg.pushOperators(P.popGraphicsState()); }
          else pg.drawImage(imgs.get(k), caja);
          return;
        }
        for (const nodo of el.childNodes) {
          if (nodo.nodeType === 1) await recorrer(nodo);
          else if (nodo.nodeType === 3 && nodo.data.trim()) texto(nodo, cs);
        }
      };
      // Cada renglón tal como lo cortó el navegador, letra por letra, con la misma línea de base
      const texto = (nodo, cs) => {
        const f = fuente(+cs.fontWeight), t = parseFloat(cs.fontSize), c = color(cs.color), rg = document.createRange();
        let act = null; const lineas = [];
        for (let i = 0; i < nodo.data.length; i++) {
          rg.setStart(nodo, i); rg.setEnd(nodo, i + 1);
          const q = rg.getClientRects(), r = q[q.length - 1]; if (!r || !r.width) continue;
          if (!act || Math.abs(r.top - act.top) > 2) lineas.push(act = { top: r.top, x: r.left, s: '' });
          act.s += /\s/.test(nodo.data[i]) ? ' ' : nodo.data[i];
        }
        for (const l of lineas) { const s = l.s.replace(/ +$/, ''); if (s) pg.drawText(s, { x: X(l.x), y: Y(l.top + ascenso(cs)), size: t * K, font: f, color: P.rgb(c.r, c.g, c.b) }); }
      };
      await recorrer(hoja);
    }
    return doc.save();
  }

  // Un solo archivo .html, con fotos, logos y tipografías adentro
  async function aHTML(hojas, { fuentes, titulo, css }) {
    const b64 = async u => { const b = await fetch(u).then(r => { if (!r.ok) throw new Error('foto'); return r.blob(); }); return new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = mal; fr.readAsDataURL(b); }); };
    const cache = {}; let cuerpo = '';
    for (const hoja of hojas) {
      const c = hoja.cloneNode(true), a = [...hoja.querySelectorAll('img')], z = [...c.querySelectorAll('img')];
      for (let i = 0; i < a.length; i++) {
        const el = a[i], k = el.src + '|' + el.width + '|' + (el.dataset.velo || '') + getComputedStyle(el).objectPosition;
        if (el.classList.contains('foto')) { if (!cache[k]) { const r = el.getBoundingClientRect(); cache[k] = (await fotoCanvas(el, r.width, r.height, 2)).toDataURL('image/jpeg', .86); } }
        else cache[k] = cache[k] || await b64(el.src);
        z[i].src = cache[k]; z[i].removeAttribute('data-velo'); z[i].removeAttribute('crossorigin'); z[i].style.objectPosition = '';
      }
      c.querySelectorAll('[data-nopdf]').forEach(e => e.remove());
      cuerpo += c.outerHTML + '\n';
    }
    const ff = (await Promise.all(fuentes.map(async f => `@font-face{font-family:"${f.family}";src:url(${await b64(f.url)}) format("truetype");font-weight:${f.weight}}`))).join('\n');
    return `<!doctype html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=${W}">\n<title>${esc(titulo)}</title>\n<style>\n${ff}\n${css}\nbody{margin:0}html{background:#e6dcd9;-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}.hoja{margin:0 auto 24px}\n@page{size:${W}px ${H}px;margin:0}\n@media print{html{background:none}.hoja{margin:0;break-after:page}.hoja:last-child{break-after:auto}}\n</style></head><body class="kpdf">\n${cuerpo}</body></html>`;
  }

  return { W, H, raiz, iniciar, esc, txt, limpio, medir, paginar, velos, aPDF, aHTML, cargarLibs };
})();
