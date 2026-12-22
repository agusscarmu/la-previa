import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, aplicar, cartaActual, puedePasar, totales, ganadores, RONDAS } from '../juegos/soplon/reglas.js';
import { generador, mezclar } from '../compartido/azar.js';

const cartas = (n) => Array.from({ length: n }, (_, i) => ({
  id: `c${i}`, nombre: `Carta ${i}`, categoria: 'x', prohibidas: [],
}));
const EQUIPOS = [{ nombre: 'Rojo', color: 'rojo' }, { nombre: 'Azul', color: 'azul' }];
const nueva = (n = 4, extra = {}) => crearPartida({ equipos: EQUIPOS, segundos: 45, cartas: cartas(n), semilla: 7, ...extra });

/** Partida con el turno ya corriendo y un reloj que avanza 1 s por toque. */
function jugando(n = 4, extra = {}) {
  let e = nueva(n, extra);
  let ahora = 1_000_000;
  const hacer = (tipo, mas = {}) => {
    ahora += 1000;
    e = aplicar(e, { tipo, ahora, carta: cartaActual(e)?.id, semilla: ahora, ...mas });
    return e;
  };
  e = aplicar(e, { tipo: 'LISTO', ahora });
  ahora += 3000;
  return { hacer, get e() { return e; }, get ahora() { return ahora; }, pasar(ms) { ahora += ms; } };
}

test('empieza con todas las cartas pendientes y equipo elegido por la semilla', () => {
  const e = nueva(6);
  assert.equal(e.fase, 'preparado');
  assert.equal(e.ronda, 1);
  assert.deepEqual([...e.pendientes].sort(), ['c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
  const primeros = new Set(Array.from({ length: 30 }, (_, s) => nueva(6, { semilla: s }).equipoActual));
  assert.deepEqual([...primeros].sort(), [0, 1]);
  assert.deepEqual(nueva(6), nueva(6));
});

test('hay tres rondas y solo la mímica oculta las prohibidas', () => {
  assert.deepEqual(RONDAS.map((r) => r.conProhibidas), [true, true, false]);
});

test('LISTO da 3 s de cuenta y después los segundos elegidos', () => {
  const e = aplicar(nueva(), { tipo: 'LISTO', ahora: 5000 });
  assert.equal(e.fase, 'jugando');
  assert.equal(e.turno.empieza, 8000);
  assert.equal(e.turno.termina, 53000);
});

test('un toque durante la cuenta no hace nada', () => {
  const e = aplicar(nueva(), { tipo: 'LISTO', ahora: 5000 });
  assert.equal(aplicar(e, { tipo: 'ADIVINO', carta: cartaActual(e).id, ahora: 7000 }), e);
});

test('adivinar suma al confirmar y saca la carta de la ronda', () => {
  const j = jugando(4);
  const equipo = j.e.equipoActual;
  const id = cartaActual(j.e).id;
  j.hacer('ADIVINO');
  assert.deepEqual(totales(j.e), [0, 0]);
  j.pasar(60_000); j.hacer('TIEMPO');
  j.hacer('CONFIRMAR');
  assert.equal(totales(j.e)[equipo], 1);
  assert.equal(j.e.pendientes.length, 3);
  assert.ok(!j.e.pendientes.includes(id));
  assert.equal(j.e.equipoActual, 1 - equipo);
  assert.equal(j.e.fase, 'preparado');
});

test('la pasada reaparece al agotarse la cola, nunca enseguida', () => {
  const j = jugando(3);
  const primera = cartaActual(j.e).id;
  j.hacer('PASO');
  assert.notEqual(cartaActual(j.e).id, primera);
  j.hacer('ADIVINO');
  assert.notEqual(cartaActual(j.e).id, primera);
  j.hacer('ADIVINO');
  assert.equal(cartaActual(j.e).id, primera);
  assert.equal(puedePasar(j.e), false);
  const antes = j.e;
  assert.equal(j.hacer('PASO'), antes);
});

test('pasar la última de la cola trae las pasadas antes que ella', () => {
  const j = jugando(2);
  const [a, b] = j.e.turno.cola;
  j.hacer('PASO');
  assert.equal(cartaActual(j.e).id, b);
  j.hacer('PASO');
  assert.equal(cartaActual(j.e).id, a);
  j.hacer('PASO');
  assert.equal(cartaActual(j.e).id, b);
});

test('la falta no reaparece en el turno y después vuelve al mazo', () => {
  const j = jugando(3);
  const id = cartaActual(j.e).id;
  j.hacer('FALTA');
  j.hacer('ADIVINO');
  j.hacer('ADIVINO');
  assert.equal(j.e.fase, 'revision');
  assert.equal(j.e.turno.motivo, 'cartas');
  j.hacer('CONFIRMAR');
  assert.deepEqual(j.e.pendientes, [id]);
  assert.equal(j.e.ronda, 1);
});

test('si solo quedan faltas el turno termina', () => {
  const j = jugando(2);
  j.hacer('FALTA'); j.hacer('FALTA');
  assert.equal(j.e.fase, 'revision');
  j.hacer('CONFIRMAR');
  assert.equal(j.e.pendientes.length, 2);
  assert.deepEqual(totales(j.e), [0, 0]);
});

test('TIEMPO antes de hora no hace nada; después revisa con la carta en juego', () => {
  const j = jugando(4);
  const antes = j.e;
  assert.equal(j.hacer('TIEMPO'), antes);
  j.hacer('ADIVINO');
  const enJuego = cartaActual(j.e).id;
  j.pasar(60_000);
  j.hacer('TIEMPO');
  assert.equal(j.e.fase, 'revision');
  assert.equal(j.e.turno.motivo, 'tiempo');
  assert.deepEqual(j.e.turno.revision.at(-1), { id: enJuego, resultado: 'enJuego', adivinada: false });
  const cerrado = j.e;
  assert.equal(j.hacer('TIEMPO'), cerrado);
});

test('una pasada que estaba en juego al final figura una sola vez, como en juego', () => {
  const j = jugando(2);
  const a = cartaActual(j.e).id;
  j.hacer('PASO'); j.hacer('PASO');
  assert.equal(cartaActual(j.e).id, a);
  j.pasar(60_000); j.hacer('TIEMPO');
  assert.deepEqual(j.e.turno.revision.map((r) => r.resultado), ['paso', 'enJuego']);
  assert.equal(j.e.turno.revision.at(-1).id, a);
});

test('un toque de carta con el tiempo vencido cierra el turno sin sumar', () => {
  const j = jugando(4);
  j.pasar(60_000);
  j.hacer('ADIVINO');
  assert.equal(j.e.fase, 'revision');
  assert.equal(j.e.turno.revision.filter((r) => r.adivinada).length, 0);
});

test('doble toque: el segundo a menos de 400 ms no cuenta, aunque traiga la carta nueva', () => {
  let e = aplicar(nueva(5), { tipo: 'LISTO', ahora: 0 });
  e = aplicar(e, { tipo: 'ADIVINO', carta: cartaActual(e).id, ahora: 5000 });
  assert.equal(aplicar(e, { tipo: 'ADIVINO', carta: cartaActual(e).id, ahora: 5399 }), e);
  assert.notEqual(aplicar(e, { tipo: 'ADIVINO', carta: cartaActual(e).id, ahora: 5400 }), e);
});

test('un toque sobre otra carta se ignora', () => {
  const j = jugando(4);
  const antes = j.e;
  assert.equal(j.hacer('ADIVINO', { carta: j.e.turno.cola[1] }), antes);
});

test('pausar y reanudar conserva el tiempo restante', () => {
  let e = aplicar(nueva(), { tipo: 'LISTO', ahora: 0 });
  e = aplicar(e, { tipo: 'PAUSA', ahora: 13_000 });
  assert.equal(e.turno.pausado, true);
  assert.equal(e.turno.restante, 35_000);
  assert.equal(aplicar(e, { tipo: 'ADIVINO', carta: cartaActual(e).id, ahora: 14_000 }), e);
  assert.equal(aplicar(e, { tipo: 'TIEMPO', ahora: 900_000 }), e);
  e = aplicar(e, { tipo: 'REANUDAR', ahora: 100_000 });
  assert.equal(e.turno.pausado, false);
  assert.equal(e.turno.empieza, 103_000);
  assert.equal(e.turno.termina, 138_000);
});

test('pausar durante la cuenta no regala tiempo', () => {
  let e = aplicar(nueva(), { tipo: 'LISTO', ahora: 0 });
  e = aplicar(e, { tipo: 'PAUSA', ahora: 1000 });
  assert.equal(e.turno.restante, 45_000);
});

test('pausar con el tiempo vencido cierra el turno', () => {
  let e = aplicar(nueva(), { tipo: 'LISTO', ahora: 0 });
  e = aplicar(e, { tipo: 'PAUSA', ahora: 99_000 });
  assert.equal(e.fase, 'revision');
});

test('CORREGIR alterna en los dos sentidos y cambia los puntos', () => {
  const j = jugando(4);
  const equipo = j.e.equipoActual;
  j.hacer('ADIVINO'); j.hacer('PASO');
  j.pasar(60_000); j.hacer('TIEMPO');
  const [adivinada, pasada] = j.e.turno.revision.map((r) => r.id);
  j.hacer('CORREGIR', { carta: adivinada });
  j.hacer('CORREGIR', { carta: pasada });
  assert.deepEqual(j.e.turno.revision.map((r) => r.adivinada), [false, true, false]);
  j.hacer('CORREGIR', { carta: adivinada });
  assert.equal(j.e.turno.revision[0].adivinada, true);
  j.hacer('CONFIRMAR');
  assert.equal(totales(j.e)[equipo], 2);
  assert.equal(j.e.pendientes.length, 2);
});

test('al vaciarse el mazo pasa de ronda, con todas las cartas y el equipo siguiente', () => {
  const j = jugando(2);
  const equipo = j.e.equipoActual;
  j.hacer('ADIVINO'); j.hacer('ADIVINO');
  j.hacer('CONFIRMAR');
  assert.equal(j.e.fase, 'entreRondas');
  assert.equal(j.e.ronda, 2);
  assert.equal(j.e.equipoActual, 1 - equipo);
  assert.equal(j.e.pendientes.length, 2);
  assert.equal(j.e.puntos[equipo][0], 2);
  j.hacer('SEGUIR');
  assert.equal(j.e.fase, 'preparado');
});

/** Juega tres rondas de 2 cartas; en cada una suma todo el equipo que indique `quien(ronda)`. */
function partidaCompleta(quien) {
  let e = nueva(2);
  let ahora = 0;
  while (e.fase !== 'fin') {
    ahora += 1000;
    if (e.fase === 'entreRondas') { e = aplicar(e, { tipo: 'SEGUIR' }); continue; }
    e = aplicar(e, { tipo: 'LISTO', ahora });
    ahora += 4000;
    const suma = quien(e.ronda) === e.equipoActual;
    while (e.fase === 'jugando') {
      ahora += 1000;
      e = aplicar(e, { tipo: suma ? 'ADIVINO' : 'FALTA', carta: cartaActual(e).id, ahora });
    }
    e = aplicar(e, { tipo: 'CONFIRMAR', semilla: ahora });
  }
  return e;
}

test('termina tras la tercera ronda y gana quien tiene más puntos', () => {
  const e = partidaCompleta((r) => (r === 1 ? 1 : 0));
  assert.deepEqual(totales(e), [4, 2]);
  assert.deepEqual(ganadores(e), [0]);
  assert.equal(aplicar(e, { tipo: 'LISTO', ahora: 0 }), e);
});

test('el empate comparte la victoria', () => {
  const e = { ...partidaCompleta(() => 0), puntos: [[1, 1, 1], [3, 0, 0]] };
  assert.deepEqual(ganadores(e), [0, 1]);
});

test('200 partidas al azar siempre terminan y cada ronda suma todas las cartas', () => {
  for (let s = 0; s < 200; s++) {
    const azar = generador(s);
    const n = 10 + Math.floor(azar() * 31);
    const cuantos = 2 + (s % 3);
    let e = nueva(n, { semilla: s, equipos: Array.from({ length: cuantos }, (_, i) => ({ nombre: `${i}`, color: 'x' })) });
    let ahora = 0;
    let pasos = 0;
    while (e.fase !== 'fin') {
      assert.ok(pasos++ < 20_000, `la partida ${s} no termina`);
      ahora += 200 + azar() * 6000;
      const r = azar();
      if (e.fase === 'preparado') e = aplicar(e, { tipo: 'LISTO', ahora });
      else if (e.fase === 'entreRondas') e = aplicar(e, { tipo: 'SEGUIR' });
      else if (e.fase === 'revision') {
        if (r < 0.2) e = aplicar(e, { tipo: 'CORREGIR', carta: e.turno.revision[0].id });
        else e = aplicar(e, { tipo: 'CONFIRMAR', semilla: ahora });
      } else if (e.turno.pausado) e = aplicar(e, { tipo: 'REANUDAR', ahora });
      else {
        const tipo = r < 0.5 ? 'ADIVINO' : r < 0.75 ? 'PASO' : r < 0.85 ? 'FALTA' : r < 0.9 ? 'PAUSA' : 'TIEMPO';
        e = aplicar(e, { tipo, carta: cartaActual(e).id, ahora });
      }
      if (e.fase === 'jugando') assert.ok(cartaActual(e));
    }
    for (let r = 0; r < 3; r++) assert.equal(e.puntos.reduce((t, p) => t + p[r], 0), n);
  }
});

test('mezclar no pierde ni repite, y no toca la lista original', () => {
  const lista = [1, 2, 3, 4, 5, 6, 7, 8];
  const m = mezclar(lista, 3);
  assert.deepEqual([...m].sort(), lista);
  assert.notDeepEqual(m, lista);
  assert.deepEqual(lista, [1, 2, 3, 4, 5, 6, 7, 8]);
});
