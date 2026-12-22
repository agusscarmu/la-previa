import { html, render } from './vendor/preact-htm.js';
import { NOMBRE_SITIO, registrarSW } from './compartido/sitio.js';
import { JUEGOS } from './juegos.js';

function Portada() {
  return html`
    <div class="portada">
      <h1 class="portada-titulo">${NOMBRE_SITIO}</h1>
      <p class="portada-bajada">Juegos para pasar el rato con amigos.</p>
      <ul class="juegos">
        ${JUEGOS.map((j) => html`
          <li key=${j.id}>
            <a class="juego" href=${`juegos/${j.id}/`}>
              <span class="juego-nombre">${j.nombre}</span>
              <span>${j.bajada}</span>
              <span class="juego-jugadores">${j.jugadores}</span>
            </a>
          </li>`)}
      </ul>
      <p class="tenue">Más juegos pronto.</p>
    </div>`;
}

render(html`<${Portada} />`, document.getElementById('app'));
registrarSW('./');
