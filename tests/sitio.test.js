import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, calcular } from '../herramientas/version.mjs';
import { NOMBRE_SITIO } from '../compartido/sitio.js';
import { JUEGOS } from '../juegos.js';

const leer = (ruta) => readFileSync(join(RAIZ, ruta), 'utf8');
const titulos = (texto) => [/<title>(.*?)<\/title>/, /og:title" content="(.*?)"/].map((r) => texto.match(r)[1]);

test('los nombres de los archivos estáticos coinciden con los del código', () => {
  assert.deepEqual(titulos(leer('index.html')), [NOMBRE_SITIO, NOMBRE_SITIO]);
  const manifiesto = JSON.parse(leer('manifest.webmanifest'));
  assert.deepEqual([manifiesto.name, manifiesto.short_name], [NOMBRE_SITIO, NOMBRE_SITIO]);
  for (const j of JUEGOS) {
    const t = `${j.nombre} · ${NOMBRE_SITIO}`;
    assert.deepEqual(titulos(leer(`juegos/${j.id}/index.html`)), [t, t]);
  }
});

test('sw.js está al día (si falla: npm run version)', () => {
  const { version, rutas } = calcular();
  const sw = leer('sw.js');
  assert.equal(sw.match(/^const VERSION = '(.*)';$/m)[1], version);
  assert.deepEqual([...sw.match(/^const ARCHIVOS = ([^;]*);$/m)[1].matchAll(/'(.*?)'/g)].map((m) => m[1]), rutas);
});

test('todo lo que se importa o enlaza existe y funciona sin conexión', () => {
  const { rutas } = calcular();
  const codigo = rutas.filter((r) => /\.(js|html|webmanifest)$/.test(r) && !r.includes('vendor'));
  for (const ruta of codigo) {
    const texto = leer(ruta);
    // Los `import` son relativos al archivo; los `href` del código, a la página que lo usa.
    const pagina = ruta.match(/^\.\/juegos\/[^/]+\//)?.[0] ?? './';
    const enlaces = [...texto.matchAll(/(from |import |href=|src=|"src": )['"]([^'"#$]+)['"]/g)];
    for (const [, tipo, e] of enlaces) {
      const url = new URL(e, new URL(tipo === 'href=' ? pagina : ruta, 'http://x/'));
      assert.equal(url.origin, 'http://x', `${ruta} depende de otro sitio: ${e}`);
      assert.ok(!e.startsWith('/'), `${ruta} usa una ruta absoluta: ${e}`);
      assert.ok(rutas.includes(`.${url.pathname}`), `${ruta} → ${e}`);
      if (!url.pathname.endsWith('/')) assert.ok(existsSync(join(RAIZ, url.pathname)), e);
    }
  }
});
