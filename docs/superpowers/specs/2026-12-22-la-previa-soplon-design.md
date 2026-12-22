# La Previa + Soplón: diseño

Fecha: 2026-12-22. Estado: aprobado. Etapa 1 construida; etapa 2 (salas) pendiente.

**Cambios de reglas pedidos por Agustín después de la primera versión:** una sola palabra prohibida por carta, no se puede pasar, y errar termina el turno.

Lo marcado con **[P]** es propuesta de Claude, no algo que Agustín haya pedido o decidido. Se puede cambiar.

## Intención

Agustín quiere una página en GitHub Pages con varios juegos para previas o para pasar el rato con amigos. El primero es un juego de fiesta por equipos: dar pistas para que tu equipo adivine cartas contrarreloj.

Se juega en una reunión, con ruido, poca luz, mala señal y gente que no quiere leer instrucciones. Funciona bien si alguien abre el link y en menos de un minuto están jugando.

**Nombres provisorios [P]:** el sitio se llama "La Previa" y el juego "Soplón" (el que da las pistas "sopla"). Cada nombre se define en un solo lugar del código, para poder cambiarlo fácil.

## Objetivos

1. Portada con los juegos disponibles, a la que se le puedan sumar otros sin tocar los existentes.
2. Soplón jugable de dos maneras, a elección al empezar: **Un celular** (se va pasando) y **Cada uno con el suyo** (salas con código, sincronizadas con Firebase).
3. Mazo propio en español rioplatense, más cartas que agrega el grupo.
4. Costo cero.

## Fuera de alcance

- Ronda relámpago. Se define después de probar las tres rondas.
- Cuentas de usuario, historial entre partidas, rankings.
- Protección contra trampas: en salas, alguien con conocimientos técnicos podría ver la carta desde el navegador. Entre amigos se acepta.
- Jugar a distancia. En salas se asume que están todos en el mismo lugar; no hay chat, audio ni video.
- Reglas para tomar, y mazo "picante". **[P]**
- Otros juegos. Cada uno tendrá su propio diseño.

## Qué lo haría fracasar aunque funcione

- Que se pierda la partida porque se bloqueó el celular o entró una llamada.
- Que el que da pistas toque el botón equivocado y no se pueda corregir.
- Que haga falta señal para jugar con un solo celular.
- Que parezca una copia de un juego comercial. El nombre, las cartas, los textos y la estética son propios; no se toma material de ningún juego existente.

## Enfoques considerados

**Sincronización (eligió Agustín: Firebase).**

| Opción | Por qué sí / por qué no |
|---|---|
| **Firebase Realtime Database** | Elegida. El plan gratuito Spark permite 100 conexiones simultáneas y unos 10 GB de descarga por mes. Requiere que Agustín cree el proyecto. |
| Supabase | Se pausa tras una semana sin uso, que es lo normal entre previas. |
| PeerJS (conexión directa) | Puede fallar con datos móviles sin un servidor intermediario. |

**Cómo se construye la página [P].**

| Opción | Por qué sí / por qué no |
|---|---|
| **Módulos JS sin compilación, con Preact + htm** | Elegida. Se publica con un push. Sin dependencias que envejezcan. Preact escapa los textos que escribe la gente (nombres, cartas) y actualiza la pantalla sin parpadeos. |
| Vite + TypeScript + React | Más ayuda al programar, a cambio de compilación, GitHub Actions y dependencias que mantener. Demasiado para esto. |
| HTML y JS puro | Aún más simple, pero el modo salas exige actualizar pantallas a mano y es fácil meter errores o texto sin escapar. |

## Entregas

**Etapa 1:** portada + Soplón con un celular + mazo inicial + cartas propias + funcionamiento sin conexión. Se prueba y se publica (ver el orden en Publicación).

**Etapa 2:** modo salas con Firebase, sobre las mismas reglas.

En la etapa 1 no se muestra el modo salas, ni siquiera deshabilitado.

## Reglas de Soplón

### Preparación

- De 2 a 4 equipos, con nombre y color por defecto; el nombre se puede editar.
- Cartas por partida: 20, **30** o 40. Segundos por turno: 30, **45** o 60. En negrita, el valor por defecto. **[P]**
- Categorías del sitio que entran al mazo: todas activas por defecto, con al menos una obligatoria (salvo en "Solo nuestras").
- "Nuestras cartas", visible si hay cartas propias **[P]**:
  - **No:** solo el mazo del sitio.
  - **Mezcladas** (por defecto): las propias, elegidas al azar, ocupan hasta la mitad del mazo; el resto es del sitio.
  - **Solo nuestras:** requiere al menos 10. Si no llegan a la cantidad pedida, se juega con las que haya y se avisa.
- Empieza un equipo al azar.

### Rondas

Las mismas cartas se usan en las tres rondas, mezcladas de nuevo en cada una.

| Ronda | Cómo se dan las pistas |
|---|---|
| 1. Hablá | Lo que quieras, sin decir ninguna parte del nombre, derivados, traducciones, ni la palabra prohibida |
| 2. Una palabra | Una sola palabra por carta, con la misma prohibición |
| 3. Mímica | Sin hablar ni hacer sonidos |

La palabra prohibida se muestra en las rondas 1 y 2, no en la 3.

### Turno

1. Pantalla "Pasale el celu a alguien de [equipo]", con la regla de la ronda en una línea y el botón "Estoy listo". También indica quién controla: alguien del equipo que sigue, mirando la pantalla por encima del hombro. **[P]** Conviene que esa persona sea la próxima en dar pistas: así, la carta sin adivinar que vio no le da ventaja a su equipo.
2. Cuenta regresiva de 3 segundos.
3. Se muestra una carta y arranca el tiempo. Dos acciones:
   - **Adivinó:** 1 punto. La carta sale del mazo de esta ronda y aparece la siguiente.
   - **Erró** (dijeron otra cosa, o la palabra prohibida): termina el turno. Las adivinadas hasta ahí valen y la carta vuelve al mazo.

   No se puede pasar.
4. El turno termina cuando se acaba el tiempo, cuando erran o cuando no quedan cartas.
5. Pantalla de revisión: lista de las cartas del turno, incluida la última, cada una con su resultado. Tocar una alterna entre "adivinada" y "no adivinada". Si terminó por error, "Lo toqué sin querer" retoma el turno con la misma carta y el tiempo que quedaba. **[P]** Al confirmar se suman los puntos y las no adivinadas vuelven al mazo, que se mezcla.
6. Pasa al siguiente equipo, siempre en el mismo orden.

### Fin de ronda y de partida

- La ronda termina al confirmar un turno sin cartas restantes. El tiempo que sobró se pierde. La ronda siguiente la empieza el equipo que sigue en el orden.
- Entre rondas se ve la tabla de puntos y la regla de la próxima.
- Al terminar la tercera gana quien tenga más puntos. Si hay empate, comparten la victoria.
- En el final: tabla con puntos por ronda, "Revancha" (mismos equipos y opciones, cartas distintas mientras alcancen) y "Volver al inicio".

## Cartas

Cada carta tiene: identificador, nombre, categoría y una palabra prohibida.

**Mazo del sitio [P]:** 200 cartas, escritas desde cero, 40 por categoría:

1. Famosos (figuras públicas, argentinas y del mundo)
2. Personajes de ficción
3. Pelis, series y música
4. Lugares
5. Bien argento (comidas, costumbres, objetos, frases)

Criterios: que un grupo de argentinos de 20 a 35 años conozca la mayoría; que se pueda hacer con mímica; datos neutros sobre personas reales, sin burlas; sin cartas repetidas ni casi iguales. Agustín revisa el listado antes de publicar.

**Cartas propias:** pantalla para agregar, editar y borrar. Solo el nombre es obligatorio (hasta 60 caracteres); la prohibida es opcional (hasta 30). Se guardan **solo en ese celular**. No van al repositorio, porque es público y ahí puede haber nombres de amigos o chistes internos.

**Copia de las cartas propias [P]:** Safari borra los datos de un sitio tras 7 días de uso del navegador sin entrar a él, y entre previas eso es normal. Por eso:

- "Compartir cartas" genera un texto para mandar por WhatsApp o guardar, y "Pegar cartas" las recupera o las suma en otro celular, sin duplicar las que ya están.
- El sitio se puede agregar a la pantalla de inicio, donde ese borrado no se aplica. La pantalla de cartas propias lo sugiere en iPhone, y aclara que la app instalada no comparte datos con Safari: hay que pasar las cartas con "Compartir" y "Pegar".

Para evitar repeticiones, el celular recuerda las cartas del sitio ya usadas y prioriza las que no salieron. Cuando no alcanzan, empieza de nuevo.

## Pantallas (un celular)

```
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ LA PREVIA        │  │ SOPLÓN           │  │ Ronda 1 · Hablá  │
│                  │  │                  │  │                  │
│ ┌──────────────┐ │  │ Equipos    [+]   │  │ Pasale el celu a │
│ │ Soplón       │ │  │ ● Rojo           │  │ alguien de       │
│ │ Pistas contra│ │  │ ● Azul           │  │                  │
│ │ reloj · 4+   │ │  │ Cartas  20 30 40 │  │      ROJO        │
│ └──────────────┘ │  │ Tiempo  30 45 60 │  │                  │
│                  │  │ Categorías  ...  │  │ No digas el nombre│
│ Más juegos       │  │ Nuestras cartas  │  │ ni la prohibida  │
│ pronto           │  │ [   Empezar    ] │  │ [ Estoy listo  ] │
└──────────────────┘  └──────────────────┘  └──────────────────┘
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ ⏸          0:32  │  │ ¿Está bien?      │  │ Fin de ronda 1   │
│ BIEN ARGENTO     │  │                  │  │                  │
│                  │  │ ✓ Obelisco       │  │ Rojo         16  │
│  FERNET CON COCA │  │ ✓ Mate           │  │ Azul         14  │
│                  │  │ ✗ Truco (erraron)│  │                  │
│ No digas         │  │                  │  │ Ahora: una sola  │
│ CÓRDOBA          │  │ Lo toqué sin     │  │ palabra          │
│ [     Erró     ] │  │ querer: seguir   │  │                  │
│                  │  │ Suma 2           │  │                  │
│ [   ADIVINÓ    ] │  │ [  Confirmar   ] │  │ [   Seguir     ] │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

**Estética [P]:** fondo oscuro, letras grandes, un color por equipo que tiñe su turno. "Adivinó" es el botón más grande y queda al alcance del pulgar; "Erró" va separado para no tocarlo sin querer. Diseñado para celular en vertical; en pantallas grandes se centra en una columna. El color nunca es la única señal: siempre va con texto o ícono.

## Comportamiento que no puede fallar

- **Se guarda solo:** el estado se guarda en el celular después de cada acción. Al volver a abrir el juego con una partida sin terminar ofrece "Seguir" o "Empezar otra".
- **Interrupciones (un celular):** si la página pasa a segundo plano o se recarga durante un turno, el turno queda en pausa con el tiempo que faltaba. En pausa no se ve la carta. También hay botón de pausa.
- **Pantalla encendida** durante el turno, si el navegador lo permite.
- **Fin del tiempo:** sonido, vibración si está disponible y cambio visual de pantalla completa. Lo visual siempre funciona, aunque el celular esté en silencio. Los toques se ignoran durante el primer segundo de la revisión, para no cambiar algo por inercia.
- **Doble toque:** dos toques seguidos en "Adivinó" no cuentan dos cartas.
- **Sin conexión:** después de la primera visita, la portada y el modo de un celular funcionan sin internet. En iPhone, si el sitio no está en la pantalla de inicio, el mismo borrado de los 7 días obliga a abrirlo una vez con señal. Una versión nueva se aplica al volver a abrir la página, nunca en medio de una partida.
- **Navegadores:** Safari en iPhone y Chrome en Android, versiones de los últimos dos años.

## Modo salas (etapa 2)

### Flujo

1. Alguien elige "Cada uno con el suyo", escribe su nombre y crea la sala. Recibe un código de 4 letras (sin letras confundibles) y un botón para compartir el link.
2. El resto abre el link o escribe el código, pone su nombre y elige equipo.
3. Quien creó la sala define las opciones y empieza. Hacen falta al menos 2 equipos con 2 personas cada uno.
4. Quien da las pistas rota en cada equipo, por orden de llegada.
5. En cada turno hay un **juez**: la persona del equipo siguiente a la que le toca dar pistas en el próximo turno. **[P]** Es el único rival que ve las cartas. Como después las da en vez de adivinarlas, haberlas visto no le da ventaja a su equipo.

### Qué ve cada uno durante el turno

| Quién | Ve | Puede |
|---|---|---|
| Quien da pistas | Carta, prohibida, tiempo | Adivinó, Erró, Pausa |
| Juez | Carta, prohibida, tiempo | Erró |
| Los demás | Tiempo, puntaje, regla de la ronda | Nada |

Al terminar el turno, quien dio las pistas ve la revisión completa, la corrige y la confirma. El juez la ve sin poder tocarla. Los demás ven solo las adivinadas y cuántas quedaron sin adivinar.

"Seguir", entre rondas, lo puede tocar cualquiera. "Revancha" también: vuelve a la sala de espera con los mismos equipos y opciones, para poder cambiarlos o sumar cartas antes de empezar otra vez.

### Cartas propias en salas

Mientras esperan, cada persona puede sumar cartas para esa partida; el resto solo ve cuántas hay. Cualquiera puede sumar además las que tiene guardadas en su celular. Entran todas las cargadas, hasta completar el mazo; si sobran, se eligen al azar y las que no se usaron quedan para la revancha. El resto se completa con el mazo del sitio. Todas se borran con la sala.

### Problemas de conexión

- Si alguien se desconecta, vuelve a entrar por el mismo link y recupera su lugar.
- Si se desconecta quien da las pistas **[P]**:
  - antes de "Estoy listo", le toca al siguiente conectado de su equipo;
  - con el turno en marcha, el tiempo sigue. A los 5 segundos aparece para todos "Cerrar turno", que lleva a la revisión. Las adivinadas valen;
  - en la revisión, la corrige y confirma el juez. Si tampoco está, cualquiera.
- Si se desconecta el juez, lo reemplaza el siguiente conectado de su equipo, que también pasa a ser el próximo en dar pistas.
- Si un equipo se queda sin nadie conectado, cualquiera puede saltear su turno.
- Si se desconecta quien creó la sala, en cualquier momento, el rol pasa a la persona conectada que llegó primero.
- Se puede entrar con la partida empezada; la persona se suma al equipo que elija.
- Sin conexión, el celular muestra "Reconectando…" y no acepta toques.
- En salas no hay pausa automática por pasar a segundo plano: el tiempo sigue para todos.

### Sincronización

- Las reglas son las mismas de la etapa 1. Cada acción se aplica sobre el estado de la sala con una transacción de Firebase, así dos toques simultáneos no se pisan. No hay un celular "servidor" del que dependa la partida.
- Las acciones sobre una carta indican de cuál se trata, y se ignoran si ya no es la que está en juego.
- El fin del turno es una hora absoluta, corregida con el reloj del servidor. Lo cierra el celular de quien da las pistas; si no lo hizo a los 2 segundos, lo cierra cualquier otro. Cerrar dos veces no tiene efecto.
- El estado se guarda como texto JSON, porque Firebase descarta las listas vacías.

### Seguridad y límites

- Ingreso anónimo automático: nadie crea cuenta.
- Las reglas de la base exigen ese ingreso, no permiten listar salas, solo dejan modificar la partida a quien está en ella y limitan el tamaño de los datos.
- La configuración web de Firebase queda visible en el repositorio. Es así por diseño: lo que protege son las reglas.
- La sala se borra cuando la última persona toca "Salir". Bloquear el celular o perder señal no cuenta como salir.
- Las salas abandonadas vencen a las 24 horas: desde ahí las reglas no dejan leerlas. El plan gratuito no ejecuta tareas programadas, así que el borrado lo hace la app cada vez que alguien crea una sala nueva. Hasta entonces, el contenido queda en el proyecto de Firebase de Agustín, visible solo para quien lo administra.
- Para ese borrado hace falta una lista de vencimientos que solo permita consultar los ya vencidos. Se comprueba al empezar la etapa 2 que las reglas de Firebase lo permitan; si no, se busca otra forma de limpieza y se le avisa a Agustín.
- El plan Spark no tiene tarjeta asociada: si se excede el límite, el servicio se corta y no cobra. El modo de un celular sigue funcionando.

**Lo que hace Agustín:** crear el proyecto de Firebase en el plan Spark, activar Realtime Database y el ingreso anónimo, y pasar la configuración web. Se le da una guía paso a paso.

## Organización del código

```
index.html                portada
juegos.js                 lista de juegos que muestra la portada
compartido/               estilos base, guardado, sonido, pantalla encendida, salas
juegos/soplon/
  index.html
  reglas.js               lógica pura del juego
  cartas.js               mazo del sitio
  pantallas/
vendor/                   Preact + htm
sw.js                     funcionamiento sin conexión
manifest.webmanifest      para agregarlo a la pantalla de inicio
tests/
```

- `reglas.js` recibe un estado y una acción y devuelve un estado nuevo. No toca pantalla, guardado, red, reloj ni azar: la hora y la semilla para mezclar llegan en la acción. Así sirve para los dos modos y se prueba sola.
- Sumar un juego es crear su carpeta y agregar una entrada en `juegos.js`.
- Las rutas son relativas, porque GitHub Pages publica en una subcarpeta (`usuario.github.io/repo/`).
- Firebase se carga solo al entrar al modo salas.

**Descarga necesaria:** un archivo de Preact + htm (unos 12 KB, desde npm), que queda guardado en `vendor/`.

## Pruebas

- **Reglas:** pruebas automáticas con el probador de Node (v22, ya instalado), sin dependencias. Cubren error, retomar el turno, mazo agotado, última carta, corrección en la revisión, cambio de ronda, empate, doble toque y pausa.
- **Mazo:** prueba automática de cantidad, repetidas y largo de los textos.
- **Pantallas:** partida completa en el navegador con tamaño de celular, incluyendo recarga en medio de un turno y uso sin conexión.
- **Salas (etapa 2):** partida con al menos 4 pestañas en 2 equipos, con desconexión de quien da pistas. Las reglas de seguridad se prueban contra accesos no permitidos.
- Antes de darlo por terminado, Agustín lo prueba en un iPhone o Android real, ya publicado: el uso sin conexión y la pantalla encendida exigen HTTPS, y el sonido y la vibración no se comprueban bien en la computadora.

## Publicación

Repositorio público `la-previa` **[P]** en la cuenta de GitHub de Agustín, publicado desde la rama `main`. Quedaría en `https://agusscarmu.github.io/la-previa/`. Tanto el código como este documento serían visibles para cualquiera. Crear el repositorio y publicarlo requiere un sí explícito de Agustín en ese momento.

Orden: pruebas en la computadora, revisión del mazo por Agustín, publicación con su sí, prueba en un celular real, correcciones, y recién ahí se comparte el link con amigos.

## Queda a criterio de quien construya

Paleta y tipografía exactas, animaciones, sonidos, textos menores, forma del estado interno, algoritmo de mezcla, estrategia de caché, estructura exacta de los datos en Firebase y división en archivos dentro de `pantallas/` y `compartido/`.
