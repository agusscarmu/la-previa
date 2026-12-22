import { test } from 'node:test';
import assert from 'node:assert/strict';
import { armarMazo, revisarOpciones } from '../juegos/soplon/mazo.js';

const lote = (categoria, n) => Array.from({ length: n }, (_, i) => ({
  id: `${categoria}-${i}`, nombre: `${categoria} ${i}`, categoria, prohibidas: [],
}));
const sitio = [...lote('a', 40), ...lote('b', 40)];
const base = { sitio, propias: [], usadas: [], categorias: ['a', 'b'], modoPropias: 'mezcladas', cantidad: 30, semilla: 1 };
const deCategoria = (cartas, c) => cartas.filter((x) => x.categoria === c).length;

test('respeta la cantidad y las categorías', () => {
  const { cartas } = armarMazo({ ...base, categorias: ['b'] });
  assert.equal(cartas.length, 30);
  assert.equal(deCategoria(cartas, 'b'), 30);
  assert.equal(new Set(cartas.map((c) => c.id)).size, 30);
});

test('mezcladas: las propias ocupan hasta la mitad', () => {
  assert.equal(deCategoria(armarMazo({ ...base, propias: lote('nuestras', 50) }).cartas, 'nuestras'), 15);
  const pocas = armarMazo({ ...base, propias: lote('nuestras', 4) }).cartas;
  assert.equal(deCategoria(pocas, 'nuestras'), 4);
  assert.equal(pocas.length, 30);
});

test('no: ignora las propias', () => {
  assert.equal(deCategoria(armarMazo({ ...base, propias: lote('nuestras', 50), modoPropias: 'no' }).cartas, 'nuestras'), 0);
});

test('solo: usa únicamente propias, y las que haya si no alcanzan', () => {
  const solo = (n) => armarMazo({ ...base, propias: lote('nuestras', n), modoPropias: 'solo', categorias: [] }).cartas;
  assert.equal(solo(50).length, 30);
  assert.equal(solo(12).length, 12);
  assert.equal(deCategoria(solo(12), 'nuestras'), 12);
});

test('prioriza las no usadas y las suma a las usadas', () => {
  const usadas = lote('a', 40).map((c) => c.id);
  const r = armarMazo({ ...base, usadas });
  assert.equal(deCategoria(r.cartas, 'b'), 30);
  assert.equal(r.usadas.length, 70);
});

test('cuando no alcanzan las nuevas completa con usadas y empieza de nuevo', () => {
  const usadas = sitio.slice(0, 70).map((c) => c.id);
  const r = armarMazo({ ...base, usadas });
  assert.equal(r.cartas.length, 30);
  const ids = r.cartas.map((c) => c.id);
  for (const c of sitio.slice(70)) assert.ok(ids.includes(c.id), `falta ${c.id}`);
  assert.deepEqual([...r.usadas].sort(), [...ids].sort());
});

test('reiniciar una categoría no olvida las usadas de las otras', () => {
  const usadas = [...lote('a', 40), ...lote('b', 5)].map((c) => c.id);
  const r = armarMazo({ ...base, usadas, categorias: ['a'] });
  assert.equal(r.usadas.filter((id) => id.startsWith('b-')).length, 5);
  assert.equal(r.usadas.length, 35);
});

test('las propias tampoco se repiten entre partidas mientras alcancen', () => {
  for (const [modoPropias, n, porPartida] of [['solo', 60, 30], ['mezcladas', 30, 15]]) {
    const opciones = { ...base, propias: lote('nuestras', n), modoPropias };
    const primera = armarMazo(opciones);
    const segunda = armarMazo({ ...opciones, usadas: primera.usadas, semilla: 99 });
    const ids = [...primera.cartas, ...segunda.cartas].filter((c) => c.categoria === 'nuestras').map((c) => c.id);
    assert.equal(ids.length, porPartida * 2);
    assert.equal(new Set(ids).size, porPartida * 2, modoPropias);
  }
});

test('las usadas olvidan cartas que ya no existen', () => {
  const r = armarMazo({ ...base, usadas: ['p-borrada'] });
  assert.ok(!r.usadas.includes('p-borrada'));
});

test('sin cartas propias, "solo" y "mezcladas" equivalen a "no"', () => {
  for (const modoPropias of ['solo', 'mezcladas']) {
    assert.equal(armarMazo({ ...base, modoPropias }).cartas.length, 30);
    assert.deepEqual(revisarOpciones({ ...base, modoPropias }), { puede: true, disponibles: 30, motivo: null });
  }
});

test('una propia igual a una del sitio no sale dos veces', () => {
  const chico = [{ id: 'a-obelisco', nombre: 'El Obelisco', categoria: 'a', prohibidas: [] }, ...lote('a', 29)];
  const propias = [{ id: 'p1', nombre: ' el  OBELISCO ', categoria: 'nuestras', prohibidas: [] }];
  for (let semilla = 0; semilla < 20; semilla++) {
    const { cartas } = armarMazo({ ...base, sitio: chico, propias, categorias: ['a'], semilla });
    assert.equal(cartas.filter((c) => /obelisco/i.test(c.nombre)).length, 1);
  }
});

test('revisarOpciones explica por qué no se puede empezar', () => {
  assert.deepEqual(revisarOpciones(base), { puede: true, disponibles: 30, motivo: null });
  assert.equal(revisarOpciones({ ...base, categorias: [] }).motivo, 'sinCategorias');
  const solo = { ...base, categorias: [], modoPropias: 'solo' };
  assert.equal(revisarOpciones({ ...solo, propias: lote('nuestras', 9) }).motivo, 'pocasPropias');
  assert.deepEqual(revisarOpciones({ ...solo, propias: lote('nuestras', 10) }), { puede: true, disponibles: 10, motivo: null });
});
