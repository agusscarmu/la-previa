import { html, useRef, useState } from '../../../vendor/preact-htm.js';
import { esIOS, estaInstalada } from '../../../compartido/sitio.js';
import { crearGuardia } from '../../../compartido/toques.js';
import { MAX_NOMBRE, MAX_PROHIBIDA, MAX_PROHIBIDAS, crearPropia, exportar, importar } from '../propias.js';

const ERRORES = {
  vacia: 'Falta el nombre.',
  larga: `El nombre puede tener hasta ${MAX_NOMBRE} letras.`,
  repetida: 'Esa carta ya está.',
  prohibidaLarga: `Cada palabra prohibida puede tener hasta ${MAX_PROHIBIDA} letras.`,
  muchasProhibidas: `Hasta ${MAX_PROHIBIDAS} palabras prohibidas.`,
};
const idNuevo = () => `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const VACIA = { id: null, nombre: '', prohibidas: ['', '', ''] };

export function CartasPropias({ propias, cambiar, falla }) {
  const [borrador, setBorrador] = useState(VACIA);
  const [error, setError] = useState('');
  const [porBorrar, setPorBorrar] = useState(null);
  const nombre = useRef(null);
  const guardia = useRef(null);
  guardia.current ??= crearGuardia();

  const guardar = (ev) => {
    ev.preventDefault();
    const { carta, error: motivo } = crearPropia(borrador, propias, borrador.id ?? idNuevo());
    if (motivo) { setError(ERRORES[motivo]); nombre.current.focus(); return; }
    cambiar((actuales) => (actuales.some((c) => c.id === carta.id)
      ? actuales.map((c) => (c.id === carta.id ? carta : c))
      : [carta, ...actuales]));
    setBorrador(VACIA);
    setError('');
    nombre.current.focus();
  };
  const editar = (c) => {
    setBorrador({ ...c, prohibidas: [0, 1, 2].map((i) => c.prohibidas[i] ?? '') });
    setError('');
    setPorBorrar(null);
    nombre.current.focus();
  };
  const borrar = (c) => {
    if (porBorrar !== c.id) { setPorBorrar(c.id); guardia.current.cambio(); return; }
    if (!guardia.current.permite()) return; // doble toque: todavía no leyó "¿Seguro?"
    cambiar((actuales) => actuales.filter((x) => x.id !== c.id));
    setPorBorrar(null);
    if (borrador.id === c.id) setBorrador(VACIA);
  };

  return html`
    <div class="columna">
      <a class="volver" href="#">Volver</a>
      <h1 class="titulo">Nuestras cartas</h1>
      <p class="tenue">Amigos, anécdotas, lo que solo entienden ustedes. Se guardan solo en este celular.</p>
      ${falla && html`<p class="aviso" role="alert">El navegador no deja guardar. Compartí las cartas antes de cerrar la página o se pierden.</p>`}

      <form class="formulario" onSubmit=${guardar}>
        <label>
          <span>Nombre</span>
          <input ref=${nombre} type="text" maxlength=${MAX_NOMBRE} autocomplete="off" value=${borrador.nombre}
            onInput=${(ev) => setBorrador({ ...borrador, nombre: ev.currentTarget.value })} />
        </label>
        <fieldset>
          <legend>Palabras prohibidas (opcional)</legend>
          ${borrador.prohibidas.map((p, i) => html`
            <input key=${i} type="text" aria-label=${`Palabra prohibida ${i + 1}`} maxlength=${MAX_PROHIBIDA} autocomplete="off" value=${p}
              onInput=${(ev) => { const valor = ev.currentTarget.value; setBorrador({ ...borrador, prohibidas: borrador.prohibidas.map((x, j) => (j === i ? valor : x)) }); }} />`)}
        </fieldset>
        ${error && html`<p class="aviso" role="alert">${error}</p>`}
        <button type="submit" class="boton">${borrador.id ? 'Guardar cambios' : 'Agregar carta'}</button>
        ${borrador.id && html`<button type="button" class="boton-texto" onClick=${() => { setBorrador(VACIA); setError(''); }}>Cancelar</button>`}
      </form>

      ${propias.length > 0 && html`
        <h2 class="subtitulo">${propias.length === 1 ? '1 carta' : `${propias.length} cartas`}</h2>
        <ul class="lista-propias">
          ${propias.map((c) => html`
            <li key=${c.id}>
              <button type="button" class="propia" onClick=${() => editar(c)}>
                <strong>${c.nombre}</strong>
                ${c.prohibidas.length > 0 && html`<span class="tenue">${c.prohibidas.join(', ')}</span>`}
              </button>
              <button type="button" class="boton-texto" aria-label=${`Borrar ${c.nombre}`} onClick=${() => borrar(c)}>
                ${porBorrar === c.id ? '¿Seguro?' : 'Borrar'}
              </button>
            </li>`)}
        </ul>`}

      <${Compartir} propias=${propias} cambiar=${cambiar} />
    </div>`;
}

function Compartir({ propias, cambiar }) {
  const [mensaje, setMensaje] = useState('');
  const [texto, setTexto] = useState('');

  const compartir = async () => {
    const lista = exportar(propias);
    if (navigator.share) {
      try { await navigator.share({ text: lista }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(lista);
      setMensaje('Lista copiada. Pegala en un chat o en una nota.');
    } catch {
      setTexto(lista);
      setMensaje('No se pudo copiar sola: copiá el texto de abajo.');
    }
  };
  const sumar = () => {
    const { nuevas, repetidas, invalidas } = importar(texto, propias, idNuevo);
    if (nuevas.length) cambiar((actuales) => [...nuevas, ...actuales]);
    const partes = [`Cartas nuevas: ${nuevas.length}.`];
    if (repetidas) partes.push(`Ya estaban: ${repetidas}.`);
    if (invalidas) partes.push(`No se pudieron leer: ${invalidas}.`);
    setMensaje(partes.join(' '));
    if (!invalidas) setTexto('');
  };

  return html`
    <section class="compartir">
      <h2 class="subtitulo">Pasarlas a otro celular</h2>
      ${esIOS() && !estaInstalada() && html`
        <p class="aviso">
          Safari puede borrar las cartas si pasan varios días sin entrar. Para no perderlas, compartilas en un chat o agregá el sitio a la pantalla de inicio (Compartir, "Agregar a inicio"). Ahí arranca vacío: pasá las cartas con Compartir y Pegar.
        </p>`}
      <button type="button" class="boton boton-segundo" disabled=${propias.length === 0} onClick=${compartir}>Compartir cartas</button>
      <label class="pegar">
        <span>Pegar cartas</span>
        <textarea rows="4" placeholder=${'Una por línea:\nTío Carlos: asado, River, bigote'} value=${texto}
          onInput=${(ev) => setTexto(ev.currentTarget.value)}></textarea>
      </label>
      <button type="button" class="boton boton-segundo" disabled=${!texto.trim()} onClick=${sumar}>Sumar cartas</button>
      <p role="status">${mensaje}</p>
    </section>`;
}
