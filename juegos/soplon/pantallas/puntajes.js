import { html } from '../../../vendor/preact-htm.js';
import { RONDAS, ganadores, totales } from '../reglas.js';

/** Equipos de mayor a menor, con los puntos de las rondas ya jugadas. */
function Tabla({ estado, rondas }) {
  const suma = totales(estado);
  const orden = estado.equipos.map((_, i) => i).sort((a, b) => suma[b] - suma[a]);
  return html`
    <table class="tabla">
      <thead>
        <tr>
          <th scope="col">Equipo</th>
          ${RONDAS.slice(0, rondas).map((r, i) => html`<th scope="col" key=${i}><abbr title=${`Ronda ${i + 1}: ${r.nombre}`}>R${i + 1}</abbr></th>`)}
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        ${orden.map((i) => html`
          <tr key=${i} class=${`color-${estado.equipos[i].color}`}>
            <th scope="row"><span>${estado.equipos[i].nombre}</span></th>
            ${estado.puntos[i].slice(0, rondas).map((p, r) => html`<td key=${r} class="numero">${p}</td>`)}
            <td class="numero tabla-total">${suma[i]}</td>
          </tr>`)}
      </tbody>
    </table>`;
}

export function EntreRondas({ control, estado, salir }) {
  const ronda = RONDAS[estado.ronda - 1];
  return html`
    <div class="columna">
      <div class="barra">
        <h1 class="titulo">Fin de la ronda ${estado.ronda - 1}</h1>
        <button type="button" class="boton-texto" onClick=${salir}>Salir</button>
      </div>
      <${Tabla} estado=${estado} rondas=${estado.ronda - 1} />
      <section class="proxima">
        <p class="tenue">Ronda ${estado.ronda}, con las mismas cartas</p>
        <h2 class="titulo">${ronda.nombre}</h2>
        <p>${ronda.regla}</p>
      </section>
      <div class="pie">
        <button type="button" class="boton" onClick=${() => control.despachar('SEGUIR')}>Seguir</button>
      </div>
    </div>`;
}

const juntar = (nombres) => (nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`);

export function Final({ estado, revancha, terminar }) {
  const primeros = ganadores(estado);
  const nombres = juntar(primeros.map((i) => estado.equipos[i].nombre));
  const color = primeros.length === 1 ? `color-${estado.equipos[primeros[0]].color}` : 'cartel-empate';
  return html`
    <div class="columna">
      <header class=${`podio ${color}`}>
        <p>${primeros.length === 1 ? 'Ganó' : 'Empate entre'}</p>
        <h1 class="titulo">${nombres}</h1>
      </header>
      <${Tabla} estado=${estado} rondas=${3} />
      <div class="pie pila">
        <button type="button" class="boton" onClick=${revancha}>Revancha</button>
        <button type="button" class="boton boton-segundo" onClick=${terminar}>Volver al inicio</button>
      </div>
    </div>`;
}
