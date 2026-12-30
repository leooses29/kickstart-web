/* Tema del Carrusel de Aterrizar Oliva (dic 2026): violeta, amarillo y verde agua, letra manuscrita, etiquetas que salen del borde y
   la estela amarilla del avión del logo, que avanza de slide en slide.
   Los slides se dibujan en portal/js/carrusel-motor.js; acá va solo la estética de la agencia. Contrato: ver README, "Carrusel". */
window.TemaCarrusel = {
  nombre: 'Aterrizar Oliva', archivo: 'aterrizar-oliva', firma: 'Viajemos juntos',
  fuentes: [{ family: 'Gilroy AO', weight: 500, file: 'gilroy-medium.woff2' }, { family: 'Gilroy AO', weight: 900, file: 'gilroy-heavy.woff2' }, { family: 'Travellia AO', weight: 400, file: 'travellia.woff2' }],
  imagenes: { logo: 'logo-blanco.png' },
  titulo: "'Gilroy AO'", texto: "'Gilroy AO'", script: "'Travellia AO'", pesoTitulo: 900, pesoGigante: 900, pesoFuerte: 900, pesoMax: 900, pesoTexto: 500,
  interlinea: 1.05, tamHook: 110, tamTitulo: 86, logoAncho: 300, radio: 40, radioTarjeta: 40, cajaPalabra: 96, pildora: h => h / 2, lista: 'pildoras',
  osc: '12,60,68', velo: '78,34,120', panel: ['#7440A6', '#5E2D89', '#451C6B'], claro: '#F4F1F7',
  marco: { pad: 14, color: '#fff', radio: 34, texto: '#4A1F72' },
  c: { resalte: '#FFCD00', acento: '#5E2D89', sobreAcento: '#fff', sobreClaro: '#4A1F72', sobreClaro2: '#4A1F72', acentoClaro: '#2F8186', tarjetaOn: '#5E2D89', linea: '#B9A2CE', sobrePanel: '#fff', ticket: '#5E2D89', tilde: '#FFCD00', sobreTilde: '#4A1F72', palabra: '#5E2D89' },
  adorno(u, capa) {
    if (capa !== 'arriba') return;
    const { ctx } = u, f = x => 1306 + 14 * Math.sin((x + u.i * 1080) / 1080 * Math.PI), x = 150 + (u.n > 1 ? u.i / (u.n - 1) : 0) * 780;
    ctx.strokeStyle = '#E9A911'; ctx.lineWidth = 7; ctx.beginPath(); for (let a = 0; a <= 1080; a += 10) ctx.lineTo(a, f(a)); ctx.stroke();
    CarruselMotor.avion(ctx, x, f(x), 90, 1.7, '#E9A911', { numero: '#F4F1F7', dia: '#F4F1F7' }[u.id] || '#3A1A5C');
  }
};
