import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizar, crearPropia, exportar, importar } from '../juegos/soplon/propias.js';

let n = 0;
const id = () => `p${n++}`;

test('normalizar ignora tildes, mayúsculas y espacios de más', () => {
  assert.equal(normalizar('  El  ÑANDÚ   Pérez '), normalizar('el nandu perez'));
});

test('crea una carta limpia, con prohibida opcional', () => {
  assert.deepEqual(crearPropia({ nombre: '  Tío   Carlos ', prohibida: ' asado ' }, [], 'p1'), {
    carta: { id: 'p1', nombre: 'Tío Carlos', categoria: 'nuestras', prohibida: 'asado' },
  });
  assert.equal(crearPropia({ nombre: 'Solo' }, [], 'p2').carta.prohibida, '');
});

test('rechaza vacías, larguísimas y repetidas', () => {
  const existentes = [{ id: 'p1', nombre: 'Tío Carlos', prohibida: '' }];
  assert.equal(crearPropia({ nombre: '   ' }, [], 'x').error, 'vacia');
  assert.equal(crearPropia({ nombre: 'a'.repeat(61) }, [], 'x').error, 'larga');
  assert.ok(crearPropia({ nombre: 'a'.repeat(60) }, [], 'x').carta);
  assert.equal(crearPropia({ nombre: 'tio carlos' }, existentes, 'x').error, 'repetida');
  assert.equal(crearPropia({ nombre: 'Otra', prohibida: 'b'.repeat(31) }, [], 'x').error, 'prohibidaLarga');
});

test('al editar una carta no choca consigo misma', () => {
  const existentes = [{ id: 'p1', nombre: 'Tío Carlos', prohibida: '' }];
  assert.ok(crearPropia({ nombre: 'tío carlos' }, existentes, 'p1').carta);
});

test('exportar e importar devuelve lo mismo, aun con dos puntos en el nombre', () => {
  const cartas = [
    { nombre: 'Tío Carlos', prohibida: 'asado' },
    { nombre: 'Misión: Imposible', prohibida: '' },
    { nombre: 'Misión: Posible', prohibida: 'cine' },
    { nombre: 'La jefa', prohibida: '' },
  ].map((c) => crearPropia(c, [], id()).carta);
  const r = importar(exportar(cartas), [], id);
  const pelar = (l) => l.map(({ nombre, prohibida }) => ({ nombre, prohibida }));
  assert.deepEqual(pelar(r.nuevas), pelar(cartas));
  assert.deepEqual([r.repetidas, r.invalidas], [0, 0]);
});

test('importar tolera una lista escrita a mano y, si hay varias prohibidas, usa la primera', () => {
  const texto = 'Cartas de Soplón\n\n- Tío Carlos: asado,River\n• La jefa\r\n   \n* El Rengo:\n';
  const r = importar(texto, [], id);
  assert.deepEqual(r.nuevas.map((c) => [c.nombre, c.prohibida]), [['Tío Carlos', 'asado'], ['La jefa', ''], ['El Rengo', '']]);
});

test('importar no duplica: ni contra las que hay ni dentro del mismo texto', () => {
  const existentes = [{ id: 'p1', nombre: 'Tío Carlos', prohibida: '' }];
  const r = importar('tio carlos\nLa jefa\nla JEFA\n' + 'x'.repeat(80), existentes, id);
  assert.deepEqual(r.nuevas.map((c) => c.nombre), ['La jefa']);
  assert.equal(r.repetidas, 2);
  assert.equal(r.invalidas, 1);
});
