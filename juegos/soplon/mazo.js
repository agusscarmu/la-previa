// Elige las cartas de una partida. Lógica pura.
import { mezclar } from '../../compartido/azar.js';
import { normalizar } from './propias.js';

export const MINIMO_CARTAS = 10;

/** Sin cartas propias no hay nada que mezclar, aunque haya quedado elegido otro modo. */
export const modoEfectivo = ({ propias, modoPropias }) => (propias.length ? modoPropias : 'no');

/** Hasta `n` cartas al azar, primero las que no salieron en otras partidas. */
function elegir(lista, n, yaSalio, semilla) {
  const frescas = mezclar(lista.filter((c) => !yaSalio.has(c.id)), semilla);
  const repetibles = mezclar(lista.filter((c) => yaSalio.has(c.id)), semilla + 1);
  const elegidas = [...frescas, ...repetibles].slice(0, n);
  return { elegidas, huboQueRepetir: elegidas.length > frescas.length };
}

export function armarMazo(opciones) {
  const { sitio, propias, usadas, categorias, cantidad, semilla } = opciones;
  const modo = modoEfectivo(opciones);
  const yaSalio = new Set(usadas);

  const tope = { no: 0, mezcladas: Math.floor(cantidad / 2), solo: cantidad }[modo];
  const nuestras = elegir(propias, tope, yaSalio, semilla);

  const nombres = new Set(nuestras.elegidas.map((c) => normalizar(c.nombre)));
  const deCategorias = modo === 'solo' ? [] : sitio.filter((c) => categorias.includes(c.categoria));
  const delSitio = elegir(
    deCategorias.filter((c) => !nombres.has(normalizar(c.nombre))),
    cantidad - nuestras.elegidas.length,
    yaSalio,
    semilla + 2,
  );

  // Cuando hubo que repetir, ese grupo de cartas empieza de nuevo.
  const olvidar = new Set([
    ...(nuestras.huboQueRepetir ? propias : []),
    ...(delSitio.huboQueRepetir ? deCategorias : []),
  ].map((c) => c.id));
  const existen = new Set([...sitio, ...propias].map((c) => c.id));
  const cartas = [...nuestras.elegidas, ...delSitio.elegidas];
  const nuevas = cartas.map((c) => c.id);
  return {
    cartas,
    usadas: [...new Set([...usadas.filter((id) => existen.has(id) && !olvidar.has(id)), ...nuevas])],
  };
}

export function revisarOpciones(opciones) {
  const disponibles = armarMazo({ ...opciones, usadas: [], semilla: 0 }).cartas.length;
  let motivo = null;
  if (modoEfectivo(opciones) === 'solo') {
    if (disponibles < MINIMO_CARTAS) motivo = 'pocasPropias';
  } else if (opciones.categorias.length === 0) motivo = 'sinCategorias';
  return { puede: motivo === null, disponibles, motivo };
}
