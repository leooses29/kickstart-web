# kickstartmarketing.com.ar

Sitio de Kickstart Marketing y portal de agencias. Se publica solo en Netlify con cada cambio en `main`.

## Portal de agencias — planificación

- Cada agencia entra en `/portal/login.html`, elige su nombre y escribe su **código de acceso**.
- Los códigos se cargan en el Planificador Kickstart (Empresas → Modificar → "Código de acceso al portal").
  Una empresa sin código no aparece en el portal.
- `portal/data/<agencia>.json` guarda la planificación de cada agencia **encriptada con su código**
  (AES-GCM + PBKDF2). Sin el código correcto no se puede leer. `portal/data/agencias.json` solo lista nombres.
- La tarea programada "Vistas de clientes Kickstart" regenera estos archivos todas las mañanas con
  `tools/publicar_portal.py` y los sube a este repositorio.

Para cambiar el código de una agencia: editalo en el planificador. La próxima actualización vuelve a encriptar
sus datos con el código nuevo y el anterior deja de funcionar.

## Portal de agencias — Generador de Guiones (IA)

- Página: `/portal/guiones-ads.html`. La agencia carga destino, paquete y precio y recibe un guion de 20–25 s
  (hook principal, guion por bloques, 3 hooks alternativos y copy). Cada guion o nueva versión usa 1 crédito.
- **Desde el flyer**: arriba del formulario la agencia puede subir el flyer, una captura del mayorista o el PDF del paquete
  y la IA saca de ahí destino, qué incluye, fechas y precio para armar el guion (mismo crédito). Los campos pasan a ser
  opcionales y lo que se escriba a mano tiene prioridad sobre el archivo. El archivo no se guarda: en Netlify Blobs queda
  solo su tipo y tamaño. En "Otra versión" o "Ajustar" se vuelve a mandar el archivo si sigue cargado en la pantalla.
- **Desde el Generador de flyers**: el botón "Crear guion para anuncios con este flyer" abre esta página con el flyer adjunto y
  destino, paquete y precio completados (mismo traspaso que la Secuencia de historias: `Portal.traspaso.dejar(datos, 'guion')`).
- **Guiones al planificador de la agencia (solo Kickstart)**: en un navegador donde se entró una vez al panel interno
  (`/portal/admin-ia.html`, guarda la clave en ese navegador), cada guion de Guiones para anuncios muestra "Mandar al planificador"
  (con el mes) y después "Avisar a la agencia por WhatsApp" (mensaje armado, sin número: se elige el chat). La agencia lo ve en
  vivo en Planificación → "Guiones del mes" y en Guiones para anuncios → "Guiones que te preparó Kickstart para grabar", y lo marca
  con "Ya lo grabé". El panel interno lista todos con su estado. Se guardan en Netlify Blobs: `planificador/<agencia>/<id del guion>`.
  Acciones: `/api/ia-admin` `plan_mandar`, `plan_quitar`, `plan_lista`; `/api/ia` `planificador`, `grabado`.
- Funciones de Netlify: `netlify/functions/ia.mjs` (`/api/ia`) y `netlify/functions/ia-admin.mjs` (`/api/ia-admin`).
  La lógica está en `netlify/lib/ia-core.mjs`; las instrucciones de la IA en `netlify/lib/instrucciones.mjs`
  (editá ese texto para ajustar la estrategia).
- La función verifica a la agencia abriendo su archivo encriptado con el código que manda; no guarda contraseñas.
- Créditos y guiones generados se guardan en Netlify Blobs (store `generador-guiones`). Se reinician el 1° de cada mes.
- Panel interno: `/portal/admin-ia.html` (uso por agencia, costo aproximado, guiones con 👍/👎 y comentarios, sumar créditos).

Variables de entorno en Netlify (Site configuration → Environment variables):

| Variable | Para qué |
|---|---|
| `ANTHROPIC_API_KEY` | Clave de la API de Anthropic (secreta). Sin ella la herramienta muestra "se está configurando". |
| `ADMIN_KEY` | Clave del panel interno (mínimo 12 caracteres). |
| `ANTHROPIC_MODEL` | Opcional. Por defecto `claude-sonnet-5-5`. |
| `CREDITOS_MES` | Opcional. Créditos por agencia por mes; por defecto 40. Por agencia: campo `iaCreditos` en el planificador. |

## Portal de agencias — Generador de flyers

- Página: `/portal/flyers.html`. La agencia carga los datos del paquete y una foto de fondo y descarga el flyer en PNG
  con su estética. No usa IA ni créditos: todo se dibuja en el navegador.
- La estética de cada agencia está en `portal/flyers/<id>/plantilla.js`, donde `<id>` es el mismo hash del usuario que
  usa `portal/data/<id>.json` (así no queda a la vista el nombre de la agencia). En esa carpeta van también los logos,
  las tipografías y la foto de muestra.
- Solo las agencias que tienen carpeta ven el generador en el menú y en el panel; al resto les sigue apareciendo "Próximamente".
- Para sumar una agencia: calcular su id con `python3 -c "import sys; sys.path.insert(0,'tools'); import publicar_portal as p; print(p.id_usuario('USUARIO'))"`,
  copiar una carpeta existente con ese nombre y adaptar `plantilla.js` (campos, textos por defecto y la función `dibujar`).
- **Ordenar la info con IA** (arriba del formulario): la agencia pega toda la info del paquete o sube la foto de un flyer
  o el PDF del operador, y la IA deja solo lo que va en el flyer (destino, fecha, qué incluye, llamado a la acción, precio,
  moneda y aclaración), respetando los límites de caracteres. Lo que queda afuera se muestra como "usalo en el copy".
  Usa `/api/ia` con la acción `flyer`, descuenta 1 crédito (los mismos del Generador de Guiones) y queda registrado en
  Netlify Blobs (`flyers/<mes>/`), visible en el panel interno. Las instrucciones están en `netlify/lib/instrucciones-flyer.mjs`.
  Cada plantilla indica qué campo completa cada dato (`ia` en `plantilla.js`) y los límites de cada campo (`max`, `lineas`).
- Formato 4:5 para anuncios (dic 2026): `{ id: 'feed', nombre: 'Feed 4:5', W: 1080, H: 1350, salida: 1440 }`. Se diseña en 1080×1350 y se descarga en
  1440×1800, la medida que recomienda Meta para el feed. Lo tienen todas las plantillas menos Netanya (`salida` = ancho del PNG; los videos salen en 1080×1350). El cuadrado queda para carruseles.
- Formatos: cada plantilla define los suyos en `formatos` (la agencia elige en la vista previa y puede descargar todos juntos;
  cada formato guarda su propio encuadre de la foto). `dibujar` recibe `h.formato`, `h.W` y `h.H`.
- **Guardar en Drive**: el botón "Guardar en Paquetes vigentes (Drive)" sube el flyer del formato que se está viendo a la
  carpeta "Paquetes vigentes" de la agencia. Solo aparece si la agencia tiene carpeta en `netlify/lib/carpetas-paquetes.mjs`
  (id de la agencia → id de la carpeta de Drive) y si están configuradas las variables de abajo. La función es
  `netlify/functions/flyer-drive.mjs` (`/api/flyer-drive`) y la subida la hace una aplicación web de Google Apps Script
  (`tools/drive-flyers.gs`) con la cuenta de Kickstart, que solo guarda en carpetas cuyo nombre diga "Paquetes vigentes".

  Configuración (una sola vez):
  1. Con la cuenta de Kickstart que puede editar las carpetas, entrar a script.google.com → Nuevo proyecto, pegar
     `tools/drive-flyers.gs` y guardar.
  2. Configuración del proyecto (engranaje) → Propiedades del script → agregar `SECRETO` con una clave larga inventada.
  3. Elegir la función `autorizar` → Ejecutar → aceptar los permisos de Drive.
  4. Implementar → Nueva implementación → Tipo: Aplicación web → Ejecutar como: Yo → Quién tiene acceso: Cualquier persona → Implementar.
     Copiar la URL que termina en `/exec`.
  5. En Netlify → Site configuration → Environment variables: `DRIVE_WEBAPP_URL` = esa URL y `DRIVE_SECRET` = la misma clave
     del paso 2. Volver a publicar el sitio (Deploys → Trigger deploy).

  Para sumar otra agencia: agregar su línea en `netlify/lib/carpetas-paquetes.mjs`.
- **Historial de flyers** (`portal/js/historial-flyers.js`, dic 2026): el flyer en curso se guarda solo, así que al volver de
  otra herramienta sigue como estaba. A la derecha de la vista previa quedan los últimos 10 flyers de la agencia: entran al
  descargar, guardar en Drive, pasar a otra herramienta o tocar "Guardar"; al tocar uno vuelve con datos, foto y encuadres.
  Mismo destino, fecha y fondo = se actualiza; si cambia alguno = flyer nuevo. Se guarda en el navegador (IndexedDB), separado
  por agencia: no se ve desde otra computadora ni usa Netlify. Los videos de más de 150 MB no se guardan (sí los datos).
- **Fondos sugeridos (Banco de fondos de Drive)**: desde dic 2026 NO se muestran en el Generador de flyers (las fotos del
  banco todavía no están a la altura): el fondo sale de Unsplash o de una foto subida. El backend sigue disponible
  (`/api/flyer-drive`, acciones `fondos` y `fondo`, script `tools/drive-flyers.gs`) y la Secuencia de historias lo sigue usando.
- **Buscar fotos en Unsplash**: el agente busca fotos en Unsplash (por defecto con el
  destino cargado) y toca una para usarla de fondo. Función `netlify/functions/fotos.mjs` (`/api/fotos`, acciones
  `estado`, `buscar` y `usar`). Se activa sola cuando existe la variable `UNSPLASH_ACCESS_KEY` en Netlify (la Access Key de
  la app "Portal Kickstart" en unsplash.com/oauth/applications); sin ella el bloque no aparece. Reglas de Unsplash que la
  herramienta ya cumple: las fotos se cargan desde las direcciones de Unsplash (hotlinking), se muestra el crédito del
  fotógrafo con link y, al elegir una foto, se le avisa a Unsplash (acción `usar`). En modo demo Unsplash permite 50
  búsquedas por hora para todo el portal; para más, pedir "Apply for production" en la página de la app.
- **Encuadre automático**: al poner una foto (subida o de Unsplash), la IA marca dónde están las personas (acción `encuadre`
  de `/api/ia`, no usa créditos; tope de 400 por agencia por mes) y el generador elige para cada formato el zoom y la
  posición en que el texto de la plantilla no tape caras ni cuerpos. Las zonas de texto se miden solas a partir de lo que
  dibuja cada plantilla, así que sirve para cualquier plantilla nueva sin configurar nada.
- Plantillas cargadas: GF Travel, Aterrizar Villa María (PSD "flyer_2026_edith", versión dic 2026: lo que incluye va en una píldora violeta y el llamado a la acción en una blanca), Aterrizar Oliva (PSD "Flyer_2027", dic 2026: servicios en píldoras violetas, destacado opcional en cápsula blanca debajo del destino y precio en caja verde agua), Netanya y Babel Viajes V. Mercedes (todas con historia 1080×1920 y cuadrado 1080×1080).
  La de Aterrizar usa las tipografías originales del PSD (Gilroy y Travellia), cargadas como .woff2 en su carpeta.
  La de Netanya Viajes (`b03441d78ee8cf115e38f15015eaa4d5`, solo anuncios) replica el PSD "flyer_estetica_2"; usa Kanit
  en lugar de Kiro (la del PSD, paga): para pasar a Kiro, subir sus .woff2 y cambiar `fuentes` y `FONT` en su plantilla.js.
  La de Babel Viajes V. Mercedes (`9ea9149520c2a3cfcaf7bf2a1f3708d6`) replica el PSD "edit_flyer_2027": servicios en barras
  azules con ícono elegido según el texto (avión, luna, micro, hotel; si no coincide, un tilde). Usa las tipografías
  del PSD: LEMON MILK y Billion Dreams. Sin Secuencia de historias todavía.
  La de Destínate (`97dae0f80ec112e9b95c7b3734c79890`, dic 2026) replica sus flyers de Cyber Monday: cinta rosa con texto
  repetido, círculo de urgencia ("72HS"), destino en Anton, sello inclinado con ícono, píldora de noches, servicios con íconos
  dibujados según el texto (avión, micro, cama, taza, escudo; si no coincide, un tilde) y precio en Poppins. Cinta, sello y
  círculo son opcionales (vacíos = no salen). Campo "Color": Rosa (posteos) o Fucsia (historias). Tiene Secuencia de historias.
  La de Planisferio Villa María (`e1704fcbafed40ad402a76382fb80659`, usuario "planisferiovm", dic 2026) replica sus flyers de Búzios: fecha en
  píldora con borde blanco, destino en Montserrat Black con degradé blanco → celeste, frase opcional en un zócalo azul arriba del precio, tarjeta blanca de
  precio a la izquierda, servicios en círculos blancos con íconos azules y logo sobre degradé blanco. El logo se recortó del
  flyer: si llega el original, reemplazar `logo-azul.png` / `logo-blanco.png`. Tiene Secuencia de historias.
  La de Planisferio San Vicente (`a8197c0c97f26ca5ecfb592ec164b52c`, usuario "Planisferio San Vicente", dic 2026) replica sus flyers "Rio y Búzios" y
  "Búzios": destino en Fredoka con sombra azul, rayitas y avión con estela; píldora de fecha; tarjeta de precio con un precio
  ("USD 990 | por persona en base doble") o dos (campos `precio2`, `etiqueta1`, `etiqueta2`); píldora "Salidas desde"
  opcional; "INCLUYE" con hasta 5 servicios; botón y logo blanco. Tiene Secuencia de historias.
  La de Hollitrips (`39daa13c6297327d4cd7fa1255480589`, usuario "Hollitrips", dic 2026) replica su flyer de Perú y su manual (KEY_VISUAL_holitrips.pdf):
  logo blanco arriba, destino en Montserrat sobre una franja ondulada, servicios con íconos de línea (hasta 6), frase en
  Photographer Script | "DESDE" + precio, y fecha opcional. Tipografías del manual: D-DIN y Photographer Script (.woff2).
  La franja se elige con botones: Verde (por defecto, la del flyer) o Naranja (la del manual). Tiene Secuencia de historias.
  La de GF Travel (`fde3d5ab427a36814efab95c61efc39f`) tiene dos diseños (campo `diseno`): Nuevo (dic 2026, flyer "Sueños del
  Oeste": recorrido, etiqueta amarilla y promo opcionales) y Clásico (el del PSD original).
  La de Ecos Viajes con sentido (`a935db0914886562c1786e57af126758`, usuario "Ecos Viajes con sentido", dic 2026) sigue su manual de marca: foto grande y solo
  destino, fecha, precio opcional y logo. Tiene 4 estilos (campo `estilo`: Editorial, Cursiva, Lámina, Eco) hasta que la dueña elija uno; ahí dejarlo en
  `valor` y achicar `opciones`. "Qué incluye" no se dibuja: pasa a las historias. Tiene Secuencia de historias con diseño propio (paneles hueso y oliva).
  `h.fondo(x, y, ancho, alto)` dibuja la foto dentro de un recuadro; sin medidas cubre todo el flyer. Casilla `showPrecio`: apagada, el precio no pasa a las historias.
  Campos con `previo`: valor que toma el campo al abrir un flyer del historial guardado antes de que el campo existiera.
  Campos tipo `botones` (flyers.html): opciones como botones en vez de lista desplegable; el valor queda en un select oculto.
  Las fuentes aceptan `style: 'italic'` en `fuentes`.

## Portal de agencias — Generador de PDFs

- Página: `/portal/pdfs.html`. El equipo de la agencia carga una salida (o pega lo que mandó el operador y la IA completa los campos),
  la revisa con vista previa y descarga el PDF o un .html con su estética. A diferencia del Cotizador (un link por pasajero, con
  seguimiento), acá se arma el folleto de una salida para mandar a muchos.
- Solo lo ven las agencias con plantilla en `portal/pdfs/<id>/plantilla.js` (con sus logos y tipografías .ttf). Cargadas: GF Travel
  (`fde3d5ab427a36814efab95c61efc39f`) y Ecos Viajes con sentido (`a935db0914886562c1786e57af126758`; el motor elige la letra del PDF por peso: 700 = Cormorant cursiva). Para sumar una agencia: copiar esa carpeta y adaptar `css`, `base` y `armar`.
- Una plantilla puede pedir foto en más hojas que la portada y el itinerario: `armar` devuelve `fotos: [{ k, nombre, buscar }]` y el editor
  muestra la sección "Fotos de las hojas", con un botón que busca en Unsplash las que faltan. Lo usa Ecos (`fotosPaquete`, `fotosPrecio`).
- `portal/js/pdf/motor.js` reparte el contenido en hojas A4 y convierte las hojas en un PDF con texto real, en el navegador (pdf-lib +
  fontkit, en la misma carpeta). Los datos vacíos no aparecen; el itinerario se reparte solo y cada hoja lleva su título y su foto.
- Los PDFs guardados los comparte todo el equipo: `/api/pdfs` (`netlify/functions/pdfs.mjs`, lógica en `netlify/lib/pdfs-core.mjs`), en
  Netlify Blobs (store `pdfs`, claves `pdf/<agencia>/<id>`). Si dos personas editan el mismo, avisa antes de pisar. El borrador sin
  guardar queda en el navegador. Las fotos subidas usan `/api/cot` (acción `foto`).
- `netlify/lib/pdfs-iniciales.mjs`: PDFs que dejamos precargados en la lista de una agencia (GF: Sueños del Oeste; Ecos: Sicilia, Costa Amalfitana y Puglia, con el precio a confirmar). Se cargan una sola
  vez; después son de la agencia, que los edita o borra. Para precargar otro, sumarlo con un `id` nuevo de 12 letras o números.
- **IA** (1 crédito): `/api/pdfs` acción `ia` guarda el pedido y dispara la función de fondo `pdf-ia-background.mjs` (un itinerario largo
  supera el tiempo máximo de una función común); la página pregunta con `ia-estado`. Hace dos consultas a la vez, datos e itinerario
  (`netlify/lib/instrucciones-pdf.mjs`). Lo que falta o no cierra vuelve en "dudas". Se registra en `pdfs/<mes>/` y se ve en el panel interno.

## Portal de agencias — Cotizador

- Página del agente: `/portal/cotizador.html`. El agente pega lo que mandó el mayorista (texto, capturas o PDF), la IA arma la
  cotización (acción `cotizacion` de `/api/ia`, usa 1 crédito; instrucciones en `netlify/lib/instrucciones-cotizacion.mjs`),
  la revisa en el formulario con vista previa y la guarda: queda un link `kickstartmarketing.com.ar/c/<id>` para mandar por WhatsApp.
- Adjuntos: hasta 5 por cotización (capturas pegadas con Ctrl+V / Cmd+V, arrastradas o elegidas; o PDF de hasta 4 MB), por ejemplo
  una captura de los vuelos y otra de los servicios terrestres. Las imágenes se achican a 2000 px; se mandan en `archivos` y la IA
  las combina en una sola cotización (sigue aceptando `archivo` suelto). Total de todos los adjuntos: hasta 5,5 MB en base64.
- Precio según el hotel: cada opción de precio (tarifa) puede apuntar a un hotel (`hotel` = posición en `hoteles`; hasta 10 hoteles y
  12 tarifas). El pasajero ve "Desde USD X" y "Elegir este hotel" en cada hotel, y las opciones con la foto del hotel; el hotel elegido
  queda marcado. La IA arma una tarifa por hotel cuando el mayorista cotiza el mismo paquete con distintos hoteles.
- Ver sin internet: al pie de la propuesta, "Guardar PDF" (imprimir) y "Descargar archivo" (un .html sin scripts, con fotos y logos
  adentro y las pestañas una debajo de otra). Cuenta como evento `descarga` en el seguimiento.
- `"ctaSoloFinal": true` en el tema.json saca los botones "Quiero avanzar" (bloque de precio y barra fija): queda solo el WhatsApp del asesor.
- Página del pasajero: `cotizacion/index.html`, servida en `/c/<id>` por `netlify/functions/cot-pagina.mjs` (que además completa
  el título y la foto para la vista previa del link en WhatsApp). Toma los datos de `/api/cot` (acción `ver`).
- Funciones: `netlify/functions/cotizaciones.mjs` (`/api/cot`), lógica en `netlify/lib/cotizador-core.mjs`. Acciones de la agencia:
  `lista`, `leer`, `guardar`, `borrar`, `foto` (sube una foto, se sirve en `/api/cot?img=…`). Públicas: `ver` y `evento`.
- Pipeline: la página del agente muestra las cotizaciones en columnas por etapa (Enviada, Abierta, Leída, Tocó WhatsApp,
  Reservó, No avanzó), con filtro por asesor/a (se agrupan por el nombre cargado en cada cotización, sin importar mayúsculas
  ni tildes), números del período y una tabla por asesor/a con su conversión. Las 4 primeras etapas son automáticas; "Reservó"
  y "No avanzó" las marca el agente (acción `etapa` de `/api/cot`) y se pueden deshacer.
- Seguimiento: la página del pasajero avisa cuando la abre (`abrio`, a los 1,5 s con la pestaña visible), cuando la lee
  (`leyo`: bajó más del 60 % o la tuvo abierta 25 s), qué pestaña mira, qué tarifa toca y si toca WhatsApp. Los robots que
  arman la vista previa del link no ejecutan JavaScript, así que no cuentan como aperturas. El agente lo ve en su lista.
- Datos en Netlify Blobs, store `cotizaciones`: `cot/<id>` (la cotización), `idx/<agencia>/<id>`, `seg/<id>` (seguimiento) e `img/…` (fotos).
- Fotos: búsqueda en Unsplash (usa `/api/fotos`, ver Generador de flyers) y fotos propias subidas por el agente (se achican a 1600 px).
  Al armar con IA se sugiere sola una foto por destino.
- Links sin la marca Kickstart: `propuesta-de-viaje.netlify.app/<alias>/<id>`. Es un segundo proyecto de Netlify, gratis,
  conectado a este repositorio con "Base directory" = `propuestas` (ver `propuestas/netlify.toml`): no tiene contenido propio,
  muestra las cotizaciones de este sitio. Cada agencia tiene su `alias` en su tema.json (ej. `gftravel`) y se activa con
  `"neutro": true`. Si una agencia apunta un subdominio propio a este sitio, va en `"dominio"` y se usa ese.
- Estética por agencia: `portal/cotizador/<id de la agencia>/tema.json` (colores, fuente de Google Fonts, logos, legales,
  Instagram y condiciones generales) más sus logos. Solo las agencias con esa carpeta ven el Cotizador en el menú.
  Cargadas: GF Travel (`fde3d5ab427a36814efab95c61efc39f`) y Kickstart Marketing (`fda9820f3cf610bf0dd90dcd2f125809`,
  usuario del portal "ktsmarketing") Destínate (`97dae0f80ec112e9b95c7b3734c79890`, rosa + azul, alias `destinate`) y Planisferio Villa María (`e1704fcbafed40ad402a76382fb80659`, azul + celeste, alias `planisferio-vm`) Planisferio San Vicente (`a8197c0c97f26ca5ecfb592ec164b52c`, azules, alias `planisferio-sv`) Hollitrips (`39daa13c6297327d4cd7fa1255480589`, naranja + verde, alias `hollitrips`) y Babel Viajes Villa Mercedes (`9ea9149520c2a3cfcaf7bf2a1f3708d6`, azul + rojo, Montserrat porque LEMON MILK no está en Google Fonts, alias `babel-vm`) y Babel Viajes Casa Central (`82c1c088c16f8bc7940d24a0863296b2`, usuario "Babel Viajes", misma estética y logos que Villa Mercedes, alias `babel`).
  Ecos Viajes con sentido (`a935db0914886562c1786e57af126758`, oliva + arena, alias `ecos`) usa además `fuenteTitulos`: otra letra de Google Fonts para el título y los subtítulos (`familia`, `peso`, `cursiva`, `escala`), y `asesor` (`nombre`, `whatsapp`): con qué arranca una cotización nueva hasta que el agente escriba otro.
  Opciones del tema para marcas con un color principal claro (todas opcionales; sin ellas la página queda como la de GF):
  en `colores`, `sobrePrincipal`, `sobreAcento` y `sobreSecundario` (color del texto encima de cada color), `chip`/`sobreChip`
  (píldora de fechas), `pestana`/`sobrePestana` (pestaña elegida), `botonBarra`/`sobreBotonBarra` (botón de WhatsApp de la barra
  de abajo y del bloque del asesor), `destacado` (el "&" del título), `texto` (links y etiquetas) y `suave` (fondo de etiquetas).
  `coloresNegro` pisa cualquiera de esas claves cuando la cotización va con fondo negro (`texto` y `suave` solo se toman del modo
  en uso). Además `pesoTexto` (300 a 500, peso de la letra del texto) y `altoLogo` (px, máx. 48).

## Portal de agencias — Secuencia de historias

- Página: `/portal/historias.html`. Con el flyer de un paquete vigente arma 3 historias 1080×1920 para publicar seguidas:
  **hook** (frase que frena el scroll sobre una foto) → **info del paquete** (destino, fecha y qué incluye, *sin precio*)
  o **llamado a la acción** → **flyer** (con el precio). El orden se puede cambiar a hook → flyer → medio.
- La estética de cada agencia está en `portal/flyers/<id>/historias.js`, en la misma carpeta que la plantilla del flyer
  (usa sus logos y tipografías). Solo las agencias que tienen ese archivo ven la herramienta en el menú y en el panel.
  Plantillas cargadas: GF Travel, Netanya, Aterrizar Villa María, Aterrizar Oliva, Destínate, Planisferio Villa María, Planisferio San Vicente, Hollitrips y Babel Viajes Villa Mercedes (copiada de Destínate). Las de Netanya, Destínate, los dos Planisferio, Hollitrips y las dos de Aterrizar
  comparten la misma estructura (`dibujar`) y cambian solo en `tema()` (colores, tipografía, logos, etiquetas y pie):
  para sumar una agencia, copiar una de esas tres a su carpeta y adaptar `tema()` y `valores`.
- **Desde el Generador de flyers**: el botón "Armar secuencia de historias con este flyer" pasa el flyer, los datos y la
  foto a esta página (se guardan un momento en el navegador, en IndexedDB). También se puede subir un flyer ya hecho y
  leerlo con IA (acción `flyer`, 1 crédito).
- **Hooks con IA**: acción `hooks` de `/api/ia`, 1 crédito por cada tanda de 5 hooks (+ 3 frases de llamado a la acción).
  Usan el MISMO criterio que el Generador de Guiones: las fórmulas de hook y los hooks prohibidos están una sola vez en
  `netlify/lib/instrucciones.mjs` (`FORMULAS_HOOK` y `HOOKS_PROHIBIDOS`) y los usan las dos herramientas. Lo propio de las
  historias está en `netlify/lib/instrucciones-historias.mjs`. Se registran en Netlify Blobs (`historias/<mes>/`) y se ven en el panel interno.
- **Guardar en Drive**: el botón "Guardar en Drive" sube las 3 a `Paquetes vigentes / Secuencia de historias / <Destino - Fecha>`
  (las carpetas se crean solas) como `Historia 1 de 3`, `2 de 3` y `3 de 3`. Si se vuelve a guardar el mismo paquete, se
  reemplazan (las anteriores van a la papelera de Drive). Usa la misma carpeta y conexión que el Generador de flyers
  (`netlify/lib/carpetas-paquetes.mjs` y `tools/drive-flyers.gs`), con la acción `guardar-historia` de `/api/flyer-drive`.
  Necesita el script de Google en su **versión 2**: si está el viejo, la web no guarda nada y avisa. Para actualizarlo:
  script.google.com → abrir el proyecto → reemplazar todo el código por `tools/drive-flyers.gs` → Guardar →
  Implementar → Administrar implementaciones → lápiz → Versión: "Nueva versión" → Implementar (la URL no cambia).
- Descargas: las 3 salen numeradas en orden de publicación (`..._01-hook.png`, `..._02-info.png`, `..._03-flyer.png`).
  El sticker de link se agrega al publicar (la API de Instagram no permite ponerlo); la vista previa marca dónde va.

## Portal de agencias — Carrusel (uso interno, dic 2026)

- Página: `/portal/carrusel.html`. Arma una publicación orgánica 4:5 de hasta 8 slides sobre un destino y su paquete, **sin precio**:
  hook → lugares → momento (foto o video) → collage → un día → dato útil → el viaje → cierre ("Comentá PALABRA").
  Los slides se pueden sacar y cambiar de orden.
- **Quién la ve**: solo navegadores con la clave de Kickstart guardada (`Portal.claveKickstart()`, la de `admin-ia.html`) y solo en las
  agencias que tienen `portal/flyers/<id>/carrusel.js`: Planisferio Villa María, GF Travel, Aterrizar Oliva y Aterrizar Villa María.
  Para abrirla a las agencias: sacar ese control de `tieneCarrusel()` (`portal/js/portal.js`) y de `portal/js/carrusel.js`.
- `portal/js/carrusel-motor.js` dibuja los slides (los mismos para todas las agencias, se acomodan según cuántas fotos haya) y
  `portal/js/carrusel.js` maneja la pantalla. Tres fotos cruzan de un slide al siguiente (`PUENTES`: hook → lugares, collage → un día,
  viaje → cierre), solo si los dos slides van seguidos.
- **Sumar una agencia**: copiar uno de los `carrusel.js` a su carpeta y cambiar `window.TemaCarrusel`: `fuentes`, `imagenes.logo` (blanco),
  `titulo`/`texto`/`script` (tipografías), pesos y tamaños, `panel` (degradé), `claro`, `osc`/`velo` (RGB del oscurecido), `marco` de las fotos,
  `radio*`, `lista` (`tarjetas`, `numeradas` o `pildoras`), colores en `c` y `adorno(u, capa)`: lo propio de la marca
  (capas `foto`, `claro` y `panel` van detrás del texto; `arriba` va encima de todo: dejarlo por debajo de y = 1276).
- **Textos con IA**: acción `carrusel` de `/api/ia` (1 crédito de la agencia), instrucciones en `netlify/lib/instrucciones-carrusel.mjs`, registro en
  Netlify Blobs (`carruseles/<mes>/`). Devuelve también los datos a verificar: no se puede descargar hasta marcar que se revisaron.
- Descarga: ZIP numerado con PNG de 1440×1800; los slides con video salen en 1080×1350 (`video-fondo.js`, en tiempo real).
- El borrador (textos, fotos y videos) queda en el navegador (IndexedDB `kickstart-carrusel`), uno por agencia.
- Desde el Generador de flyers: botón "Armar carrusel con este flyer (interno)". Todavía no guarda en Drive.

## Video de fondo (flyers e historias, dic 2026)

`portal/js/video-fondo.js` lo usan `flyers.html` e `historias.html`. Las plantillas no cambian: `h.fondo()` dibuja un
`<video>` igual que una foto (se le copia el tamaño real a `.width/.height`). Con video, la vista previa se anima y
"Descargar" graba en tiempo real con MediaRecorder (MP4 si el navegador lo permite, si no WebM), hasta 60 s, con o sin
el sonido del video. Drive queda deshabilitado con video (pesa demasiado para las funciones de Netlify). Al pasar un
flyer con video a la Secuencia de historias, el video viaja como fondo del hook.

## Blog

- Público: `/blog` (lista) y `/blog/<slug>` (cada nota). Las páginas se arman en el servidor (`netlify/functions/blog-pagina.mjs`)
  para que Google y las IA lean el texto completo. Mapa del sitio del blog: `/sitemap-blog.xml` (declarado en `robots.txt`).
- Panel: `/portal/admin-blog.html`, con la misma clave del panel de IA (`ADMIN_KEY`). Ahí se escriben notas nuevas, se editan,
  se publican, se despublican y se borran. El contenido se escribe en markdown simple (`## subtítulo`, `- lista`, `**negrita**`, `[texto](link)`).
- Las notas se guardan en Netlify Blobs (store `blog`, claves `nota/<id>`). La lógica está en `netlify/lib/blog-core.mjs`.
- **Borrador semanal de noticias**: los lunes 8:17 (Córdoba) `blog-noticias-semanal.mjs` dispara `blog-noticias-background.mjs`,
  que junta titulares de la semana de Google News (Meta Ads, marketing digital, agencias de viajes y turismo, IA aplicada al marketing;
  sin política), le pide a Claude una nota original con la mirada de Kickstart y la deja como **borrador**. Nunca se publica sola.
  También se puede pedir en el momento con "Armar borrador de noticias ahora" en el panel (tarda uno o dos minutos).
  Para cambiar los temas, editá `BUSQUEDAS` en `blog-core.mjs`; para cambiar el estilo, `INSTRUCCIONES_NOTICIAS`.
  Usa `ANTHROPIC_API_KEY` y `ANTHROPIC_MODEL` como el Generador de Guiones.
