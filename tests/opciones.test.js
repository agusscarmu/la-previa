import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiarPropias, leerOpciones, leerPropias } from '../juegos/soplon/opciones.js';
import { crearGuardado } from '../compartido/guardado.js';
import { almacenFalso } from './ayuda.js';

test('sin nada guardado: 2 equipos, 30 cartas, 45 segundos y todas las categorías', () => {
  const o = leerOpciones(null);
  assert.equal(o.equipos.length, 2);
  assert.deepEqual([o.cantidad, o.segundos, o.categorias.length, o.modoPropias], [30, 45, 5, 'mezcladas']);
});

test('lo guardado que sirve se respeta y lo que no, se reemplaza', () => {
  const o = leerOpciones({
    equipos: [{ color: 'verde', nombre: 'Los pibes' }, { color: 'verde' }, { color: 'violeta' }, { color: 'azul' }],
    cantidad: 33, segundos: 60, categorias: ['lugares', 'inventada'], modoPropias: 'x',
  });
  assert.deepEqual(o.equipos, [{ color: 'verde', nombre: 'Los pibes' }, { color: 'azul', nombre: '' }]);
  assert.deepEqual([o.cantidad, o.segundos, o.modoPropias], [30, 60, 'mezcladas']);
  assert.deepEqual(o.categorias, ['lugares']);
  for (const raro of ['hola', 3, [], { equipos: [null, 4] }]) assert.equal(leerOpciones(raro).equipos.length, 2);
});

test('las propias rotas o repetidas se descartan sin perder el resto', () => {
  const r = leerPropias([null, { id: 'a', nombre: 'Tío' }, { id: 'a', nombre: 'Otra' }, { id: 'b', nombre: 'tio' }, { id: 'c' }, { id: 'd', nombre: 'Jefa', prohibida: 'x' }]);
  assert.deepEqual(r.map((c) => [c.id, c.nombre, c.prohibida]), [['a', 'Tío', ''], ['d', 'Jefa', 'x']]);
  assert.deepEqual(leerPropias('basura'), []);
});

const carta = (id, nombre) => ({ id, nombre, categoria: 'nuestras', prohibida: '' });

test('dos pestañas que agregan cartas propias no se pisan', () => {
  const guardado = crearGuardado(almacenFalso());
  cambiarPropias(guardado, [], (l) => [carta('1', 'Uno'), ...l]);
  // La otra pestaña todavía tiene en memoria la lista vacía.
  const r = cambiarPropias(guardado, [], (l) => [carta('2', 'Dos'), ...l]);
  assert.deepEqual(r.propias.map((c) => c.nombre), ['Dos', 'Uno']);
  assert.equal(r.falla, false);
});

test('sin poder guardar, las propias siguen en memoria y se avisa', () => {
  const r = cambiarPropias(crearGuardado(null), [carta('1', 'Uno')], (l) => [carta('2', 'Dos'), ...l]);
  assert.deepEqual(r.propias.map((c) => c.nombre), ['Dos', 'Uno']);
  assert.equal(r.falla, true);
});

test('las propias guardadas con tres prohibidas conservan la primera', () => {
  const [c] = leerPropias([{ id: 'a', nombre: 'Tío', categoria: 'nuestras', prohibidas: ['asado', 'River', 'bigote'] }]);
  assert.deepEqual(c, { id: 'a', nombre: 'Tío', categoria: 'nuestras', prohibida: 'asado' });
});
