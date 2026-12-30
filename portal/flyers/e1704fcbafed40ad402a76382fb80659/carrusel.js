/* Tema del Carrusel de Planisferio Villa María (dic 2026): azul con degradé, celeste, globo del logo y ruta punteada con avión.
   Los slides se dibujan en portal/js/carrusel-motor.js; acá va solo la estética de la agencia. Contrato: ver README, "Carrusel". */
window.TemaCarrusel = {
  nombre: 'Planisferio Villa María', archivo: 'planisferio-vm',
  fuentes: [500, 700, 800, 900].map(w => ({ family: 'PVM Montserrat', weight: w, file: `montserrat-${w}.woff2` })),
  imagenes: { logo: 'logo-blanco.png' },
  titulo: "'PVM Montserrat'", texto: "'PVM Montserrat'", pesoTitulo: 900, pesoGigante: 900, pesoFuerte: 700, pesoMax: 800, pesoTexto: 500,
  interlinea: 1.04, tamHook: 112, tamTitulo: 86, logoAncho: 235, radio: 26, radioTarjeta: 26, cajaPalabra: 30, pildora: h => h / 2, lista: 'tarjetas',
  osc: '6,38,79', velo: '8,87,184', panel: ['#0B6ADB', '#0857B8', '#05316F'], claro: '#EAF4FD',
  marco: { pad: 14, color: '#fff', radio: 6, texto: '#0A3F8F' },
  c: { resalte: '#7FD3F7', acento: '#0857B8', sobreAcento: '#fff', sobreClaro: '#0A2C5E', sobreClaro2: '#0A2C5E', acentoClaro: '#0857B8', tarjetaOn: '#0857B8', linea: '#7FC4F2', sobrePanel: '#fff', ticket: '#0857B8', tilde: '#fff', sobreTilde: '#0857B8', palabra: '#0857B8' },
  adorno(u, capa) {
    const { ctx } = u;
    const globo = (x, y, r, color, op) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-18 * Math.PI / 180); ctx.strokeStyle = color; ctx.globalAlpha = op; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); [.33, .7].forEach(k => { ctx.beginPath(); ctx.ellipse(0, 0, r * k, r, 0, 0, 7); ctx.stroke(); });
      [-.6, -.2, .2, .6].forEach(k => { const w = Math.sqrt(r * r - (r * k) ** 2); ctx.beginPath(); ctx.moveTo(-w, r * k); ctx.lineTo(w, r * k); ctx.stroke(); }); ctx.restore();
    };
    if (capa === 'claro') u.id === 'dia' ? globo(60, 1240, 400, '#0857B8', .1) : globo(1070, 1230, 420, '#0857B8', .13);
    if (capa === 'panel' && u.id === 'lugar') globo(1020, 120, 430, '#fff', .13);
    if (capa === 'panel' && u.id === 'viaje') globo(80, 1230, 460, '#fff', .12);
    if (capa === 'foto' && u.id === 'hook' && !u.suelta) {   // ruta punteada con el avión, hacia la foto que cruza al slide 2
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([2, 17]); u.sombra(8, .5, 1);
      ctx.beginPath(); ctx.moveTo(80, 1210); ctx.bezierCurveTo(260, 1080, 420, 1290, 640, 1180); ctx.stroke(); ctx.setLineDash([]);
      CarruselMotor.avion(ctx, 652, 1174, 62, 2, '#fff'); u.sombra(0);
    }
  }
};
