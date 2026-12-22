# La Previa

Juegos para pasar el rato con amigos. Es un sitio estático: no hay nada que compilar.

- **Probar en la computadora:** `python3 -m http.server 4173` y abrir <http://localhost:4173>. Con `?sw` al final se prueba también el uso sin conexión.
- **Pruebas:** `npm test`
- **Antes de publicar cualquier cambio:** `npm run version`. Sin eso, los celulares que ya abrieron el sitio siguen viendo la versión anterior; `npm test` avisa si falta.
- **Sumar un juego:** crear `juegos/<id>/` con su `index.html` y su `info.js`, y agregarlo en `juegos.js`.
- **Cartas de Soplón:** `juegos/soplon/cartas.js`, una por línea.

`vendor/preact-htm.js` incluye htm (Apache 2.0) y Preact (MIT).
