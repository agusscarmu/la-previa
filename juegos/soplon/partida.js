// Une las reglas con el guardado y el reloj del celular.
import { semillaNueva } from '../../compartido/azar.js';
import { VERSION, aplicar, crearPartida } from './reglas.js';

const PARTIDA = 'soplon:partida';
const LATIDO = 'soplon:latido';
const FASES = ['preparado', 'jugando', 'revision', 'entreRondas', 'fin'];

export function crearControl({ guardado, ahora = Date.now, semilla = semillaNueva }) {
  const oyentes = new Set();
  let falla = false;
  let estado = recuperar();

  function recuperar() {
    const e = guardado.leer(PARTIDA, null);
    if (e?.version !== VERSION || !FASES.includes(e.fase)) return null;
    if (![e.cartas, e.puntos, e.equipos, e.pendientes].every(Array.isArray)) return null;
    if (e.fase === 'jugando' && !e.turno?.cola?.length) return null;
    if (e.fase === 'revision' && !Array.isArray(e.turno?.revision)) return null;
    if (e.fase !== 'jugando') return e;
    // Se cerró en pleno turno: queda en pausa con el tiempo que faltaba entonces.
    return aplicar(e, { tipo: 'PAUSA', ahora: guardado.leer(LATIDO, e.turno.desde) });
  }

  function latido() {
    if (estado?.fase === 'jugando' && !estado.turno.pausado) guardado.guardar(LATIDO, ahora());
  }

  function poner(nuevo) {
    if (nuevo === estado) return false;
    estado = nuevo;
    if (estado) falla = !guardado.guardar(PARTIDA, estado);
    else guardado.borrar(PARTIDA);
    latido();
    for (const avisar of oyentes) avisar();
    return true;
  }

  return {
    estado: () => estado,
    empezar: (config) => poner(crearPartida({ ...config, semilla: semilla() })),
    /** Devuelve true si la acción tuvo efecto. */
    despachar: (tipo, datos) => poner(estado && aplicar(estado, { tipo, ahora: ahora(), semilla: semilla(), ...datos })),
    latido,
    cerrar: () => poner(null),
    alCambiar(avisar) {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
    fallaGuardado: () => falla,
  };
}
