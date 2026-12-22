import { html, useEffect, useState } from '../../../vendor/preact-htm.js';
import { prepararSonido } from '../../../compartido/dispositivo.js';
import { cartaPorId } from '../reglas.js';

const DETALLE = { erro: 'Erraron', enJuego: 'Estaba en juego', adivinada: 'No vale' };
const CARTEL = { tiempo: '¡Tiempo!', error: '¡Erraron!', cartas: '¡No quedan cartas!' };
const MS_CARTEL = 1100;

export function Revision({ control, estado }) {
  // El cartel tapa la lista un momento: avisa sin depender del sonido
  // y absorbe los toques que venían de los botones del turno.
  const [cartel, setCartel] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setCartel(false), MS_CARTEL);
    return () => clearTimeout(id);
  }, []);

  const { revision, motivo } = estado.turno;
  const equipo = estado.equipos[estado.equipoActual];
  const suma = revision.filter((r) => r.adivinada).length;
  if (cartel) {
    return html`
      <div class=${`cartel color-${equipo.color}`} role="alert">
        <p>${CARTEL[motivo]}</p>
      </div>`;
  }
  return html`
    <div class=${`fondo-equipo color-${equipo.color}`}>
      <div class="columna">
        <h1 class="titulo">¿Está bien?</h1>
        <p class="regla">Tocá una carta para corregirla.</p>
        <ul class="revision">
          ${revision.map((r) => html`
            <li key=${r.id}>
              <button type="button" role="checkbox" aria-checked=${String(r.adivinada)}
                class=${`renglon ${r.adivinada ? 'renglon-si' : ''}`}
                onClick=${() => control.despachar('CORREGIR', { carta: r.id })}>
                <span class="renglon-marca" aria-hidden="true">${r.adivinada ? '✓' : '✕'}</span>
                <span class="renglon-nombre">${cartaPorId(estado, r.id).nombre}</span>
                ${!r.adivinada && html`<span class="renglon-detalle">${DETALLE[r.resultado]}</span>`}
              </button>
            </li>`)}
        </ul>
        ${motivo === 'error' && html`
          <button type="button" class="boton-texto" onClick=${() => { prepararSonido(); control.despachar('DESHACER'); }}>
            Lo toqué sin querer: seguir el turno
          </button>`}
        <div class="pie">
          <p class="suma">${equipo.nombre} suma <strong class="numero">${suma}</strong></p>
          <button type="button" class="boton" onClick=${() => control.despachar('CONFIRMAR')}>Confirmar</button>
        </div>
      </div>
    </div>`;
}
