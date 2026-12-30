// PDFs precargados por agencia (id de la agencia en el portal). Se guardan una sola vez, la primera vez que se abre la lista.
// Lo que está entre corchetes falta confirmar: la herramienta lo avisa antes de descargar.
const GF = 'fde3d5ab427a36814efab95c61efc39f', ECOS = 'a935db0914886562c1786e57af126758';
const foto = (n, x = 50, y = 50) => ({ url: `/portal/pdfs/${GF}/fotos/${n}.jpg`, x, y });
const dia = (dia, titulo, texto, noche, busquedaFoto) => ({ dia, titulo, texto, noche, busquedaFoto });

// Ecos: programa "Sicilia, Costa Amalfitana y Puglia" (operador Setil, salida 17/05/2027). El precio va entre corchetes porque
// el programa lo da como tarifa neta: Paulina tiene que confirmar el precio final.
const fotoE = (n, x = 50, y = 50) => ({ url: `/portal/pdfs/${ECOS}/fotos/${n}.jpg`, x, y });
const SICILIA = {
  titulo: 'Sicilia, Costa\nAmalfitana y Puglia', etiqueta: 'Salida grupal acompañada', fechas: '17 de mayo al 5 de junio 2027', distintivo: '20 días por el sur de Italia',
  recorrido: 'Palermo, Cefalú, Valle de los Templos, Ragusa, Siracusa, Etna, Taormina, Catania, Reggio Calabria, Capri, Pompeya, Positano, Amalfi, Bari, Matera, Polignano a Mare y Alberobello.',
  promo: { titulo: '', destacado: '', detalle: '' },
  precio: { desde: 'Desde', monto: '[13.210]', moneda: 'usd', base: 'por persona, base doble' },
  incluye: [
    { titulo: 'Aéreos con ITA Airways', detalle: 'Con tasas e impuestos' },
    { titulo: 'Pensión completa con bebida', detalle: 'Agua, gaseosa, copa de vino o cerveza' },
    { titulo: 'Hoteles 4 estrellas', detalle: '17 noches, con impuestos hoteleros' },
    { titulo: 'Todas las visitas del itinerario', detalle: 'Con entradas y guías locales' },
    { titulo: 'Grupo privado con coordinación', detalle: 'Permanente, durante todo el viaje' },
    { titulo: 'Traslados privados en destino', detalle: 'En bus, exclusivos para el grupo' },
    { titulo: 'Traslado al aeropuerto', detalle: 'O al punto de encuentro, según la ruta de salida' },
    { titulo: 'Propinas, maleteros y asistencia', detalle: 'Una maleta por persona, salvo en aeropuertos' },
  ],
  noIncluye: ['Percepciones impositivas.', 'Gastos personales y todo lo que no figure como incluido.'],
  vuelos: [
    { tramo: 'Ida', fecha: '18 de mayo', ruta: 'Ezeiza - Roma', horario: '12:55 - 06:40 (+1)', vuelo: 'AZ 681' },
    { tramo: 'Ida', fecha: '19 de mayo', ruta: 'Roma - Palermo', horario: '10:10 - 11:20', vuelo: 'AZ 1785' },
    { tramo: 'Vuelta', fecha: '4 de junio', ruta: 'Bari - Roma', horario: '19:25 - 20:35', vuelo: 'AZ 1606' },
    { tramo: 'Vuelta', fecha: '4 de junio', ruta: 'Roma - Ezeiza', horario: '22:30 - 07:30 (+1)', vuelo: 'AZ 680' },
  ],
  hoteles: [['Buenos Aires', 'Novotel', '1'], ['Palermo', 'Central Palace Federico II', '3'], ['Ragusa', 'Poggio del Sole Resort', '2'], ['Catania', 'Katana Palace', '3'], ['Santa Doménica', "Suite Hotel L'Oasi di Riaci", '1'], ['Sorrento', 'Grand Hotel Vesubio', '3'], ['Bari', 'Hotel Mice Oriente', '4']].map(([destino, nombre, noches]) => ({ destino, nombre, noches })),
  itinerario: [
    dia('Día 1', 'Salida hacia Buenos Aires', 'Salimos por la mañana hacia Buenos Aires y nos alojamos en el hotel.', 'Buenos Aires', ''),
    dia('Día 2', 'Vuelo hacia Palermo', 'Después del desayuno vamos a Ezeiza para tomar el vuelo.', 'En vuelo', ''),
    dia('Día 3', 'Llegada a Palermo', 'Nos reciben en el aeropuerto y almorzamos. Resto del día libre para descansar o empezar a descubrir la ciudad.', 'Palermo', 'Palermo Sicily'),
    dia('Día 4', 'Palermo y Monreale', 'Conocemos la Catedral, el Palazzo dei Normanni y su Capilla Palatina, cubierta de mosaicos. Almorzamos en Monreale y visitamos el Duomo.', 'Palermo', 'Palermo cathedral'),
    dia('Día 5', 'Gangi y Cefalú', 'Gangi, uno de los pueblos más bellos de Italia, con sus callejuelas y palacios. Después del almuerzo seguimos hacia Cefalú, un pueblo medieval.', 'Palermo', 'Cefalu Sicily'),
    dia('Día 6', 'Valle de los Templos', 'En Agrigento recorremos los templos dóricos de la antigua Akragas. Por la tarde llegamos a Ragusa.', 'Ragusa', 'Valley of the Temples Agrigento'),
    dia('Día 7', 'Módica y Ragusa', 'Visitamos una antigua dulcería de Módica y probamos su famoso chocolate. Por la tarde caminamos por Ragusa, joya del barroco y Patrimonio de la Humanidad.', 'Ragusa', 'Ragusa Ibla'),
    dia('Día 8', 'Siracusa', 'La Fonte Aretusa, donde crecen papiros, y la Catedral de una ciudad fundada por los corintios. Seguimos hacia Catania.', 'Catania', 'Siracusa Ortigia'),
    dia('Día 9', 'Etna y Taormina', 'Subimos en teleférico y en vehículos 4x4 para ver los campos de lava y los cráteres. Después del almuerzo, Taormina y su Teatro Griego.', 'Catania', 'Taormina Etna'),
    dia('Día 10', 'Catania', 'La Piazza del Duomo, la Fuente del Elefante y la Via Etnea. Tarde libre.', 'Catania', 'Catania Sicily'),
    dia('Día 11', 'Reggio Calabria', 'Cruzamos el estrecho de Messina. Paseo por la costanera Falcomatà y visita al museo donde están los Bronces de Riace.', 'Santa Doménica', 'Reggio Calabria'),
    dia('Día 12', 'Pizzo Calabro', 'La iglesia de Piedigrotta, excavada en la roca frente al mar, y el Castillo Murat. Almorzamos, probamos el helado trufa de Pizzo y seguimos a Sorrento.', 'Sorrento', 'Pizzo Calabria'),
    dia('Día 13', 'Capri', 'Día completo en la isla: Anacapri, Capri, almuerzo en un restaurante local y tiempo libre.', 'Sorrento', 'Capri Italy'),
    dia('Día 14', 'Pompeya', 'Visita guiada por los templos, las villas y los mosaicos de la ciudad sepultada por el Vesubio en el año 79. Tarde libre en Sorrento.', 'Sorrento', 'Pompeii'),
    dia('Día 15', 'Costa Amalfitana', 'Positano, con sus casas sobre el mar, y Amalfi, la antigua república marítima. Seguimos hacia Bari.', 'Bari', 'Positano Amalfi coast'),
    dia('Día 16', 'Bari', 'El casco antiguo, la Basílica de San Nicola y las mujeres que preparan orecchiette en la calle. Tarde libre.', 'Bari', 'Bari old town'),
    dia('Día 17', 'Matera y Polignano a Mare', 'Los Sassi de Matera, con una casa cueva y sus muebles típicos. Después del almuerzo, Polignano a Mare, sobre el acantilado.', 'Bari', 'Matera Italy'),
    dia('Día 18', 'Alberobello y Locorotondo', 'Los trulli de Alberobello y el Trullo Sovrano. Almuerzo en una masseria con vinos, aceite de oliva y productos locales. Cerramos en Locorotondo.', 'Bari', 'Alberobello trulli'),
    dia('Día 19', 'Regreso', 'Mañana libre. Después del almuerzo vamos al aeropuerto.', 'En vuelo', ''),
    dia('Día 20', 'Llegada', 'Llegamos a la Argentina por la mañana, con traslado según la ruta de salida.', '', ''),
  ],
  hojas: [{ titulo: 'El viaje, día por día', foto: fotoE('palermo', 50, 60) }, { titulo: '', foto: null }, { titulo: '', foto: fotoE('capri', 50, 45) }, { titulo: '', foto: fotoE('alberobello', 50, 40) }],
  fotosPaquete: [fotoE('sorrento', 50, 40), fotoE('puerto-amalfi', 50, 74)], fotosPrecio: [fotoE('matera', 50, 50)],
  tarifas: [{ base: 'Doble', porPersona: '[13.210] USD', total: '' }, { base: 'Single', porPersona: '[15.680] USD', total: '' }],
  pasos: [
    { titulo: 'Conversamos', texto: 'Me contás qué esperás del viaje y te respondo todas las dudas.' },
    { titulo: 'Reservás tu lugar', texto: 'Con el 35 % del valor del viaje queda confirmada tu reserva.' },
    { titulo: 'Preparamos el viaje', texto: 'El saldo se completa 60 días antes de la salida. Hay una reunión previa con el grupo.' },
  ],
  antes: [
    { titulo: 'Pasaporte', texto: 'con vencimiento posterior a los seis meses del viaje.' },
    { titulo: 'Grupo mínimo', texto: 'la salida se confirma con 15 pasajeros.' },
    { titulo: 'Hoteles', texto: 'los previstos o similares.' },
    { titulo: 'Cancelaciones', texto: 'se aplican las políticas de las compañías aéreas y de los servicios contratados.' },
  ],
  cierre: '¿Empezamos a prepararlo?', contacto: 'WhatsApp 351 377-0112 · @ecosviajesconsentido',
  legales: 'Programa y tarifa sujetos a modificaciones y disponibilidad. Tarifa por persona, expresada en dólares estadounidenses. No incluye percepciones. Legajo N° 21241',
  portada: fotoE('amalfi', 50, 50), busquedaPortada: 'Amalfi coast',
};

export const PDFS_INICIALES = {
  [ECOS]: [{ id: 'EcosSicilia1', datos: SICILIA }],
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
