/* Memoria del Generador de flyers: el flyer en curso (borrador) y los últimos flyers de cada agencia.
   Se guarda en este navegador (IndexedDB), separado por agencia: no sube nada a internet ni usa créditos.
   - items:     un registro por flyer (campos, ajustes, encuadres, miniatura). Clave: <agencia>/<id>
   - borradores: lo que se está editando ahora. Clave: <agencia>
   - fondos:    la foto o el video original. Clave: <agencia>/<id>. Varios flyers pueden compartir el mismo fondo. */
window.HistorialFlyers = (function () {
  const MAX = 10;
  let conexion = null;
  function db() {
    if (!conexion) {
      conexion = new Promise((ok, mal) => {
        const r = indexedDB.open('kickstart-flyers', 1);
        r.onupgradeneeded = () => ['items', 'borradores', 'fondos'].forEach(n => r.result.createObjectStore(n));
        r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); conexion = null; }; ok(r.result); };
        r.onerror = () => mal(r.error);
      });
      conexion.catch(() => { conexion = null; });
    }
    return conexion;
  }
  const deAgencia = slug => IDBKeyRange.bound(slug + '/', slug + '/\uffff');
  const pedido = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
  const fin = tx => new Promise((ok, mal) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => mal(tx.error); });

  // El fondo se escribe una sola vez (puede pesar varios MB)
  function ponerFondo(tx, clave, blob) {
    if (!clave || !blob) return;
    const os = tx.objectStore('fondos'), g = os.getKey(clave);
    g.onsuccess = () => { if (g.result === undefined) os.put(blob, clave); };
  }
  async function guardarBorrador(slug, datos, blob) {
    const tx = (await db()).transaction(['borradores', 'fondos'], 'readwrite');
    tx.objectStore('borradores').put(datos, slug); ponerFondo(tx, datos.fondoClave, blob);
    return fin(tx);
  }
  async function leerBorrador(slug) { return pedido((await db()).transaction('borradores').objectStore('borradores').get(slug)); }
  async function leerFondo(clave) { return pedido((await db()).transaction('fondos').objectStore('fondos').get(clave)); }
  async function lista(slug) {
    const l = await pedido((await db()).transaction('items').objectStore('items').getAll(deAgencia(slug)));
    return l.sort((a, b) => b.ts - a.ts);
  }
  // Guarda (o actualiza) un flyer, deja los últimos MAX y borra los fondos que ya no usa nadie
  async function guardar(slug, item, blob) {
    const tx = (await db()).transaction(['items', 'borradores', 'fondos'], 'readwrite');
    const items = tx.objectStore('items'), fondos = tx.objectStore('fondos');
    items.put(item, slug + '/' + item.id); ponerFondo(tx, item.fondoClave, blob);
    const todos = items.getAll(deAgencia(slug));
    todos.onsuccess = () => {
      const l = todos.result.sort((a, b) => b.ts - a.ts), usados = new Set(l.slice(0, MAX).map(x => x.fondoClave));
      l.slice(MAX).forEach(x => items.delete(slug + '/' + x.id));
      const b = tx.objectStore('borradores').get(slug);
      b.onsuccess = () => {
        if (b.result) usados.add(b.result.fondoClave);
        const k = fondos.getAllKeys(deAgencia(slug));
        k.onsuccess = () => k.result.forEach(c => { if (!usados.has(c)) fondos.delete(c); });
      };
    };
    return fin(tx);
  }
  return { MAX, guardarBorrador, leerBorrador, leerFondo, lista, guardar };
})();
