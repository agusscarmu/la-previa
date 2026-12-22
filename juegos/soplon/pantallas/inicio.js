import { html } from '../../../vendor/preact-htm.js';
import { CARTAS, CATEGORIAS } from '../cartas.js';
import { INFO } from '../info.js';
import { MINIMO_CARTAS, modoEfectivo, revisarOpciones } from '../mazo.js';
import { CANTIDADES, COLORES, MAX_EQUIPO, SEGUNDOS, nombreDeColor } from '../opciones.js';
import { totales } from '../reglas.js';

function Elegir({ titulo, valores, valor, elegir }) {
  return html`
    <fieldset class="elegir">
      <legend>${titulo}</legend>
      <div class="segmentos">
        ${valores.map(({ id, texto }) => html`
          <label key=${id} class="segmento">
            <input type="radio" name=${titulo} checked=${id === valor} onChange=${() => elegir(id)} />
            <span>${texto}</span>
          </label>`)}
      </div>
    </fieldset>`;
}

function Equipos({ equipos, cambiar }) {
  const libre = COLORES.find((c) => !equipos.some((e) => e.color === c.id));
  const editar = (color, nombre) => cambiar(equipos.map((e) => (e.color === color ? { ...e, nombre } : e)));
  return html`
    <fieldset class="elegir">
      <legend>Equipos</legend>
      <ul class="equipos">
        ${equipos.map((e) => html`
          <li key=${e.color} class=${`equipo color-${e.color}`}>
            <input
              type="text"
              aria-label=${`Nombre del equipo ${nombreDeColor(e.color)}`}
              placeholder=${nombreDeColor(e.color)}
              value=${e.nombre}
              maxlength=${MAX_EQUIPO}
              autocomplete="off"
              enterkeyhint="done"
              onInput=${(ev) => editar(e.color, ev.currentTarget.value)}
              onKeyDown=${(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }}
            />
            ${equipos.length > 2 && html`
              <button type="button" class="quitar" aria-label=${`Quitar equipo ${nombreDeColor(e.color)}`}
                onClick=${() => cambiar(equipos.filter((x) => x !== e))}>✕</button>`}
          </li>`)}
      </ul>
      ${libre && html`
        <button type="button" class="boton-texto" onClick=${() => cambiar([...equipos, { color: libre.id, nombre: '' }])}>
          Sumar equipo
        </button>`}
    </fieldset>`;
}

const AVISOS = {
  sinCategorias: () => 'Elegí al menos una categoría.',
  pocasPropias: (n) => `Para jugar solo con sus cartas hacen falta ${MINIMO_CARTAS}. ${n === 1 ? 'Hay 1' : `Hay ${n}`}.`,
};

export function Inicio({ opciones, propias, cambiar, empezar, volver }) {
  const eleccion = { ...opciones, sitio: CARTAS, propias };
  const revision = revisarOpciones(eleccion);
  const alternar = (id) => cambiar({
    categorias: opciones.categorias.includes(id)
      ? opciones.categorias.filter((c) => c !== id)
      : [...opciones.categorias, id],
  });
  const numeros = (lista) => lista.map((n) => ({ id: n, texto: n }));

  return html`
    <div class="columna inicio">
      <header>
        <div class="barra">
          <a class="volver" href="../../">Más juegos</a>
          ${volver && html`<button type="button" class="boton-texto" onClick=${volver}>Volver a la partida</button>`}
        </div>
        <h1 class="titulo marca">${INFO.nombre}</h1>
        <p class="tenue">Uno da pistas, su equipo adivina. Tres rondas con las mismas cartas: hablando, con una sola palabra y con mímica. No se puede pasar y, si erran, se termina el turno.</p>
      </header>

      <${Equipos} equipos=${opciones.equipos} cambiar=${(equipos) => cambiar({ equipos })} />
      <${Elegir} titulo="Cartas" valores=${numeros(CANTIDADES)} valor=${opciones.cantidad} elegir=${(cantidad) => cambiar({ cantidad })} />
      <${Elegir} titulo="Segundos por turno" valores=${numeros(SEGUNDOS)} valor=${opciones.segundos} elegir=${(segundos) => cambiar({ segundos })} />

      ${propias.length > 0 && html`
        <${Elegir}
          titulo="Nuestras cartas"
          valores=${[{ id: 'no', texto: 'No' }, { id: 'mezcladas', texto: 'Mezcladas' }, { id: 'solo', texto: 'Solo esas' }]}
          valor=${opciones.modoPropias}
          elegir=${(m) => cambiar({ modoPropias: m })}
        />`}
      <a class="boton-texto enlace-cartas" href="#cartas">
        ${propias.length ? `Editar nuestras cartas (${propias.length})` : 'Agregar cartas de ustedes'}
      </a>

      ${modoEfectivo(eleccion) !== 'solo' && html`
        <fieldset class="elegir">
          <legend>Categorías</legend>
          <div class="categorias">
            ${CATEGORIAS.map((c) => html`
              <label key=${c.id} class="categoria">
                <input type="checkbox" checked=${opciones.categorias.includes(c.id)} onChange=${() => alternar(c.id)} />
                <span>${c.nombre}</span>
              </label>`)}
          </div>
        </fieldset>`}

      <div class="pie">
        <p class="tenue" role="status">
          ${!revision.puede
            ? AVISOS[revision.motivo](propias.length)
            : revision.disponibles < opciones.cantidad ? `Se juega con ${revision.disponibles} cartas: no hay más.` : ''}
        </p>
        <button type="button" class="boton" disabled=${!revision.puede} onClick=${empezar}>Empezar</button>
      </div>
    </div>`;
}

export function PartidaPendiente({ estado, seguir, otra }) {
  const puntos = totales(estado);
  return html`
    <div class="columna centrada">
      <h1 class="titulo">Quedó una partida sin terminar</h1>
      <p class="tenue">Ronda ${estado.ronda} de 3</p>
      <ul class="resumen">
        ${estado.equipos.map((e, i) => html`
          <li key=${e.color} class=${`color-${e.color}`}><span>${e.nombre}</span><strong class="numero">${puntos[i]}</strong></li>`)}
      </ul>
      <button type="button" class="boton" onClick=${seguir}>Seguir</button>
      <button type="button" class="boton boton-segundo" onClick=${otra}>Empezar otra</button>
    </div>`;
}
