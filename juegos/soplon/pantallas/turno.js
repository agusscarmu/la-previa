import { html, useEffect, useState } from '../../../vendor/preact-htm.js';
import { prepararSonido, sonar } from '../../../compartido/dispositivo.js';
import { CATEGORIAS } from '../cartas.js';
import { RONDAS, cartaActual, puedePasar } from '../reglas.js';

export function PasarCelular({ control, estado, salir }) {
  const equipo = estado.equipos[estado.equipoActual];
  const sigue = estado.equipos[(estado.equipoActual + 1) % estado.equipos.length];
  const ronda = RONDAS[estado.ronda - 1];
  return html`
    <div class=${`fondo-equipo color-${equipo.color}`}>
      <div class="columna">
        <div class="barra">
          <p class="etiqueta">Ronda ${estado.ronda}: ${ronda.nombre}</p>
          <button type="button" class="boton-texto" onClick=${salir}>Salir</button>
        </div>
        <div class="medio">
          <p class="pasar">Pasale el celu a alguien de</p>
          <h1 class="nombre-equipo" style=${`--tam:${tamano(equipo.nombre)}`}>${equipo.nombre}</h1>
          <p class="regla">${ronda.regla}</p>
          <p class="control">
            Controla alguien de <strong>${sigue.nombre}</strong>, mirando la pantalla. Que sea quien da pistas después: así no adivina cartas que ya vio.
          </p>
        </div>
        ${control.fallaGuardado() && html`
          <p class="aviso" role="alert">El navegador no deja guardar: si cierran la página, se pierde la partida.</p>`}
        <p class="quedan numero">${estado.pendientes.length === 1 ? 'Queda 1 carta' : `Quedan ${estado.pendientes.length} cartas`}</p>
        <button type="button" class="boton" onClick=${() => { prepararSonido(); control.despachar('LISTO'); }}>Estoy listo</button>
      </div>
    </div>`;
}

export function Turno({ control, estado, salir }) {
  const ahora = useReloj(control);
  const { turno } = estado;
  const equipo = estado.equipos[estado.equipoActual];
  const enCuenta = !turno.pausado && ahora < turno.empieza;
  let contenido;
  if (turno.pausado) contenido = html`<${Pausa} control=${control} turno=${turno} salir=${salir} />`;
  else if (enCuenta) contenido = html`<${Cuenta} faltan=${Math.min(3, Math.ceil((turno.empieza - ahora) / 1000))} ronda=${RONDAS[estado.ronda - 1]} />`;
  else contenido = html`<${Jugada} control=${control} estado=${estado} ahora=${ahora} />`;
  return html`<div class=${`fondo-equipo color-${equipo.color}`}>${contenido}</div>`;
}

/** Hora actual, refrescada seguido. También cierra el turno cuando se acaba el tiempo. */
function useReloj(control) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    let ultimoLatido = 0;
    const id = setInterval(() => {
      const t = Date.now();
      if (control.despachar('TIEMPO')) return;
      if (t - ultimoLatido >= 1000) { control.latido(); ultimoLatido = t; }
      setAhora(t);
    }, 100);
    return () => clearInterval(id);
  }, [control]);
  // Después de una acción el valor guardado puede tener hasta 100 ms de atraso.
  return Math.max(ahora, Date.now());
}

function Cuenta({ faltan, ronda }) {
  useEffect(() => { sonar('cuenta'); }, [faltan]);
  return html`
    <div class="columna cuenta">
      <p class="etiqueta">${ronda.nombre}</p>
      <p class="cuenta-numero numero" key=${faltan}>${faltan}</p>
    </div>`;
}

function Pausa({ control, turno, salir }) {
  return html`
    <div class="columna">
      <div class="medio">
        <h1 class="titulo">En pausa</h1>
        <p class="regla">Quedan <span class="numero">${Math.ceil(turno.restante / 1000)}</span> segundos. La carta sigue siendo la misma.</p>
      </div>
      <div class="pila">
        <button type="button" class="boton" onClick=${() => { prepararSonido(); control.despachar('REANUDAR'); }}>Seguir</button>
        <button type="button" class="boton boton-segundo" onClick=${salir}>Salir</button>
      </div>
    </div>`;
}

function Jugada({ control, estado, ahora }) {
  const carta = cartaActual(estado);
  const { turno } = estado;
  const segundos = Math.max(0, Math.ceil((turno.termina - ahora) / 1000));
  const porcentaje = Math.max(0, Math.min(100, ((turno.termina - ahora) / (estado.segundos * 1000)) * 100));
  const conProhibidas = RONDAS[estado.ronda - 1].conProhibidas && carta.prohibidas.length > 0;
  const adivinadas = Object.values(turno.resultados).filter((r) => r === 'adivinada').length;
  const categoria = CATEGORIAS.find((c) => c.id === carta.categoria)?.nombre ?? 'Nuestras';

  const tocar = (tipo, sonido) => () => {
    if (control.despachar(tipo, { carta: carta.id }) && control.estado().fase === 'jugando') sonar(sonido);
  };

  return html`
    <div class="columna jugada">
      <div class="barra">
        <button type="button" class="redondo" aria-label="Pausa" onClick=${() => control.despachar('PAUSA')}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>
        </button>
        <p class="etiqueta numero" aria-live="polite">${adivinadas === 1 ? '1 adivinada' : `${adivinadas} adivinadas`}</p>
        <p class=${`reloj numero ${segundos <= 5 ? 'reloj-apurado' : ''}`} role="timer">${segundos}</p>
      </div>
      <div class="tiempo" aria-hidden="true"><div style=${`transform:scaleX(${porcentaje / 100})`}></div></div>

      <article class="carta" key=${carta.id}>
        <p class="carta-categoria">${categoria}</p>
        <h1 class="carta-nombre" style=${`--tam:${tamano(carta.nombre)}`}>${carta.nombre}</h1>
        ${conProhibidas
          ? html`<ul class="prohibidas" aria-label="Palabras prohibidas">${carta.prohibidas.map((p) => html`<li key=${p}>${p}</li>`)}</ul>`
          : html`<p class="carta-regla">${RONDAS[estado.ronda - 1].conProhibidas ? 'Sin palabras prohibidas' : 'Solo gestos'}</p>`}
      </article>

      <div class="acciones">
        <button type="button" class="boton boton-falta" onClick=${tocar('FALTA', 'falta')}>Falta</button>
        <button type="button" class="boton boton-segundo" disabled=${!puedePasar(estado)} onClick=${tocar('PASO', 'paso')}>Paso</button>
        <button type="button" class="boton boton-adivino" onClick=${tocar('ADIVINO', 'bien')}>Adivinó</button>
      </div>
      <p class="girar titulo">Poné el celu parado</p>
    </div>`;
}

/**
 * Tamaño de letra, en centésimas del ancho, para que el texto entre en la carta:
 * lo limitan la palabra más larga y el largo total.
 */
export function tamano(texto) {
  const palabra = Math.max(...texto.split(/\s+/).map((p) => p.length), 1);
  const porPalabra = 138 / palabra;
  const porLargo = 62 / Math.sqrt(texto.length);
  return Math.max(6.5, Math.min(17, porPalabra, porLargo)).toFixed(2);
}
