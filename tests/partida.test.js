import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearControl } from '../juegos/soplon/partida.js';
import { crearGuardado } from '../compartido/guardado.js';
import { cartaActual } from '../juegos/soplon/reglas.js';
import { almacenFalso } from './ayuda.js';

const config = {
  segundos: 45,
  equipos: [{ nombre: 'Rojo', color: 'rojo' }, { nombre: 'Azul', color: 'azul' }],
  cartas: Array.from({ length: 5 }, (_, i) => ({ id: `c${i}`, nombre: `C${i}`, categoria: 'x', prohibida: '' })),
};

function armar(almacen = almacenFalso()) {
  const reloj = { t: 1_000_000 };
  const abrir = () => crearControl({ guardado: crearGuardado(almacen), ahora: () => reloj.t, semilla: () => 9 });
  return { almacen, reloj, abrir, c: abrir() };
}

test('sin nada guardado no hay partida', () => {
  assert.equal(armar().c.estado(), null);
});

test('cada acción se guarda y avisa, y al reabrir sigue igual', () => {
  const { c, abrir, reloj } = armar();
  let avisos = 0;
  c.alCambiar(() => avisos++);
  c.empezar(config);
  assert.equal(avisos, 1);
  assert.deepEqual(abrir().estado(), c.estado());
  assert.equal(c.despachar('SEGUIR'), false);
  assert.equal(avisos, 1);
  assert.equal(c.despachar('LISTO'), true);
  reloj.t += 60_000;
  c.despachar('TIEMPO');
  assert.equal(c.estado().fase, 'revision');
  assert.deepEqual(abrir().estado(), c.estado());
});

test('si el navegador se cierra de golpe, vuelve en pausa con el tiempo del último latido', () => {
  const { c, abrir, reloj } = armar();
  c.empezar(config);
  c.despachar('LISTO');
  reloj.t += 13_000; // 3 de cuenta + 10 jugados
  c.latido();
  reloj.t += 3_600_000;
  const e = abrir().estado();
  assert.equal(e.fase, 'jugando');
  assert.equal(e.turno.pausado, true);
  assert.equal(e.turno.restante, 35_000);
});

test('sin latido usa la última acción', () => {
  const { c, abrir, reloj } = armar();
  c.empezar(config);
  c.despachar('LISTO');
  reloj.t += 5_000;
  c.despachar('ADIVINO', { carta: cartaActual(c.estado()).id });
  reloj.t += 3_600_000;
  assert.equal(abrir().estado().turno.restante, 43_000);
});

test('una partida de otra versión o con forma rara se descarta', () => {
  for (const basura of [{ version: 999, fase: 'jugando' }, { version: 1, cartas: [], puntos: [], equipos: [], pendientes: [], fase: 'preparado' }, { version: 2 }, 'hola', 3, [],
    { version: 2, cartas: [], puntos: [], equipos: [], fase: 'jugando' },
    { version: 2, cartas: [], puntos: [], equipos: [], fase: 'revision' },
    { version: 2, cartas: [], puntos: [], equipos: [], fase: 'otra' }]) {
    const { c } = armar(almacenFalso({ 'previa:soplon:partida': JSON.stringify(basura) }));
    assert.equal(c.estado(), null);
  }
});

test('si no puede guardar, la partida sigue y lo informa', () => {
  const almacen = almacenFalso();
  almacen.setItem = () => { throw new Error('lleno'); };
  const { c } = armar(almacen);
  assert.equal(c.fallaGuardado(), false);
  c.empezar(config);
  assert.equal(c.estado().fase, 'preparado');
  assert.equal(c.fallaGuardado(), true);
});

test('cerrar borra la partida guardada', () => {
  const { c, abrir } = armar();
  c.empezar(config);
  c.cerrar();
  assert.equal(c.estado(), null);
  assert.equal(abrir().estado(), null);
});
