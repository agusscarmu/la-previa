import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizar, crearPropia, exportar, importar } from '../juegos/soplon/propias.js';

let n = 0;
const id = () => `p${n++}`;

test('normalizar ignora tildes, mayúsculas y espacios de más', () => {
  assert.equal(normalizar('  El  ÑANDÚ   Pérez '), normalizar('el nandu perez'));
});

test('crea una carta limpia, con prohibidas opcionales', () => {
  assert.deepEqual(crearPropia({ nombre: '  Tío   Carlos ', prohibidas: [' asado ', '', 'River'] }, [], 'p1'), {
    carta: { id: 'p1', nombre: 'Tío Carlos', categoria: 'nuestras', prohibidas: ['asado', 'River'] },
  });
  assert.deepEqual(crearPropia({ nombre: 'Solo' }, [], 'p2').carta.prohibidas, []);
});

test('rechaza vacías, larguísimas y repetidas', () => {
  const existentes = [{ id: 'p1', nombre: 'Tío Carlos', prohibidas: [] }];
  assert.equal(crearPropia({ nombre: '   ' }, [], 'x').error, 'vacia');
  assert.equal(crearPropia({ nombre: 'a'.repeat(61) }, [], 'x').error, 'larga');
  assert.ok(crearPropia({ nombre: 'a'.repeat(60) }, [], 'x').carta);
  assert.equal(crearPropia({ nombre: 'tio carlos' }, existentes, 'x').error, 'repetida');
  assert.equal(crearPropia({ nombre: 'Otra', prohibidas: ['b'.repeat(31)] }, [], 'x').error, 'prohibidaLarga');
  assert.equal(crearPropia({ nombre: 'Otra', prohibidas: ['1', '2', '3', '4'] }, [], 'x').error, 'muchasProhibidas');
});

test('al editar una carta no choca consigo misma', () => {
  const existentes = [{ id: 'p1', nombre: 'Tío Carlos', prohibidas: [] }];
  assert.ok(crearPropia({ nombre: 'tío carlos' }, existentes, 'p1').carta);
});

test('exportar e importar devuelve lo mismo, aun con dos puntos en el nombre', () => {
  const cartas = [
    { nombre: 'Tío Carlos', prohibidas: ['asado', 'River', 'bigote'] },
    { nombre: 'Misión: Imposible', prohibidas: [] },
    { nombre: 'Misión: Posible', prohibidas: ['cine'] },
    { nombre: 'La jefa', prohibidas: [] },
  ].map((c) => crearPropia(c, [], id()).carta);
  const r = importar(exportar(cartas), [], id);
  const pelar = (l) => l.map(({ nombre, prohibidas }) => ({ nombre, prohibidas }));
  assert.deepEqual(pelar(r.nuevas), pelar(cartas));
  assert.deepEqual([r.repetidas, r.invalidas], [0, 0]);
});

test('importar tolera una lista escrita a mano', () => {
  const texto = 'Cartas de Soplón\n\n- Tío Carlos: asado,River\n• La jefa\r\n   \n* El Rengo:\n';
  const r = importar(texto, [], id);
  assert.deepEqual(r.nuevas.map((c) => c.nombre), ['Tío Carlos', 'La jefa', 'El Rengo']);
  assert.deepEqual(r.nuevas[0].prohibidas, ['asado', 'River']);
});

test('importar no duplica: ni contra las que hay ni dentro del mismo texto', () => {
  const existentes = [{ id: 'p1', nombre: 'Tío Carlos', prohibidas: [] }];
  const r = importar('tio carlos\nLa jefa\nla JEFA\n' + 'x'.repeat(80), existentes, id);
  assert.deepEqual(r.nuevas.map((c) => c.nombre), ['La jefa']);
  assert.equal(r.repetidas, 2);
  assert.equal(r.invalidas, 1);
  assert.equal(new Set(r.nuevas.map((c) => c.id)).size, 1);
});
