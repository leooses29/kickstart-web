/* Tema del Carrusel de Aterrizar Villa María (dic 2026): violeta y amarillo, letra manuscrita y la ola del flyer, que sigue de slide en slide.
   Los slides se dibujan en portal/js/carrusel-motor.js; acá va solo la estética de la agencia. Contrato: ver README, "Carrusel". */
window.TemaCarrusel = {
  nombre: 'Aterrizar Villa María', archivo: 'aterrizar-villa-maria', firma: 'Tu próximo viaje',
  fuentes: [{ family: 'Gilroy AVM', weight: 500, file: 'gilroy-medium.woff2' }, { family: 'Gilroy AVM', weight: 900, file: 'gilroy-heavy.woff2' }, { family: 'Travellia AVM', weight: 400, file: 'travellia.woff2' }],
  imagenes: { logo: 'logo.png' },
  titulo: "'Gilroy AVM'", texto: "'Gilroy AVM'", script: "'Travellia AVM'", pesoTitulo: 900, pesoGigante: 900, pesoFuerte: 900, pesoMax: 900, pesoTexto: 500,
  interlinea: 1.05, tamHook: 112, tamTitulo: 88, logoAncho: 300, radio: 20, radioTarjeta: 18, cajaPalabra: 22, pildora: h => h * .25, lista: 'tarjetas',
  osc: '48,20,82', velo: '94,45,137', panel: ['#7B41AF', '#6E37A0', '#552680'], claro: '#FBF6FF',
  marco: { pad: 14, color: '#fff', radio: 10, texto: '#5E2D89', cinta: '#FDC23A' },
  c: { resalte: '#FDC23A', acento: '#FDAF01', sobreAcento: '#4A2070', sobreClaro: '#4A2070', sobreClaro2: '#4A2070', acentoClaro: '#7A3FB0', tarjetaOn: '#5E2D89', linea: '#FDC23A', sobrePanel: '#fff', ticket: '#5E2D89', tilde: '#FDAF01', sobreTilde: '#4A2070', palabra: '#5E2D89' },
  adorno(u, capa) {
    if (capa !== 'arriba') return;
    const { ctx } = u, f = x => 1300 + 20 * Math.sin((x + u.i * 1080) / 1080 * 2 * Math.PI * .75 + .8);
    [['#FDAF01', 0], ['#4A2070', 17]].forEach(([c, d]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 1350); for (let a = 0; a <= 1080; a += 10) ctx.lineTo(a, f(a) + d); ctx.lineTo(1080, 1350); ctx.fill(); });
  }
};
