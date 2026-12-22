// Reglas de Soplón. Lógica pura: no toca pantalla, guardado, reloj ni azar.
// La hora (`ahora`) y la `semilla` para mezclar llegan en cada acción.
import { generador, mezclar } from '../../compartido/azar.js';

export const VERSION = 1;
export const MS_CUENTA = 3000;
export const MS_ENTRE_TOQUES = 400;

export const RONDAS = [
  {
    nombre: 'Hablá',
    regla: 'Decí lo que quieras, menos el nombre, sus partes, traducciones o las palabras prohibidas.',
    conProhibidas: true,
  },
  {
    nombre: 'Una palabra',
    regla: 'Una sola palabra por carta. Tampoco valen el nombre ni las prohibidas.',
    conProhibidas: true,
  },
  {
    nombre: 'Mímica',
    regla: 'Solo gestos. Sin hablar ni hacer sonidos.',
    conProhibidas: false,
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

export function puedePasar(estado) {
  if (estado.fase !== 'jugando') return false;
  return estado.turno.cola.length + estado.turno.pasadas.length > 1;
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
    ADIVINO: (e, a) => tocarCarta(e, a, 'adivinada'),
    PASO: (e, a) => (puedePasar(e) ? tocarCarta(e, a, 'paso') : e),
    FALTA: (e, a) => tocarCarta(e, a, 'falta'),
    PAUSA: pausar,
    REANUDAR: reanudar,
    TIEMPO: (e, a) => (!e.turno.pausado && a.ahora >= e.turno.termina ? cerrarTurno(e, 'tiempo') : e),
  },
  revision: { CORREGIR: corregir, CONFIRMAR: confirmar },
  entreRondas: { SEGUIR: (e) => ({ ...e, fase: 'preparado' }) },
};

const conTurno = (estado, cambios) => ({ ...estado, turno: { ...estado.turno, ...cambios } });

function listo(estado, { ahora }) {
  const empieza = ahora + MS_CUENTA;
  const restante = estado.segundos * 1000;
  return {
    ...estado,
    fase: 'jugando',
    turno: {
      cola: estado.pendientes,
      pasadas: [],
      vistas: [], // en el orden en que se resolvieron por primera vez
      resultados: {},
      empieza,
      termina: empieza + restante,
      restante,
      pausado: false,
      desde: empieza - MS_ENTRE_TOQUES, // última vez que cambió la carta
    },
  };
}

function tocarCarta(estado, { carta, ahora }, resultado) {
  const { turno } = estado;
  if (turno.pausado || ahora < turno.empieza) return estado;
  if (ahora >= turno.termina) return cerrarTurno(estado, 'tiempo');
  if (carta !== turno.cola[0] || ahora - turno.desde < MS_ENTRE_TOQUES) return estado;

  let cola = turno.cola.slice(1);
  let pasadas = resultado === 'paso' ? [...turno.pasadas, carta] : turno.pasadas;
  if (cola.length === 0) [cola, pasadas] = [pasadas, []];

  const nuevo = conTurno(estado, {
    cola,
    pasadas,
    vistas: turno.vistas.includes(carta) ? turno.vistas : [...turno.vistas, carta],
    resultados: { ...turno.resultados, [carta]: resultado },
    desde: ahora,
  });
  return cola.length === 0 ? cerrarTurno(nuevo, 'cartas') : nuevo;
}

function pausar(estado, { ahora }) {
  const { turno } = estado;
  if (turno.pausado) return estado;
  if (ahora >= turno.termina) return cerrarTurno(estado, 'tiempo');
  // Durante la cuenta regresiva todavía no se gastó nada del turno.
  const restante = turno.termina - Math.max(ahora, turno.empieza);
  return conTurno(estado, { pausado: true, restante });
}

function reanudar(estado, { ahora }) {
  if (!estado.turno.pausado) return estado;
  const empieza = ahora + MS_CUENTA;
  return conTurno(estado, {
    pausado: false,
    empieza,
    termina: empieza + estado.turno.restante,
    desde: empieza - MS_ENTRE_TOQUES,
  });
}

function cerrarTurno(estado, motivo) {
  const { cola, vistas, resultados } = estado.turno;
  const enJuego = cola[0];
  const revision = vistas
    .filter((id) => id !== enJuego)
    .map((id) => ({ id, resultado: resultados[id], adivinada: resultados[id] === 'adivinada' }));
  if (enJuego) revision.push({ id: enJuego, resultado: 'enJuego', adivinada: false });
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
