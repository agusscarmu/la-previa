import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTAS, CATEGORIAS } from '../juegos/soplon/cartas.js';
import { normalizar, MAX_NOMBRE, MAX_PROHIBIDA } from '../juegos/soplon/propias.js';

const palabras = (t) => normalizar(t).split(/[^\p{L}\p{N}]+/u).filter((p) => p.length > 2);

test('200 cartas, 40 por categoría', () => {
  assert.deepEqual(CATEGORIAS.map((c) => c.id), ['famosos', 'personajes', 'pantalla', 'lugares', 'argento']);
  assert.equal(CARTAS.length, 200);
  for (const { id } of CATEGORIAS) assert.equal(CARTAS.filter((c) => c.categoria === id).length, 40, id);
});

test('ids y nombres únicos', () => {
  assert.equal(new Set(CARTAS.map((c) => c.id)).size, 200);
  const vistos = new Map();
  for (const c of CARTAS) {
    const clave = normalizar(c.nombre).replace(/^(el|la|los|las) /, '');
    assert.ok(!vistos.has(clave), `${c.nombre} repetida`);
    vistos.set(clave, c);
  }
});

test('tres prohibidas distintas, cortas y que no repiten el nombre', () => {
  for (const c of CARTAS) {
    assert.ok(c.nombre.length <= MAX_NOMBRE, c.nombre);
    assert.equal(new Set(c.prohibidas.map(normalizar)).size, 3, c.nombre);
    for (const p of c.prohibidas) {
      assert.ok(p.length <= MAX_PROHIBIDA, p);
      const comunes = palabras(p).filter((x) => palabras(c.nombre).some((y) => x.includes(y) || y.includes(x)));
      assert.deepEqual(comunes, [], `${c.nombre}: ${p}`);
    }
  }
});
