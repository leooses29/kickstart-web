/* Video de fondo para el Generador de flyers y la Secuencia de historias (dic 2026).
   Las plantillas no cambian: dibujan el fondo con h.fondo() y ctx.drawImage acepta un <video> igual que una foto.
   Este archivo hace dos cosas:
   - abrir(file): prepara un <video> en silencio y en bucle. Le copia el tamaño real a .width/.height para que el
     código que ya usa fondo.width / fondo.height (encuadre, zoom, arrastre) funcione igual que con una foto.
   - grabar(...): reproduce el video desde el principio, dibuja cada cuadro (video + diseño encima) en un canvas y lo
     graba con MediaRecorder. Sale MP4 si el navegador lo permite (Chrome, Edge, Safari) y si no WebM.
   La grabación es en tiempo real: tarda lo mismo que dura el video. Si la pestaña queda en segundo plano, el navegador
   frena el dibujo, por eso la página avisa que no la cambien mientras graba. */
window.VideoFondo = (() => {
  const MAX_SEG = 60;   // Instagram corta las historias de más de 60 s en partes
  const esVideo = x => typeof HTMLVideoElement !== 'undefined' && x instanceof HTMLVideoElement;

  function abrir(file) {
    return new Promise((ok, mal) => {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.onloadeddata = () => {
        if (!v.videoWidth) { mal(new Error('formato')); return; }
        v.width = v.videoWidth; v.height = v.videoHeight;
        v.nombre = file.name || 'video';
        v.play().catch(() => {});   // la vista previa corre en silencio
        ok(v);
      };
      v.onerror = () => mal(new Error('formato'));
      v.src = URL.createObjectURL(file);
    });
  }

  function formato() {
    const tipos = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const t = typeof MediaRecorder !== 'undefined' && tipos.find(x => MediaRecorder.isTypeSupported(x));
    return t ? { mime: t, ext: t.startsWith('video/mp4') ? 'mp4' : 'webm' } : null;
  }
  const puedeGrabar = () => !!(formato() && HTMLCanvasElement.prototype.captureStream);

  // El audio del video pasa a la grabación (no a los parlantes). Un <video> se puede conectar a Web Audio una sola vez,
  // así que se guarda la conexión en el propio elemento.
  function pistaAudio(video) {
    try {
      if (!video._audio) {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        const src = ac.createMediaElementSource(video), dest = ac.createMediaStreamDestination();
        src.connect(dest); video._audio = { ac, dest };
      }
      video._audio.ac.resume();
      return video._audio.dest.stream.getAudioTracks()[0] || null;
    } catch (e) { return null; }
  }

  // Graba el video con el diseño encima. dibujar(ctx) dibuja un cuadro completo (fondo + plantilla) en el canvas.
  async function grabar({ W, H, video, dibujar, sonido = true, onProgreso }) {
    const f = formato(); if (!f) throw new Error('no_soportado');
    const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
    const dur = Math.min(MAX_SEG, isFinite(video.duration) && video.duration > 0 ? video.duration : MAX_SEG);
    const estaba = { loop: video.loop, muted: video.muted, t: video.currentTime };
    video.pause(); video.loop = false;
    await new Promise(r => { video.onseeked = () => { video.onseeked = null; r(); }; video.currentTime = 0; });
    dibujar(ctx);
    const stream = c.captureStream(30);
    const audio = sonido ? pistaAudio(video) : null;
    if (audio) { video.muted = false; stream.addTrack(audio); }
    const rec = new MediaRecorder(stream, { mimeType: f.mime, videoBitsPerSecond: 8_000_000 });
    const partes = []; rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
    const listo = new Promise(r => { rec.onstop = r; });
    rec.start(250);
    await video.play();
    await new Promise(fin => {
      let terminado = false;
      const cortar = () => { if (terminado) return; terminado = true; fin(); };
      video.onended = cortar;
      const paso = () => {
        if (terminado) return;
        dibujar(ctx);
        onProgreso && onProgreso(Math.min(1, video.currentTime / dur));
        if (video.currentTime >= dur - 0.02) { cortar(); return; }
        if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(paso); else requestAnimationFrame(paso);
      };
      paso();
      setTimeout(cortar, (dur + 3) * 1000);   // por si el navegador deja de avisar
    });
    dibujar(ctx);
    rec.stop(); await listo;
    stream.getVideoTracks().forEach(t => t.stop());
    video.onended = null; video.pause(); video.loop = estaba.loop; video.muted = true;
    video.currentTime = 0; video.play().catch(() => {});
    onProgreso && onProgreso(1);
    return { blob: new Blob(partes, { type: f.mime.split(';')[0] }), ext: f.ext, segundos: dur };
  }

  function bajar(blob, nombre) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // Un cuadro del video como JPG (para el encuadre automático, la foto que se pasa a otras herramientas, etc.)
  function cuadro(video, maxLado) {
    const k = maxLado ? Math.min(1, maxLado / Math.max(video.width, video.height)) : 1, c = document.createElement('canvas');
    c.width = Math.round(video.width * k); c.height = Math.round(video.height * k); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    return c;
  }

  return { abrir, grabar, bajar, cuadro, esVideo, puedeGrabar, formato, MAX_SEG };
})();
