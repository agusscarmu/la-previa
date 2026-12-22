// Azar reproducible: la misma semilla da siempre el mismo resultado.

/** Generador mulberry32. Devuelve una función que da números en [0, 1). */
export function generador(semilla) {
  let a = Math.floor(semilla) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Copia mezclada de la lista (Fisher-Yates). */
export function mezclar(lista, semilla) {
  const azar = generador(semilla);
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const semillaNueva = () => Math.floor(Math.random() * 2 ** 32);
