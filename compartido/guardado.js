// Guardado en el celular. Nunca lanza errores: si el navegador lo bloquea
// o no hay lugar, `guardar` devuelve false y el juego sigue en memoria.

// El dominio de GitHub Pages lo comparten todos los sitios de la cuenta.
const PREFIJO = 'previa:';

export function crearGuardado(almacen) {
  return {
    leer(clave, porDefecto) {
      try {
        const texto = almacen.getItem(PREFIJO + clave);
        return texto === null ? porDefecto : JSON.parse(texto);
      } catch {
        return porDefecto;
      }
    },
    guardar(clave, valor) {
      try {
        almacen.setItem(PREFIJO + clave, JSON.stringify(valor));
        return true;
      } catch {
        return false;
      }
    },
    borrar(clave) {
      try {
        almacen.removeItem(PREFIJO + clave);
      } catch { /* sin acceso: no hay nada que borrar */ }
    },
  };
}

/** `localStorage`, o null si el navegador no deja ni nombrarlo. */
export function almacenDelNavegador() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
