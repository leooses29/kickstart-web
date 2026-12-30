// Carpeta "Paquetes vigentes" de Google Drive de cada agencia, donde el Generador de flyers guarda los flyers.
// Clave: id de la agencia en el portal (hash del usuario, el mismo nombre que portal/data/<id>.json).
// Valor: id de la carpeta (lo que va después de /folders/ en el link de Drive).
// Este archivo solo lo usa la función del servidor: no se publica en la web.
export const CARPETAS_PAQUETES = {
  // GF Travel → MATERIAL MARKETING / Paquetes vigentes
  fde3d5ab427a36814efab95c61efc39f: '1R8FmlAxxdlZzYoalaFp2TWGo2Xk5y1U-',
  // Aterrizar Villa María → Aterrizar / 11. At Villa Maria / Paquetes Vigentes
  '4477ac64fa38984db569f9cf1cde96bc': '1dV_cKTQ0xqVJEoaotZAyJntK8KhJ67ER',
  // Aterrizar Oliva → Aterrizar / 13. At Oliva / Paquetes vigentes
  '2f108da6f1888acd08b3528dd7046a5b': '1S3pmHB6kTOoR7ElhV_MpIAsJPlskvoXN',
  // Netanya Viajes → Netanya viajes / Paquetes Vigentes
  b03441d78ee8cf115e38f15015eaa4d5: '1t-6Q6qmoPBXji_l5sXxbVBBIclogu5uh',
  // Babel Viajes V. Mercedes → Babel Viajes / Babel Villa Mercedes / 03. Paquetes Vigentes
  '9ea9149520c2a3cfcaf7bf2a1f3708d6': '1Onw3IgLDhtyzBIWEU7_1jAfJN19oXOEq',
  // Planisferio Villa María → Paquetes vigentes
  e1704fcbafed40ad402a76382fb80659: '18xeZoaqHyChDOROw8YgeLsVf7BU6Mg0D',
  // Planisferio San Vicente → San Vicente / Paquetes vigentes
  a8197c0c97f26ca5ecfb592ec164b52c: '1_eFacXUauzS6Vy2xXxcL7nSqxi5wqa9c',
  // Ecos Viajes con sentido → Ecos Viajes con sentido KICKSTART / Paquetes Vigentes
  a935db0914886562c1786e57af126758: '1ADAQZmnTL4sJQnoxOXa9v0ufQmOSSfwN',
};

// Banco de fondos de Kickstart (Drive → "Banco de fondos Kickstart"): una subcarpeta por destino y una "General".
export const BANCO_FONDOS = '1IndDNvxBxYX95uVN8-ACuHzWiI66JSk6';
// Fotos propias de cada agencia (opcional): aparecen primero en "Fondos sugeridos". Clave: id de la agencia.
export const FONDOS_AGENCIA = {
};
