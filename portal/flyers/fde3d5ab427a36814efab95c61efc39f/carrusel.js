/* Tema del Carrusel de GF Travel (dic 2026): oscuro cálido, amarillo y bordó, forma de hoja y ruta con paradas (salidas grupales).
   Los slides se dibujan en portal/js/carrusel-motor.js; acá va solo la estética de la agencia. Contrato: ver README, "Carrusel". */
window.TemaCarrusel = {
  nombre: 'GF Travel', archivo: 'gf-travel',
  fuentes: [400, 700, 800].map(w => ({ family: 'Lexend GF', weight: w, file: `lexend-deca-${w}.woff2` })),
  imagenes: { logo: 'logotipo-blanco.svg' },
  titulo: "'Lexend GF'", texto: "'Lexend GF'", pesoTitulo: 800, pesoGigante: 800, pesoFuerte: 700, pesoMax: 700, pesoTexto: 400,
  interlinea: 1.06, tamHook: 100, tamTitulo: 78, logoAncho: 300, radio: [0, 60, 0, 60], radioTarjeta: [0, 44, 0, 44], cajaPalabra: [0, 44, 0, 44], pildora: () => [0, 30, 0, 30], lista: 'numeradas',
  osc: '22,20,14', velo: '52,16,12', panel: ['#2F2A20', '#211F17', '#14130E'], claro: '#FBF4E6',
  marco: { pad: 12, color: '#fff', radio: [0, 50, 0, 50], texto: '#2A2B21' },
  c: { resalte: '#FBB03B', acento: '#990B07', sobreAcento: '#fff', sobreClaro: '#2A2B21', sobreClaro2: '#2A2B21', acentoClaro: '#990B07', tarjetaOn: '#2A2B21', linea: '#FBB03B', sobrePanel: '#fff', ticket: '#990B07', tilde: '#FBB03B', sobreTilde: '#2A2B21', palabra: '#990B07' },
  adorno(u, capa) {
    if (capa !== 'arriba') return;   // la ruta sigue de slide en slide; la parada roja marca en cuál vas
    const { ctx } = u, y = 1312;
    ctx.strokeStyle = '#FBB03B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke();
    [180, 540, 900].forEach(x => { ctx.beginPath(); ctx.arc(x, y, x === 540 ? 16 : 9, 0, 7); ctx.fillStyle = x === 540 ? '#990B07' : '#FBB03B'; ctx.fill(); ctx.stroke(); });
  }
};
