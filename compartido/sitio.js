// Datos del sitio y registro del service worker.
// Si cambia el nombre, `npm test` avisa en qué archivos estáticos falta actualizarlo.
export const NOMBRE_SITIO = 'La Previa';

/**
 * Activa el uso sin conexión. `raiz` es la ruta relativa a la portada.
 * Una versión nueva se aplica recargando la página, solo si `puedeRecargar` lo
 * permite: nunca en medio de una partida.
 */
export async function registrarSW(raiz, puedeRecargar = () => true) {
  if (!('serviceWorker' in navigator)) return;
  // En la computadora estorba mientras se programa: se prueba agregando ?sw a la dirección.
  if (['localhost', '127.0.0.1'].includes(location.hostname) && !new URLSearchParams(location.search).has('sw')) return;
  try {
    const habiaVersion = Boolean(navigator.serviceWorker.controller);
    const registro = await navigator.serviceWorker.register(`${raiz}sw.js`);
    if (!habiaVersion) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (puedeRecargar()) location.reload();
    }, { once: true });
    const activar = () => { if (puedeRecargar()) registro.waiting?.postMessage('activar'); };
    activar();
    registro.addEventListener('updatefound', () => {
      const nuevo = registro.installing;
      nuevo?.addEventListener('statechange', () => { if (nuevo.state === 'installed') activar(); });
    });
  } catch { /* sin service worker el sitio funciona igual, pero con conexión */ }
}

export const esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const estaInstalada = () => navigator.standalone === true
  || matchMedia('(display-mode: standalone)').matches;
