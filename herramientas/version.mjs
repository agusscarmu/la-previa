// Actualiza en sw.js la lista de archivos del sitio y su versión.
// Uso: npm run version (después de cualquier cambio, antes de publicar).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = resolve(fileURLToPath(import.meta.url), '../..');
const CARPETAS = ['compartido', 'iconos', 'juegos', 'vendor'];
const SUELTOS = ['index.html', 'portada.css', 'portada.js', 'juegos.js', 'manifest.webmanifest'];

const recorrer = (carpeta) => readdirSync(carpeta, { withFileTypes: true }).flatMap((e) => {
  if (e.name.startsWith('.')) return [];
  return e.isDirectory() ? recorrer(join(carpeta, e.name)) : [join(carpeta, e.name)];
});

export function calcular() {
  const archivos = [...SUELTOS, ...CARPETAS.flatMap((c) => recorrer(join(RAIZ, c)).map((a) => relative(RAIZ, a)))].sort();
  // El propio sw.js cuenta, sin las dos líneas generadas.
  const sw = readFileSync(join(RAIZ, 'sw.js'), 'utf8').replace(/^const (VERSION|ARCHIVOS) = [^;]*;$/gm, '');
  const hash = createHash('sha256').update(sw);
  for (const a of archivos) hash.update(a).update(readFileSync(join(RAIZ, a)));
  // Las páginas también se piden por su carpeta: "./juegos/soplon/".
  const rutas = archivos.flatMap((a) => (a.endsWith('index.html') ? [`./${a.slice(0, -10)}`, `./${a}`] : [`./${a}`]));
  return { version: hash.digest('hex').slice(0, 12), rutas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { version, rutas } = calcular();
  const ruta = join(RAIZ, 'sw.js');
  const texto = readFileSync(ruta, 'utf8')
    .replace(/^const VERSION = [^;]*;$/m, `const VERSION = '${version}';`)
    .replace(/^const ARCHIVOS = [^;]*;$/m, `const ARCHIVOS = [\n${rutas.map((r) => `  '${r}',`).join('\n')}\n];`);
  writeFileSync(ruta, texto);
  console.log(`Versión ${version}, ${rutas.length} rutas.`);
}
