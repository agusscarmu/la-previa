// Sonido, vibración y pantalla encendida. Todo es opcional: si el navegador
// no lo soporta, no pasa nada y el juego sigue.

let audio = null;

/** Hay que llamarla desde un toque: los navegadores no dejan sonar sin uno. */
export function prepararSonido() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== 'running') audio.resume().catch(() => {});
  } catch { /* sin audio */ }
}

// [frecuencia en Hz, inicio en s, duración en s]
const SONIDOS = {
  cuenta: { onda: 'sine', volumen: 0.25, notas: [[660, 0, 0.09]] },
  bien: { onda: 'triangle', volumen: 0.35, notas: [[660, 0, 0.08], [990, 0.08, 0.14]] },
  paso: { onda: 'sine', volumen: 0.25, notas: [[330, 0, 0.1]] },
  falta: { onda: 'square', volumen: 0.12, notas: [[160, 0, 0.28]] },
  fin: { onda: 'square', volumen: 0.2, notas: [[523, 0, 0.18], [392, 0.2, 0.18], [262, 0.4, 0.5]] },
};

export function sonar(nombre) {
  if (audio?.state !== 'running') return;
  const { onda, volumen, notas } = SONIDOS[nombre];
  for (const [frecuencia, inicio, duracion] of notas) {
    const t = audio.currentTime + inicio;
    const oscilador = audio.createOscillator();
    const ganancia = audio.createGain();
    oscilador.type = onda;
    oscilador.frequency.value = frecuencia;
    ganancia.gain.setValueAtTime(volumen, t);
    ganancia.gain.exponentialRampToValueAtTime(0.001, t + duracion);
    oscilador.connect(ganancia).connect(audio.destination);
    oscilador.start(t);
    oscilador.stop(t + duracion);
  }
}

export function vibrar(patron) {
  try {
    navigator.vibrate?.(patron);
  } catch { /* sin vibración */ }
}

let quiereEncendida = false;
let candado = null;

async function pedirCandado() {
  if (candado || document.hidden || !navigator.wakeLock) return;
  try {
    const nuevo = await navigator.wakeLock.request('screen');
    if (!quiereEncendida || candado) { nuevo.release(); return; }
    candado = nuevo;
    nuevo.addEventListener('release', () => { if (candado === nuevo) candado = null; });
  } catch { /* batería baja o sin permiso */ }
}

export function mantenerEncendida(si) {
  quiereEncendida = si;
  if (si) pedirCandado();
  else { candado?.release(); candado = null; }
}

// El sistema suelta el candado cada vez que la página se oculta.
globalThis.document?.addEventListener('visibilitychange', () => { if (quiereEncendida) pedirCandado(); });
