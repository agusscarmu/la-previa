// Uso sin conexión: guarda todos los archivos del sitio y responde primero con ellos.
// VERSION y ARCHIVOS los escribe `npm run version`; no editarlos a mano.
const VERSION = 'e8cb26e7d18b';
const ARCHIVOS = [
  './compartido/azar.js',
  './compartido/base.css',
  './compartido/dispositivo.js',
  './compartido/guardado.js',
  './compartido/sitio.js',
  './compartido/toques.js',
  './iconos/icono-180.png',
  './iconos/icono-192.png',
  './iconos/icono-512.png',
  './',
  './index.html',
  './juegos.js',
  './juegos/soplon/app.js',
  './juegos/soplon/cartas.js',
  './juegos/soplon/',
  './juegos/soplon/index.html',
  './juegos/soplon/info.js',
  './juegos/soplon/mazo.js',
  './juegos/soplon/opciones.js',
  './juegos/soplon/pantallas/inicio.js',
  './juegos/soplon/pantallas/propias.js',
  './juegos/soplon/pantallas/puntajes.js',
  './juegos/soplon/pantallas/revision.js',
  './juegos/soplon/pantallas/turno.js',
  './juegos/soplon/partida.js',
  './juegos/soplon/propias.js',
  './juegos/soplon/reglas.js',
  './juegos/soplon/soplon.css',
  './manifest.webmanifest',
  './portada.css',
  './portada.js',
  './vendor/preact-htm.js',
];

const CACHE = `previa-${VERSION}`;

self.addEventListener('install', (ev) => {
  // 'reload' evita guardar copias viejas de la caché común del navegador.
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))));
});

self.addEventListener('activate', (ev) => {
  // Solo las propias: el dominio lo comparten otros sitios de la cuenta.
  ev.waitUntil(caches.keys().then((claves) => Promise.all(
    claves.filter((k) => k.startsWith('previa-') && k !== CACHE).map((k) => caches.delete(k)),
  )));
});

// La versión nueva espera a que se cierre el sitio, salvo que la portada la pida.
self.addEventListener('message', (ev) => { if (ev.data === 'activar') self.skipWaiting(); });

self.addEventListener('fetch', (ev) => {
  const { request } = ev;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  ev.respondWith(caches.open(CACHE)
    .then((c) => c.match(request, { ignoreSearch: true }))
    .then((guardado) => guardado ?? fetch(request)));
});
