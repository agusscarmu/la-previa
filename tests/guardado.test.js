import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearGuardado } from '../compartido/guardado.js';
import { almacenFalso } from './ayuda.js';

test('guarda y lee con el prefijo del sitio', () => {
  const almacen = almacenFalso();
  const g = crearGuardado(almacen);
  assert.equal(g.guardar('x', { a: 1 }), true);
  assert.deepEqual(g.leer('x', null), { a: 1 });
  assert.deepEqual([...almacen.datos.keys()], ['previa:x']);
  g.borrar('x');
  assert.equal(g.leer('x', 'nada'), 'nada');
});

test('datos corruptos dan el valor por defecto', () => {
  const g = crearGuardado(almacenFalso({ 'previa:x': '{roto' }));
  assert.deepEqual(g.leer('x', []), []);
});

test('un almacén bloqueado o inexistente no rompe nada', () => {
  const lanza = () => { throw new Error('bloqueado'); };
  for (const almacen of [{ getItem: lanza, setItem: lanza, removeItem: lanza }, null]) {
    const g = crearGuardado(almacen);
    assert.equal(g.guardar('x', 1), false);
    assert.equal(g.leer('x', 5), 5);
    g.borrar('x');
  }
});
