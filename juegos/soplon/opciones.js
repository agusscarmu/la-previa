// Opciones de la partida y cartas propias, tal como se guardan en el celular.
import { CATEGORIAS } from './cartas.js';
import { crearPropia } from './propias.js';

export const COLORES = [
  { id: 'rojo', nombre: 'Rojo' },
  { id: 'azul', nombre: 'Azul' },
  { id: 'verde', nombre: 'Verde' },
  { id: 'amarillo', nombre: 'Amarillo' },
];
export const CANTIDADES = [20, 30, 40];
export const SEGUNDOS = [30, 45, 60];
export const MAX_EQUIPO = 16;
export const CLAVE_PROPIAS = 'soplon:propias';
const MODOS = ['no', 'mezcladas', 'solo'];

export const nombreDeColor = (id) => COLORES.find((c) => c.id === id).nombre;

const PREDETERMINADAS = {
  equipos: [{ color: 'rojo', nombre: '' }, { color: 'azul', nombre: '' }],
  cantidad: 30,
  segundos: 45,
  categorias: CATEGORIAS.map((c) => c.id),
  modoPropias: 'mezcladas',
};

const uno = (valor, validos, porDefecto) => (validos.includes(valor) ? valor : porDefecto);

/** Lo guardado puede ser de otra versión: lo que no se entiende vuelve al valor por defecto. */
export function leerOpciones(guardadas) {
  const g = guardadas && typeof guardadas === 'object' ? guardadas : {};
  const d = PREDETERMINADAS;
  const equipos = (Array.isArray(g.equipos) ? g.equipos : [])
    .filter((e, i, todos) => COLORES.some((c) => c.id === e?.color) && todos.findIndex((x) => x?.color === e.color) === i)
    .map((e) => ({ color: e.color, nombre: String(e.nombre ?? '').slice(0, MAX_EQUIPO) }));
  const categorias = Array.isArray(g.categorias) ? d.categorias.filter((c) => g.categorias.includes(c)) : d.categorias;
  return {
    equipos: equipos.length >= 2 ? equipos : d.equipos,
    cantidad: uno(g.cantidad, CANTIDADES, d.cantidad),
    segundos: uno(g.segundos, SEGUNDOS, d.segundos),
    categorias,
    modoPropias: uno(g.modoPropias, MODOS, d.modoPropias),
  };
}

export function leerPropias(guardadas) {
  const buenas = [];
  for (const c of Array.isArray(guardadas) ? guardadas : []) {
    if (typeof c?.id !== 'string' || buenas.some((b) => b.id === c.id)) continue;
    // Las primeras versiones guardaban hasta tres prohibidas por carta.
    const { carta } = crearPropia({ nombre: c.nombre, prohibida: c.prohibida ?? c.prohibidas?.[0] }, buenas, c.id);
    if (carta) buenas.push(carta);
  }
  return buenas;
}

/**
 * Aplica un cambio sobre lo último guardado, no sobre lo que recuerda esta pestaña:
 * puede haber otra abierta. Si no se puede leer, usa la lista en memoria.
 */
export function cambiarPropias(guardado, enMemoria, cambio) {
  const guardadas = guardado.leer(CLAVE_PROPIAS, null);
  const propias = cambio(guardadas === null ? enMemoria : leerPropias(guardadas));
  return { propias, falla: !guardado.guardar(CLAVE_PROPIAS, propias) };
}
