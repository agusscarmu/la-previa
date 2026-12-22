// Reglas de Soplón. Lógica pura: no toca pantalla, guardado, reloj ni azar.
// La hora (`ahora`) y la `semilla` para mezclar llegan en cada acción.
import { generador, mezclar } from '../../compartido/azar.js';

export const VERSION = 2;
export const MS_CUENTA = 3000;
export const MS_ENTRE_TOQUES = 400;

export const RONDAS = [
  {
    nombre: 'Hablá',
    regla: 'Decí lo que quieras, menos el nombre, sus partes, traducciones o la palabra prohibida.',
    conProhibida: true,
  },
  {
    nombre: 'Una palabra',
    regla: 'Una sola palabra por carta. Tampoco valen el nombre ni la prohibida.',
    conProhibida: true,
  },
  {
    nombre: 'Mímica',
    regla: 'Solo gestos. Sin hablar ni hacer sonidos.',
    conProhibida: false,
  },
];

export function crearPartida({ equipos, segundos, cartas, semilla }) {
  const ids = cartas.map((c) => c.id);
  return {
    version: VERSION,
    fase: 'preparado',
    equipos,
    segundos,
    cartas,
    ronda: 1,
    equipoActual: Math.floor(generador(semilla)() * equipos.length),
    pendientes: mezclar(ids, semilla + 1),
    puntos: equipos.map(() => [0, 0, 0]),
    turno: null,
  };
}

export const cartaPorId = (estado, id) => estado.cartas.find((c) => c.id === id);

export function cartaActual(estado) {
  return estado.fase === 'jugando' ? cartaPorId(estado, estado.turno.cola[0]) : undefined;
}

export const totales = (estado) => estado.puntos.map((p) => p.reduce((a, b) => a + b, 0));

export function ganadores(estado) {
  const t = totales(estado);
  const mejor = Math.max(...t);
  return t.flatMap((puntos, i) => (puntos === mejor ? [i] : []));
}

/** Aplica una acción. Si no corresponde en este momento, devuelve el mismo estado. */
export function aplicar(estado, accion) {
  const manejador = ACCIONES[estado.fase]?.[accion.tipo];
  return manejador ? manejador(estado, accion) : estado;
}

const ACCIONES = {
  preparado: { LISTO: listo },
  jugando: {
    ADIVINO: (e, a) => tocarCarta(e, a, adivinar),
    ERRO: (e, a) => tocarCarta(e, a, errar),
    PAUSA: pausar,
    REANUDAR: reanudar,
    TIEMPO: (e, a) => (!e.turno.pausado && a.ahora >= e.turno.termina ? cerrarTurno(e, 'tiempo') : e),
  },
  revision: { CORREGIR: corregir, CONFIRMAR: confirmar, DESHACER: deshacer },
  entreRondas: { SEGUIR: (e) => ({ ...e, fase: 'preparado' }) },
};

const conTurno = (estado, cambios) => ({ ...estado, turno: { ...estado.turno, ...cambios } });

/** Pone el turno en marcha: cuenta regresiva y después `restante` ms de juego. */
function correr(turno, ahora, restante) {
  const empieza = ahora + MS_CUENTA;
  return {
    cola: turno.cola, // la primera es la que está en juego
    adivinadas: turno.adivinadas,
    empieza,
    termina: empieza + restante,
    restante,
    pausado: false,
    desde: empieza - MS_ENTRE_TOQUES, // última vez que cambió la carta
  };
}

function listo(estado, { ahora }) {
  const turno = correr({ cola: estado.pendientes, adivinadas: [] }, ahora, estado.segundos * 1000);
  return { ...estado, fase: 'jugando', turno };
}

function tocarCarta(estado, accion, resolver) {
  const { turno } = estado;
  const { carta, ahora } = accion;
  if (turno.pausado || ahora < turno.empieza) return estado;
  if (ahora >= turno.termina) return cerrarTurno(estado, 'tiempo');
  if (carta !== turno.cola[0] || ahora - turno.desde < MS_ENTRE_TOQUES) return estado;
  return resolver(estado, accion);
}

function adivinar(estado, { carta, ahora }) {
  const cola = estado.turno.cola.slice(1);
  const nuevo = conTurno(estado, { cola, adivinadas: [...estado.turno.adivinadas, carta], desde: ahora });
  return cola.length === 0 ? cerrarTurno(nuevo, 'cartas') : nuevo;
}

/** No se puede pasar: errar termina el turno. Guarda lo que quedaba por si fue sin querer. */
const errar = (estado, { ahora }) => (
  cerrarTurno(conTurno(estado, { restante: estado.turno.termina - ahora }), 'error')
);

function deshacer(estado, { ahora }) {
  const { turno } = estado;
  if (turno.motivo !== 'error') return estado;
  return { ...estado, fase: 'jugando', turno: correr(turno, ahora, turno.restante) };
}

function pausar(estado, { ahora }) {
  const { turno } = estado;
  if (turno.pausado) return estado;
  if (ahora >= turno.termina) return cerrarTurno(estado, 'tiempo');
  // Durante la cuenta regresiva todavía no se gastó nada del turno.
  return conTurno(estado, { pausado: true, restante: turno.termina - Math.max(ahora, turno.empieza) });
}

function reanudar(estado, { ahora }) {
  const { turno } = estado;
  return turno.pausado ? { ...estado, turno: correr(turno, ahora, turno.restante) } : estado;
}

/** `motivo`: 'tiempo', 'error' o 'cartas' (no quedan más). */
function cerrarTurno(estado, motivo) {
  const { cola, adivinadas } = estado.turno;
  const revision = adivinadas.map((id) => ({ id, resultado: 'adivinada', adivinada: true }));
  if (cola.length) revision.push({ id: cola[0], resultado: motivo === 'error' ? 'erro' : 'enJuego', adivinada: false });
  return { ...conTurno(estado, { motivo, revision }), fase: 'revision' };
}

function corregir(estado, { carta }) {
  return conTurno(estado, {
    revision: estado.turno.revision.map((r) => (r.id === carta ? { ...r, adivinada: !r.adivinada } : r)),
  });
}

function confirmar(estado, { semilla }) {
  const adivinadas = new Set(estado.turno.revision.filter((r) => r.adivinada).map((r) => r.id));
  const puntos = estado.puntos.map((p, i) => (
    i === estado.equipoActual
      ? p.map((n, r) => (r === estado.ronda - 1 ? n + adivinadas.size : n))
      : p
  ));
  const quedan = estado.pendientes.filter((id) => !adivinadas.has(id));
  const base = {
    ...estado,
    puntos,
    turno: null,
    equipoActual: (estado.equipoActual + 1) % estado.equipos.length,
  };
  if (quedan.length > 0) return { ...base, fase: 'preparado', pendientes: mezclar(quedan, semilla) };
  if (estado.ronda === RONDAS.length) return { ...base, fase: 'fin', pendientes: [] };
  return {
    ...base,
    fase: 'entreRondas',
    ronda: estado.ronda + 1,
    pendientes: mezclar(estado.cartas.map((c) => c.id), semilla),
  };
}
