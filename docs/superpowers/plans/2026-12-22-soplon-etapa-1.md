# La Previa + Soplón, etapa 1: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** portada y Soplón jugable con un solo celular, con mazo de 200 cartas, cartas propias y uso sin conexión.

**Architecture:** la lógica vive en módulos puros (`reglas.js`, `mazo.js`, `propias.js`) probados con Node. `partida.js` une reglas, guardado y reloj. Las pantallas son componentes Preact que solo leen el estado y despachan acciones. No hay compilación.

**Tech Stack:** módulos ES, Preact + htm (un archivo en `vendor/`), `node --test`, service worker propio.

**Spec:** [2026-12-22-la-previa-soplon-design.md](../specs/2026-12-22-la-previa-soplon-design.md)

## Global Constraints

- Sin compilación ni dependencias en tiempo de ejecución, salvo `vendor/preact-htm.js`.
- Rutas relativas siempre: se publica en `usuario.github.io/la-previa/`.
- Textos en español rioplatense. Nombre, cartas y estética propios; nada tomado de un juego existente.
- No mencionar el modo salas en la interfaz.
- `reglas.js` y `mazo.js` no leen reloj, azar, DOM ni almacenamiento: `ahora` y `semilla` llegan como datos.
- `localStorage` con prefijo `previa:` y cachés con prefijo `previa-`: el dominio lo comparten todos los repositorios de la cuenta.
- Safari de iPhone y Chrome de Android, últimos dos años. Vertical desde 320 px de ancho.
- **Sin commits ni repositorio** hasta que Agustín lo autorice al publicar. Cada tarea cierra con las pruebas en verde.

## Review Focus

1. El navegador se cierra de golpe en pleno turno, sin avisar: al volver, el turno está en pausa con el tiempo que faltaba (tarea 4).
2. Doble toque en "Adivinó" cuando ya apareció la carta siguiente: cuenta una sola (tarea 1).
3. Una carta propia igual a una del sitio ("messi" y "Lionel Messi" no, "Obelisco" y "obelisco" sí): no sale dos veces en la partida (tarea 2).
4. Nombre de 60 caracteres o una palabra larguísima: entra en la carta sin tapar botones a 320 px (tarea 5).
5. Almacenamiento bloqueado, lleno o con datos corruptos: el juego arranca igual y avisa que no puede guardar (tarea 4).

## Archivos

```
index.html, portada.js, juegos.js, manifest.webmanifest, sw.js, .nojekyll, .gitignore, package.json
compartido/  base.css  sitio.js  guardado.js  dispositivo.js  azar.js
juegos/soplon/  index.html  soplon.css  info.js  reglas.js  mazo.js  propias.js  cartas.js  partida.js  app.js
juegos/soplon/pantallas/  inicio.js  propias.js  turno.js  revision.js  puntajes.js
iconos/  vendor/  herramientas/version.mjs  tests/
```

---

### Task 1: Reglas

**Files:** Create `package.json`, `compartido/azar.js`, `juegos/soplon/reglas.js`. Test `tests/reglas.test.js`.

**Interfaces — Produces:**

- `azar.js`: `generador(semilla) -> () => [0,1)`; `mezclar(lista, semilla) -> lista nueva`.
- `crearPartida({equipos, segundos, cartas, semilla}) -> Estado`
- `aplicar(estado, accion) -> Estado` (la misma referencia si la acción no corresponde)
- `cartaActual(estado)`, `puedePasar(estado)`, `totales(estado) -> number[]`, `ganadores(estado) -> índices[]`
- `RONDAS`: tres `{nombre, regla, conProhibidas}`

```
Estado { version, fase: 'preparado'|'jugando'|'revision'|'entreRondas'|'fin',
  equipos: [{nombre, color}], segundos, cartas, ronda: 1..3, equipoActual,
  pendientes: ids[], puntos: number[equipo][3], turno }
turno { cola: ids[], pasadas: ids[], vistas: ids[], resultados: {id: 'adivinada'|'paso'|'falta'},
  empieza, termina, restante, pausado, desde,
  motivo: 'tiempo'|'cartas', revision: [{id, resultado, adivinada}] }
```

Acciones: `LISTO`, `ADIVINO`, `PASO`, `FALTA`, `PAUSA`, `REANUDAR`, `TIEMPO` (con `ahora`; las de carta además con `carta`), `CORREGIR {carta}`, `CONFIRMAR {semilla}`, `SEGUIR`.

La cuenta regresiva es estado: `LISTO` y `REANUDAR` fijan `empieza = ahora + 3000` y `termina = empieza + restante`. Antes de `empieza` no se aceptan toques de carta.

- [ ] **Step 1:** escribir las pruebas, una por comportamiento:
  - empieza con todas las cartas pendientes y un equipo elegido por la semilla
  - `LISTO` da 3 s de cuenta y después los segundos elegidos; un toque durante la cuenta no hace nada
  - adivinar suma al confirmar y saca la carta de la ronda
  - la pasada reaparece al agotarse la cola y nunca enseguida; con una sola carta `puedePasar` es `false`
  - la falta no reaparece en el turno y vuelve al mazo después
  - adivinar la última termina el turno con motivo `cartas`; solo faltas restantes también
  - `TIEMPO` antes de `termina` no hace nada; después lleva a revisión con la carta en juego como `enJuego`
  - un toque de carta con `ahora >= termina` cierra el turno sin sumar
  - segundo toque a menos de 400 ms de cambiar la carta: ignorado, aunque traiga el id nuevo
  - un toque con el id de otra carta: ignorado
  - pausar y reanudar conserva el tiempo restante, también si se pausa en la cuenta
  - `CORREGIR` alterna en los dos sentidos y cambia los puntos
  - `CONFIRMAR` pasa de equipo, de ronda (el equipo siguiente empieza) y a `fin` tras la tercera
  - empate: `ganadores` devuelve los dos
  - 200 partidas con acciones al azar: siempre terminan, y los puntos de cada ronda suman la cantidad de cartas
- [ ] **Step 2:** `node --test` → fallan por módulo inexistente.
- [ ] **Step 3:** implementar `azar.js` (mulberry32 + Fisher-Yates) y `reglas.js`.
- [ ] **Step 4:** `node --test` → todas pasan.

### Task 2: Armado del mazo y cartas propias

**Files:** Create `juegos/soplon/mazo.js`, `juegos/soplon/propias.js`. Test `tests/mazo.test.js`, `tests/propias.test.js`.

**Interfaces — Produces:**

- `normalizar(texto)` en `propias.js`: sin tildes, minúsculas, espacios colapsados
- `revisarOpciones({sitio, propias, categorias, modoPropias, cantidad}) -> {puede, disponibles, motivo}`
- `armarMazo({sitio, propias, usadas, categorias, modoPropias, cantidad, semilla}) -> {cartas, usadas}`; `modoPropias: 'no'|'mezcladas'|'solo'`
- `crearPropia({nombre, prohibidas}, existentes, id) -> {carta}|{error}`; carta `{id, nombre, categoria: 'nuestras', prohibidas}`
- `exportar(cartas) -> texto`; `importar(texto, existentes, nuevoId) -> {nuevas, repetidas, invalidas}`

Formato de intercambio, una carta por línea, fácil de escribir a mano: `Tío Carlos: asado, River, bigote`. Se corta en el último `:`; si el nombre tiene `:` se exporta con uno al final.

- [ ] **Step 1:** pruebas de mazo: respeta cantidad y categorías; `mezcladas` usa hasta la mitad de propias; `solo` exige 10 y juega con las que haya; prioriza no usadas y reinicia cuando no alcanzan; sin nombres repetidos entre propias y sitio; sin categorías no puede empezar salvo `solo`.
- [ ] **Step 2:** pruebas de propias: límites 60/30/3; nombre vacío y repetido dan error; exportar e importar devuelve lo mismo, incluso con `Misión: Imposible`; importar ignora encabezado, líneas vacías y viñetas; repetidas no se duplican.
- [ ] **Step 3:** `node --test` → fallan. Implementar. `node --test` → pasan.

### Task 3: Mazo del sitio

**Files:** Create `juegos/soplon/cartas.js`. Test `tests/cartas.test.js`.

**Interfaces — Produces:** `CATEGORIAS: [{id, nombre}]` con ids `famosos`, `personajes`, `pantalla`, `lugares`, `argento`; `CARTAS: [{id, nombre, categoria, prohibidas}]`, con id derivado del nombre para que reordenar no afecte las usadas.

- [ ] **Step 1:** pruebas: 200 cartas, 40 por categoría; ids y nombres normalizados únicos; exactamente 3 prohibidas de hasta 30 caracteres; ninguna prohibida es parte del nombre; nombres de hasta 60.
- [ ] **Step 2:** escribir las 200 cartas según los criterios del spec. `node --test` → pasan.

### Task 4: Guardado, dispositivo y partida

**Files:** Create `compartido/guardado.js`, `compartido/dispositivo.js`, `juegos/soplon/partida.js`. Test `tests/guardado.test.js`, `tests/partida.test.js`.

**Interfaces — Produces:**

- `crearGuardado(almacen) -> {leer(clave, porDefecto), guardar(clave, valor) -> boolean, borrar(clave)}`
- `dispositivo.js`: `prepararSonido()`, `sonar('bien'|'paso'|'falta'|'cuenta'|'fin')`, `vibrar(patron)`, `mantenerEncendida(si)`
- `crearControl({guardado, ahora, semilla}) -> {estado(), despachar(accion), empezar(config), latido(), cerrar(), alCambiar(fn), fallaGuardado()}`

- [ ] **Step 1:** pruebas con almacén y reloj falsos: datos corruptos dan el valor por defecto; un almacén que lanza error devuelve `false` y no rompe la partida; cada acción guarda; recuperar una partida `jugando` la deja en pausa con el tiempo del último latido; una de otra versión se descarta.
- [ ] **Step 2:** `node --test` → fallan. Implementar. → pasan.

### Task 5: Portada y pantallas

**Files:** Create `vendor/preact-htm.js`, `compartido/base.css`, `compartido/sitio.js`, `index.html`, `portada.js`, `juegos.js`, y el resto de `juegos/soplon/`. Test `tests/sitio.test.js`.

**Interfaces — Consumes:** todo lo anterior. **Produces:** `NOMBRE_SITIO` en `sitio.js`, `INFO` en `info.js`, `JUEGOS` en `juegos.js`.

- [ ] **Step 1:** extraer `preact/standalone.module.js` de `htm@3.1.1` (npm) a `vendor/preact-htm.js`, con sus licencias.
- [ ] **Step 2:** prueba: títulos de los HTML y del manifiesto coinciden con `NOMBRE_SITIO` e `INFO.nombre`; cada entrada de `JUEGOS` tiene su `index.html`.
- [ ] **Step 3:** portada y pantallas según los bocetos del spec: inicio (con "Seguir" o "Empezar otra"), cartas propias, pasar el celular, cuenta, carta, pausa sin carta visible, revisión, entre rondas y final.
- [ ] **Step 4:** en el navegador, a 375×812 y 320×568: partida completa; carta de 60 caracteres; recarga en pleno turno; pasar a segundo plano; consola sin errores.

### Task 6: Uso sin conexión e instalación

**Files:** Create `sw.js`, `manifest.webmanifest`, `iconos/`, `herramientas/version.mjs`, `.nojekyll`, `.gitignore`. Test `tests/sw.test.js`.

- [ ] **Step 1:** prueba: la lista de `sw.js` incluye todos los archivos publicables y su versión coincide con el contenido actual.
- [ ] **Step 2:** `version.mjs` (`npm run version`) recalcula lista y versión. El service worker responde primero desde la caché, no usa `skipWaiting` por su cuenta y borra solo cachés `previa-` viejas. La portada aplica la versión en espera.
- [ ] **Step 3:** en el navegador: cargar, apagar el servidor, recargar portada y juego, y jugar un turno.

### Task 7: Revisión y publicación

- [ ] **Step 1:** revisión independiente del código completo; corregir lo confirmado y volver a correr todo.
- [ ] **Step 2:** Agustín revisa el mazo.
- [ ] **Step 3:** con su sí explícito: crear el repositorio público `la-previa`, publicar desde `main` y comprobar la URL.
- [ ] **Step 4:** Agustín prueba en un celular real; corregir antes de compartir el link.
