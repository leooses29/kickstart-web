// PDFs precargados por agencia (id de la agencia en el portal). Se guardan una sola vez, la primera vez que se abre la lista.
// Lo que está entre corchetes falta confirmar: la herramienta lo avisa antes de descargar.
const GF = 'fde3d5ab427a36814efab95c61efc39f';
const foto = (n, x = 50, y = 50) => ({ url: `/portal/pdfs/${GF}/fotos/${n}.jpg`, x, y });
const dia = (dia, titulo, texto, noche, busquedaFoto) => ({ dia, titulo, texto, noche, busquedaFoto });

export const PDFS_INICIALES = {
  [GF]: [{
    id: 'SuenosOeste1',
    datos: {
      titulo: 'Sueños\ndel Oeste', etiqueta: '+ 5 noches en Miami', fechas: '27 de Mayo al 12 de Junio 2027', distintivo: 'Grupal acompañada - 15 noches en total',
      recorrido: 'Los Ángeles - San Diego - Las Vegas - Grand Canyon - Yosemite - San Francisco - Monterey - Miami',
      promo: { titulo: 'Primeros 10 pasajeros', destacado: '100 usd de descuento', detalle: 'Para reservas hasta el 10 de Enero' },
      precio: { desde: 'desde', monto: '6590', moneda: 'usd', base: 'por persona - base doble' },
      incluye: [
        { titulo: '10 noches de circuito', detalle: 'Hoteles de categoría superior' },
        { titulo: '5 noches en Miami', detalle: 'Playa y compras. [Hotel y régimen]' },
        { titulo: '10 desayunos', detalle: 'Todos los días del circuito, desde el 2' },
        { titulo: 'Guía en español', detalle: 'Acompaña durante todo el circuito' },
        { titulo: 'Bus de lujo o minibús', detalle: 'Según la cantidad de pasajeros' },
        { titulo: 'Visitas del itinerario', detalle: 'Salvo las marcadas como opcionales' },
        { titulo: 'Traslados en Los Ángeles', detalle: 'De llegada y de salida, por LAX' },
        { titulo: '1 almuerzo', detalle: 'En la visita al Grand Canyon' },
      ],
      noIncluye: ['Almuerzos y cenas, salvo los que figuran en el itinerario.', 'Entradas a museos, edificios y monumentos que no digan "incluido".', 'Aéreos: [confirmar si van incluidos y qué tramos]'],
      vuelos: [],
      hoteles: [
        ['Los Ángeles', 'Four Points by Sheraton LA Westside', '2'], ['San Diego', 'Hampton Inn San Diego-Downtown', '1'], ['Las Vegas', 'Planet Hollywood Las Vegas Casino', '2'],
        ['Oakhurst (Yosemite)', 'Hampton Inn Oakhurst Yosemite', '1'], ['San Francisco', 'Holiday Inn Express Fisherman’s Wharf', '2'], ['Santa Maria', 'The Historic Santa Maria Inn', '1'],
        ['Los Ángeles', 'Four Points by Sheraton LA Westside', '1'], ['Miami', '[Nombre del hotel]', '5'],
      ].map(([destino, nombre, noches]) => ({ destino, nombre, noches })),
      itinerario: [
        dia('Día 1', 'Los Ángeles', 'Te recibimos en el aeropuerto LAX y te llevamos al hotel. Resto del día libre.', 'Los Ángeles', 'Hollywood sign'),
        dia('Día 2', 'Los Ángeles', 'Desayuno y día libre para recorrer a tu ritmo. Podés sumar un tour por las playas de California, ir de compras cerca del hotel o visitar Universal Studios, Warner Brothers Studios o Disneyland (opcionales).', 'Los Ángeles', 'Los Angeles beach'),
        dia('Día 3', 'Los Ángeles → San Diego', 'Desayuno y salida hacia San Diego, bordeando la costa. Visitamos La Jolla, Mission Bay, Old Town, la bahía, el Gaslamp District, la isla de Coronado y el parque Balboa. Noche libre.', 'San Diego', 'San Diego coast'),
        dia('Día 4', 'San Diego → Las Vegas', 'Desayuno y viaje por el desierto de Mojave, con una parada en Barstow, sobre la Ruta 66. A la noche se ofrece un tour por los casinos, para ver las luces y los espectáculos de la ciudad.', 'Las Vegas', 'Las Vegas strip'),
        dia('Día 5', 'Las Vegas → Grand Canyon → Las Vegas', 'Desayuno y salida al Grand Canyon West, en tierras de la nación Hualapai. Paramos en Eagle Point, donde está el puente de cristal Skywalk, y en Guano Point, con una vista de casi 360 grados. Almuerzo incluido y regreso. Noche libre.', 'Las Vegas', 'Grand Canyon'),
        dia('Día 6', 'Las Vegas → Oakhurst', 'Desayuno y parada en Calico, un pueblo fantasma que vivió de las minas de plata. Seguimos por Bakersfield (almuerzo no incluido) y los campos frutales del valle central de California, hasta Oakhurst, al pie de la Sierra Nevada.', 'Oakhurst', 'Calico ghost town'),
        dia('Día 7', 'Oakhurst → Yosemite → San Francisco', 'Desayuno y visita al Parque Nacional Yosemite, con paradas para fotos y para ver las sequoias gigantes de Mariposa Grove. Almuerzo no incluido. Seguimos a San Francisco. Noche libre.', 'San Francisco', 'Yosemite valley'),
        dia('Día 8', 'San Francisco', 'Desayuno y tour panorámico: torre Coit, la pequeña Italia, Union Square, Civic Center, las casas victorianas de Alamo Square, Twin Peaks y el puente Golden Gate. Cerramos en la calle Lombard, la del famoso zigzag. Resto del día libre.', 'San Francisco', 'Golden Gate bridge'),
        dia('Día 9', 'San Francisco → Monterey y Carmel → Santa Maria', 'Desayuno y viaje al sur por Silicon Valley. En Monterey, primera capital de California, recorremos Fisherman’s Wharf, Cannery Row y Pacific Grove. Después, Carmel, el pueblo de los artistas (almuerzo no incluido).', 'Santa Maria', 'Monterey coast'),
        dia('Día 10', 'Santa Maria → Santa Bárbara → Los Ángeles', 'Desayuno y parada en Santa Bárbara para ver su misión por fuera y la costa. En Los Ángeles, tour panorámico por Beverly Hills, Rodeo Drive, Hollywood, el Teatro Chino, la Avenida de las Estrellas, Sunset Boulevard y la Plaza Olvera.', 'Los Ángeles', 'Santa Barbara'),
        dia('Día 11', 'Los Ángeles → Miami', 'Desayuno y traslado al aeropuerto LAX a la hora indicada. Fin del circuito y viaje a Miami. [Vuelo y horario]', 'Miami', 'Miami Beach'),
        dia('5 noches', 'Miami', 'Días libres para playa y compras. [Hotel, zona, traslados y régimen]. Regreso el 12 de Junio.', '', 'Miami Beach'),
      ],
      hojas: [
        { titulo: 'Tu viaje, día por día', foto: foto('hollywood', 50, 42) },
        { titulo: 'Grand Canyon y Yosemite', foto: foto('grand-canyon') },
        { titulo: 'La costa y Miami', foto: foto('miami') },
      ],
      tarifas: [
        { base: 'Doble (2 adultos)', porPersona: '6590 usd', total: '13180 usd' },
        { base: 'Triple (3 adultos)', porPersona: '[precio] usd', total: '[total] usd' },
        { base: 'Single (1 adulto)', porPersona: '[precio] usd', total: '[total] usd' },
      ],
      pasos: [
        { titulo: 'Escribinos', texto: 'Confirmamos lugares y precio del día.' },
        { titulo: 'Señá tu lugar', texto: 'Con [monto o %] queda firme la reserva.' },
        { titulo: 'Pagá el saldo', texto: 'Hasta [fecha], en [formas de pago].' },
      ],
      antes: [
        { titulo: 'Visa', texto: 'es obligatorio tener visa para los Estados Unidos.' },
        { titulo: 'Horarios', texto: 'la hora de inicio de los paseos puede cambiar. Si pasa, te avisamos el nuevo horario.' },
        { titulo: 'Hoteles', texto: 'por fuerza mayor se puede usar otro de la misma categoría.' },
        { titulo: 'Asistencia al viajero', texto: '[incluida, o precio para sumarla]' },
        { titulo: 'Cambios y cancelaciones', texto: '[política del paquete]' },
      ],
      cierre: 'Reservá Hoy', contacto: '@gftravelcerro',
      legales: 'Tarifa dinámica sujeta a disponibilidad. Incluye impuestos. Tarifa expresada en moneda dólar estadounidense. Tarifa en BASE DOBLE. GF Travel SRL Leg 17169',
      portada: foto('las-vegas'), busquedaPortada: 'Las Vegas welcome sign',
    },
  }],
};
