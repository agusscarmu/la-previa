import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearGuardia } from '../compartido/toques.js';

test('después de cambiar de pantalla ignora los toques por medio segundo', () => {
  let t = 10_000;
  const guardia = crearGuardia(() => t);
  assert.equal(guardia.permite(), true);
  guardia.cambio();
  t += 499;
  assert.equal(guardia.permite(), false);
  t += 1;
  assert.equal(guardia.permite(), true);
});
