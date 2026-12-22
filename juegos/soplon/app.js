import { html, render, useEffect, useLayoutEffect, useState } from '../../vendor/preact-htm.js';
import { semillaNueva } from '../../compartido/azar.js';
import { mantenerEncendida, prepararSonido, sonar, vibrar } from '../../compartido/dispositivo.js';
import { almacenDelNavegador, crearGuardado } from '../../compartido/guardado.js';
import { registrarSW } from '../../compartido/sitio.js';
import { crearGuardia } from '../../compartido/toques.js';
import { CARTAS } from './cartas.js';
import { armarMazo, revisarOpciones } from './mazo.js';
import { CLAVE_PROPIAS, cambiarPropias, leerOpciones, leerPropias, nombreDeColor } from './opciones.js';
import { crearControl } from './partida.js';
import { Inicio, PartidaPendiente } from './pantallas/inicio.js';
import { CartasPropias } from './pantallas/propias.js';
import { EntreRondas, Final } from './pantallas/puntajes.js';
import { Revision } from './pantallas/revision.js';
import { PasarCelular, Turno } from './pantallas/turno.js';

const guardado = crearGuardado(almacenDelNavegador());
const control = crearControl({ guardado });

// Si no hay sonido o vibración, el cartel de la revisión alcanza para avisar.
let faseAnterior = control.estado()?.fase;
control.alCambiar(() => {
  const fase = control.estado()?.fase;
  if (faseAnterior === 'jugando' && fase === 'revision') {
    sonar(control.estado().turno.motivo === 'error' ? 'error' : 'fin');
    vibrar([300, 120, 500]);
  }
  faseAnterior = fase;
});

// Una llamada, bloquear la pantalla o cambiar de app ponen el turno en pausa.
const pausar = () => control.despachar('PAUSA');
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
addEventListener('pagehide', pausar);

const guardia = crearGuardia();
document.addEventListener('click', (ev) => {
  if (guardia.permite()) return;
  ev.preventDefault();
  ev.stopPropagation();
}, true);

const COLOR_NOCHE = '#17131f';
const propiasGuardadas = () => leerPropias(guardado.leer(CLAVE_PROPIAS, []));

function App() {
  const [, refrescar] = useState(0);
  const [ruta, setRuta] = useState(location.hash);
  const [opciones, setOpciones] = useState(() => leerOpciones(guardado.leer('soplon:opciones', null)));
  const [propias, setPropias] = useState(propiasGuardadas);
  const [fallaPropias, setFallaPropias] = useState(false);
  const estado = control.estado();
  // 'config': eligiendo opciones. 'pendiente': hay una sin terminar. 'mesa': jugando.
  const [lugar, setLugar] = useState(() => (!estado ? 'config' : estado.fase === 'fin' ? 'mesa' : 'pendiente'));

  useEffect(() => control.alCambiar(() => refrescar((n) => n + 1)), []);
  useEffect(() => {
    const alCambiar = () => { setRuta(location.hash); scrollTo(0, 0); };
    addEventListener('hashchange', alCambiar);
    return () => removeEventListener('hashchange', alCambiar);
  }, []);

  // Las cartas propias pueden cambiar en otra pestaña del mismo celular.
  useEffect(() => {
    const alCambiar = (ev) => { if (ev.key?.endsWith(CLAVE_PROPIAS)) setPropias(propiasGuardadas()); };
    addEventListener('storage', alCambiar);
    return () => removeEventListener('storage', alCambiar);
  }, []);
  useLayoutEffect(() => { guardia.cambio(); }, [lugar, ruta, estado?.fase, estado?.turno?.pausado]);

  const enMesa = lugar === 'mesa' && estado !== null;
  const corriendo = enMesa && estado.fase === 'jugando' && !estado.turno.pausado;
  useEffect(() => { mantenerEncendida(corriendo); }, [corriendo]);

  const conColor = enMesa && ['preparado', 'jugando', 'revision'].includes(estado.fase);
  const color = conColor ? estado.equipos[estado.equipoActual].color : null;
  useEffect(() => {
    const valor = color ? getComputedStyle(document.documentElement).getPropertyValue(`--${color}`).trim() : COLOR_NOCHE;
    document.querySelector('meta[name=theme-color]').content = valor;
    document.documentElement.style.background = valor;
  }, [color]);
  useEffect(() => { scrollTo(0, 0); }, [lugar, estado?.fase]);

  const cambiarOpciones = (cambios) => setOpciones((previas) => ({ ...previas, ...cambios }));
  useEffect(() => { guardado.guardar('soplon:opciones', opciones); }, [opciones]);
  const editarPropias = (cambio) => {
    const { propias: nuevas, falla } = cambiarPropias(guardado, propias, cambio);
    setPropias(nuevas);
    setFallaPropias(falla);
  };

  const empezar = (equipos) => {
    prepararSonido();
    const usadas = guardado.leer('soplon:usadas', []);
    const eleccion = { ...opciones, sitio: CARTAS, propias };
    // La revancha usa las opciones de antes, que pueden haber dejado de alcanzar.
    if (!revisarOpciones(eleccion).puede) { control.cerrar(); setLugar('config'); return; }
    const mazo = armarMazo({ ...eleccion, usadas: Array.isArray(usadas) ? usadas : [], semilla: semillaNueva() });
    guardado.guardar('soplon:usadas', mazo.usadas);
    control.empezar({ equipos, segundos: opciones.segundos, cartas: mazo.cartas });
    setLugar('mesa');
  };
  const equiposElegidos = () => opciones.equipos.map((e) => ({
    color: e.color, nombre: e.nombre.trim() || nombreDeColor(e.color),
  }));

  if (enMesa) {
    const salir = () => setLugar('pendiente');
    const pantallas = { preparado: PasarCelular, jugando: Turno, revision: Revision, entreRondas: EntreRondas, fin: Final };
    return html`<${pantallas[estado.fase]}
      key=${estado.fase}
      control=${control}
      estado=${estado}
      salir=${salir}
      revancha=${() => empezar(estado.equipos)}
      terminar=${() => { control.cerrar(); setLugar('config'); }}
    />`;
  }
  if (ruta === '#cartas') {
    return html`<${CartasPropias} propias=${propias} cambiar=${editarPropias} falla=${fallaPropias} />`;
  }
  if (lugar === 'pendiente' && estado) {
    return html`<${PartidaPendiente}
      estado=${estado}
      seguir=${() => { prepararSonido(); setLugar('mesa'); }}
      otra=${() => setLugar('config')}
    />`;
  }
  return html`<${Inicio}
    opciones=${opciones}
    propias=${propias}
    cambiar=${cambiarOpciones}
    empezar=${() => empezar(equiposElegidos())}
    volver=${estado ? () => setLugar('mesa') : null}
  />`;
}

render(html`<${App} />`, document.getElementById('app'));
registrarSW('../../', () => control.estado() === null && location.hash !== '#cartas');
