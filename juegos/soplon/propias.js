// Cartas propias del grupo: validación y formato para compartirlas por texto.
import { INFO } from './info.js';

export const MAX_NOMBRE = 60;
export const MAX_PROHIBIDA = 30;
export const MAX_PROHIBIDAS = 3;
export const CATEGORIA_PROPIAS = 'nuestras';

const ENCABEZADO = `Cartas de ${INFO.nombre}`;

const limpiar = (texto) => String(texto ?? '').replace(/\s+/g, ' ').trim();

/** Para comparar nombres sin que importen tildes, mayúsculas ni espacios. */
export const normalizar = (texto) => limpiar(texto).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Valida y arma una carta. `id` puede ser el de una existente, si se la está editando. */
export function crearPropia({ nombre, prohibidas = [] }, existentes, id) {
  const limpio = limpiar(nombre);
  // La coma y los dos puntos separan campos en el texto para compartir.
  const palabras = prohibidas.map((p) => limpiar(String(p ?? '').replace(/[,:]/g, ' '))).filter(Boolean);
  if (!limpio) return { error: 'vacia' };
  if (limpio.length > MAX_NOMBRE) return { error: 'larga' };
  if (palabras.length > MAX_PROHIBIDAS) return { error: 'muchasProhibidas' };
  if (palabras.some((p) => p.length > MAX_PROHIBIDA)) return { error: 'prohibidaLarga' };
  const clave = normalizar(limpio);
  if (existentes.some((c) => c.id !== id && normalizar(c.nombre) === clave)) return { error: 'repetida' };
  return { carta: { id, nombre: limpio, categoria: CATEGORIA_PROPIAS, prohibidas: palabras } };
}

/** Una carta por línea: "Tío Carlos: asado, River, bigote". */
export function exportar(cartas) {
  const lineas = cartas.map(({ nombre, prohibidas }) => {
    if (prohibidas.length) return `${nombre}: ${prohibidas.join(', ')}`;
    return nombre.includes(':') ? `${nombre}:` : nombre;
  });
  return [ENCABEZADO, ...lineas].join('\n');
}

export function importar(texto, existentes, nuevoId) {
  const nuevas = [];
  let repetidas = 0;
  let invalidas = 0;
  for (const cruda of String(texto ?? '').split(/\r?\n/)) {
    const linea = limpiar(cruda).replace(/^[-•*]\s+/, '');
    if (!linea || normalizar(linea).replace(/:$/, '') === normalizar(ENCABEZADO)) continue;
    const corte = linea.lastIndexOf(':');
    const datos = corte === -1
      ? { nombre: linea }
      : { nombre: linea.slice(0, corte), prohibidas: linea.slice(corte + 1).split(',') };
    const { carta, error } = crearPropia(datos, [...existentes, ...nuevas], nuevoId());
    if (carta) nuevas.push(carta);
    else if (error === 'repetida') repetidas++;
    else invalidas++;
  }
  return { nuevas, repetidas, invalidas };
}
