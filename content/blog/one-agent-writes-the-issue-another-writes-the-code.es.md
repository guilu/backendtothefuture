---
title: "Un agente escribe la issue y otro escribe el código"
date: "2026-12-13"
description: "Semana del 7 al 13 de diciembre. Con Orca abriendo sesiones de Claude, Antigravity y Codex, un agente descubrió que la lista de la compra de Forma no leía la dieta, partió el arreglo en issues y revisó lo que otros agentes implementaban: 21 PRs en seis días. Y en Skynet ya se puede elegir con qué modelo hablas."
tags: ["weekly", "ai-agents", "forma", "orca", "skynet", "flyway", "homelab"]
thumb: "/blog/one-agent-writes-the-issue-another-writes-the-code-thumb.webp"
cover: "/blog/one-agent-writes-the-issue-another-writes-the-code-cover.webp"
ogImage: "/blog/one-agent-writes-the-issue-another-writes-the-code-og.jpg"
---

## Lo que nos propusimos

Esta semana cambió la herramienta antes que el código. Hasta ahora cada
agente vivía en su sitio: Claude en sus hilos de la nube, Antigravity en su
IDE, Codex por su lado. Esta semana casi todo pasó por **Orca**, que abre
sesiones de **Claude Code**, **Antigravity** (Gemini) y **Codex** sobre el
mismo repositorio, cada una en su propio worktree, en el servidor de casa.

Había tres frentes:

- **Forma**, la app de nutrición y entreno, tenía dos piezas a medias: un
  diario de lo que comes, editable por fecha, y la **lista de la compra**
  generada a partir del plan de dieta.
- **Skynet**, el orquestador de agentes, tenía que terminar algo que se
  quedó planteado la semana pasada: **elegir con qué modelo y con qué
  proveedor hablas** en cada conversación del chat.
- Y dos cosas más pequeñas: un modelo 3D del piso nuevo a partir del plano
  (**Casa Nueva**) y el diagrama del **homelab**.

Lo que no esperábamos era que la semana acabara siendo sobre un reparto de
papeles: **un agente que lee, piensa y escribe las issues, y otros que las
implementan**.

## Los problemas que nos encontramos

### Tres agentes, una sola base de datos

El lunes por la mañana había tres agentes trabajando en Forma a la vez.
Codex cerraba el diario editable. Antigravity llevaba la lista de la compra.
Y Claude Code, en esa misma rama, cambiaba el icono de Nutrición (descartó
la zanahoria y media frutería antes de que ganara la manzana) y rehacía las
tarjetas de las comidas del día.

A mediodía, Diego:

> al desplegar esta PR 300, en paralelo a la 301 (de otro worktree) hace
> que las migraciones de flyway no funcionen.

Los worktrees separan el código, pero **no la base de datos**. Cada rama
traía su migración nueva, y las dos se desplegaban por webhook contra el
mismo entorno de prepro. Hermes, el agente que opera los despliegues,
encontró ese mismo día el síntoma: un backend que se reiniciaba porque
Flyway veía en la base una migración que no estaba en la imagen. No hubo
`flyway repair` para tapar la discrepancia: se fusionó la del diario, la
otra rama se puso al día con `main` y se volvió a desplegar.

### Una lista de la compra que no leía la dieta

El martes por la tarde Diego abrió una sesión de Claude Code en Orca con
una duda:

> no estoy seguro de que se esté mostrando relacionado la lista de la
> compra de la semana con los platos que luego muestra la dieta en
> nutrición.

No lo estaba. La lista guardada **no salía del plan, sino del catálogo**:
veinticinco artículos, todos con cantidad 1. Pedía un kilo de menestra
cuando la dieta pedía 2,1; una bolsa de ensalada para 900 gramos; un plátano
cuando hacían falta tres. Era de agosto, el plan se había cambiado esa misma
semana, y la pantalla seguía diciendo con toda tranquilidad «Generada para
tu plan nutricional semanal».

Debajo había más. Los envases solo se calculaban en gramos, kilos y litros:
los huevos, que van por docenas, salían siempre a una docena se pidiera lo
que se pidiera. Siete comidas del plan decían «con una pieza de fruta» sin
decir cuál, así que no generaban nada que comprar y nadie avisaba. Y la
proteína en polvo, 190 gramos a la semana de un bote de un kilo, se pedía
**entera cada semana**: 22 euros que no hacía falta gastar.

Era la clase de fallo más difícil de ver: una lista que **parece**
razonable. Nadie mira si son 2,1 kilos de menestra o uno.

### Un plátano con dos precios

El lunes, revisando la tienda, Diego se encontró esto:

> no sale boton de actualizar, el precio que tengo es 0.39 y siguiendo el
> link a mercadona el precio actual es 0.47

Parecía un detalle de la pantalla de administración. Era el hilo del que
tiraba media semana. El martes, el análisis encontró que había **dos
plátanos** en el catálogo con el mismo nombre, y que cuál se elegía
dependía del orden en que los devolvía la base de datos. El viernes, cuando
la lista pasó a elegir siempre el producto que abarata la compra, empezó a
ganar el más barato: el que alguien había tecleado a mano y nunca se
actualizaba. El arreglo no llegó hasta el sábado
a las once de la noche.

### Un agente que se queda sin semana

El sábado por la tarde Antigravity se quedó a medias en la issue que hacía
que la despensa descontara lo que de verdad comes según el diario, con el
chequeo de tipos del frontend en rojo. La siguiente ni arrancó. Diego:

> antigravity ha llegado al limite semanal, los siguientes agentes que
> abriremos serán Claude Opus 5.5 Medio.

Ningún historial de Antigravity publica cuánta cuota le queda. Se supo
porque dejó de contestar.

### Sano no es lo mismo que compatible

Hermes repitió su lección de siempre con dos ejemplos nuevos. En Skynet, la
API no conseguía leer la clave privada de la GitHub App y los healthchecks
seguían en verde. En Forma, tras uno de los despliegues, el esquema de la
base iba por delante de la última migración de la rama desplegada,
probablemente el rastro de las ramas en paralelo. Y un frontend que responde 200 no dice
nada de si el backend y su esquema están bien.

## Cómo lo resolvimos

### Una issue por cada PR

Diego no quiso que el agente que había analizado la lista se pusiera a
arreglarla:

> No, lo que quiero es que crees la issue o las issues de github necesarias
> para arreglarlo todo… mira cuantas PR serían y crea una issue por cada una

Salieron seis issues el martes, y otra tanda el jueves por la noche, cuando
Diego le pidió que, tras esas PRs, buscara mejoras en el código. Ese agente, **Claude Code
con Opus 5.5**, no implementó casi ninguna. Las escribió, redactó el prompt
con el que se lanzaba cada una y revisó lo que volvía.

#### El único fragmento técnico de este post

Qué tiene una issue que un agente sin contexto puede implementar bien a la
primera. Las de esta semana repetían siempre la misma forma:

- **El problema con datos reales, no con adjetivos.** No «las cantidades
  están mal», sino «pide 1 kg de menestra cuando el plan pide 2,1 kg».
- **Criterios de aceptación con números que se pueden comprobar.** «14
  raciones de huevo de 120 g, con 60 g por huevo, piden 3 docenas.»
- **Lo que no está decidido, dicho como tal.** «Pendiente de decidir (no
  inventar requisitos)». Antes de lanzar, Diego preguntaba «dime qué
  decisiones hay que tomar», elegía, y la decisión quedaba en el último
  comentario de la issue.
- **Un prompt de lanzamiento que remite a la issue, no que la resume:**
  léela entera con sus comentarios, el último es obligatorio; lee antes las
  normas del repositorio; y este es el estado de `main` tras las PRs que
  acaban de entrar.

La issue deja de ser un recordatorio y pasa a ser **la especificación**. Y
quien la escribe no tiene por qué ser quien la implementa.

### El bucle

Con las issues hechas, la semana fue un bucle que se repitió una y otra vez
entre el martes y el sábado:

1. Se abre un agente de Antigravity en Orca, en su worktree, con la issue.
2. «Ha terminado, revisa la PR». Claude la revisa.
3. Diego fusiona, el webhook despliega y Diego regenera la lista.
4. «He mergeado y regenerado, comprueba que cuadra». Claude compara la
   lista nueva con la dieta.
5. «¿Cuál es la issue que toca ahora?».

El paso que más importa es el cuarto. **No basta con que el diff tenga buena
pinta**: la lista se regenera con el plan real y alguien comprueba que los
números salen. El jueves por la noche se lanzaron tres agentes a la vez; el
viernes, dos tandas de dos; el sábado por la mañana, otros dos.

![La lista de la compra de Forma en el escritorio. Arriba, «Generada a partir de Recomposición 12 semanas», el botón «Añadir artículo» y cinco tarjetas: 10 productos por comprar y 1 en despensa, 29,23 € de compra esta semana, 21,85 € de coste de lo que comes, 25 porciones para 7 días y la fecha de generación. Debajo, un aviso «Lo que esta lista no cubre · 9 comidas»: siete veces «con una pieza de fruta, el Excel no dice cuál», marcada como añadido a mano, y dos comidas del domingo con el botón «Añadir a la lista». Después, la lista por categorías: el atún desplegado dice que se usa el martes y el jueves en la cena, 80 g cada día; el salmón, con la etiqueta «No disponible» y «Precio de hace 14 días», dice 680 g pedidos, 2 × 500 g, para la comida del lunes, el miércoles y el jueves, con el nombre de cada plato](/img/forma-2026-12-13-lista-usos.webp)

*La lista al final de la semana: dice de qué plan sale, avisa de lo que no
cubre, y cada artículo enseña para qué comidas es y por qué se piden esos
envases. El precio antiguo y el producto no disponible también avisan.*

### La despensa, y lo que de verdad comes

La proteína en polvo dejó de comprarse cada semana con la **despensa**: lo
que sobra de un envase se descuenta de la semana siguiente. Después vino la
caducidad, para que lo perecedero no se arrastre indefinidamente, y el
último paso: que la despensa descuente **lo que el diario dice que comiste**
y no el plan entero. Si te saltas la cena del jueves, el pollo de esa cena
sigue en la nevera.

Esa issue es la que Antigravity dejó a medias el sábado. La terminó Claude
Code en el mismo worktree.

![La parte de abajo de la lista de la compra. Un bloque «Cubierto por la despensa» con la whey proteína de 1 kg: 190 g pedidos, 190 g en despensa, «No hay que comprar». Debajo, el bloque «Despensa · 5 alimentos», con el texto «Al cambiar de semana se descuenta lo que comes según tu diario (en los días sin registros, según el plan)» y el botón «Añadir existencia». La whey (810 g) y la avena (600 g) no caducan; la pechuga de pollo (400 g) y el queso fresco (300 g) llevan una etiqueta naranja «Caduca pronto»; la ensalada preparada (100 g) aparece en rojo como caducada, con un botón «Quitar»](/img/forma-2026-12-13-despensa.webp)

*La despensa: lo que ya tienes no se vuelve a comprar, lo que caduca
avisa, y lo descontado sale del diario.*

### El plátano, por fin

El sábado por la noche, la última PR de la semana en la lista de la compra
fundió los productos duplicados. Con una migración **genérica**, sin un
solo id escrito a mano: las normas del repositorio prohíben meter datos de
un usuario en una migración, y la regla sirve para cualquier duplicado que
aparezca mañana. Y añade una restricción para que no se puedan crear más.
Cinco días entre «el precio que tengo es 0.39» y la causa cerrada.

### Skynet: elegir con quién hablas

En Skynet todo se hizo en un único hilo de Claude en la nube, casi todo el
domingo por la mañana: la API para guardar modelo y proveedor por
conversación, el selector en la cortina (anchos proporcionales y la lista
de conversaciones en dos líneas, después de ver bocetos), **Codex en el
chat** y **Antigravity en el chat**. Cuatro hitos cerrados entre las diez de
la mañana y las dos de la tarde.

El de Antigravity tenía truco. La prueba en modo headless fallaba con
«authentication timed out»: el cliente de Antigravity solo tenía la sesión
guardada para el modo interactivo. Bastó con abrirlo a mano una vez e
iniciar sesión. A la segunda contestó usando las herramientas del workspace
y retomó la conversación.

![La cortina del chat de Skynet abierta sobre la página de inicio. A la izquierda, Skyny en reposo, un robot azul claro con forma de onigiri, y debajo el índice «En esta conversación» con las dos preguntas hechas. A la derecha, la conversación «Qué falló en la revisión»: la primera respuesta, plegada, la dio Claude; la segunda, que resume un hallazgo que bloquea («Falta un caso con texto vacío en PalabrasTest»), va firmada «Codex · gpt-6.1-terra». Sobre la caja de texto está abierto el selector de modelo: Claude Code con Haiku, Sonnet y Opus y su uso, «5 h 37 % · semana 10 %»; Codex con «Por defecto», gpt-6.1-terra (marcado) y gpt-6.2-sol, «5 h 12 % · semana 42 %»; y Antigravity en gris, «En pausa hasta el mar 15, 10:25 (semana)», con sus modelos sin poder elegirse. Abajo, la píldora «Codex · gpt-6.1-terra» junto al botón de enviar](/img/skynet-2026-12-13-selector.webp)

*El selector en la cortina: cada proveedor con sus modelos y lo que lleva
gastado de cada ventana, y el que se ha quedado sin cuota, en pausa hasta
que se renueve. Cada respuesta dice quién la dio.*

Así que mientras Orca repartía issues entre tres agentes en Forma, Skynet
aprendía a hacer lo mismo en su chat. No es casualidad: el miércoles, en
una conversación con Dot, Diego llegó a la conclusión de que Orca ya hace
lo que Skynet quería hacer con los workflows personales, y que Skynet sigue
como experimento de fábrica de software, quizá como la interfaz entre él y
Orca.

## Quién hizo qué

Esta semana el reparto fue por papeles más que por proyectos.

### Claude Code en Orca (Opus 5.5): analizar, escribir issues, revisar

- **Forma, lunes:** el icono de Nutrición y las tarjetas de las comidas del
  día, en la rama de la lista de la compra que llevaba Antigravity. Tuvo
  que pedir que se instalaran librerías gráficas en el servidor, que no
  tiene escritorio, para poder enseñar las opciones del icono.
- **Forma, de martes a sábado:** la sesión «Analiza la relación entre
  Nutrición y Lista de compra». Encontró que la lista salía del catálogo,
  escribió las issues, redactó cada prompt de lanzamiento, revisó
  cada PR y comprobó después de cada fusión que la lista cuadraba con la
  dieta. Cincuenta prompts de Diego en esa sola sesión.
- **Forma, como autor:** los botones del catálogo que se salían en móvil,
  la despensa según el diario (heredada de Antigravity) y el plátano
  duplicado.
- **Forma, CI:** cinco sesiones de «arreglar checks» desde la plantilla de
  Orca. Tres eran errores 429 de Maven Central, ajenos a la rama: bastó
  relanzar. Dos sí eran de la rama: código duplicado y una promesa sin
  gestionar, los dos señalados por SonarCloud.

### Antigravity en Orca (Gemini): implementar

- **Forma, lunes:** la lista de la compra desde el plan, con vista semanal,
  escalado, recetas y equivalencias, en la sesión «inspecciona el código
  para encontrar fallos» (Gemini 4 Carbon y Hydrogen). Diego le fue pasando
  capturas: el menú del dashboard desincronizado de Nutrición, los anillos
  que no bajaban de lleno, comidas huérfanas que no se podían quitar, la
  imagen del producto en la lista, la administración de nutrición a una
  pestaña y Carrefour fuera porque no hay forma de actualizarlo.
- **Forma, de martes a sábado:** dieciséis agentes más, todos con **Gemini
  4 Neon High**, uno por issue y cada uno en su worktree: la semana de la
  lista, de qué plan sale, para qué comidas es cada artículo, lo que la
  lista no cubre, envases por unidades, la despensa, precios automáticos
  de Mercadona, elegir el producto que abarata la compra, la tabla de
  administración en móvil, partir el servicio de la lista en piezas antes
  de que siguiera creciendo, el desfase por cambios del catálogo, la
  caducidad, los artículos añadidos a mano, un test que vaciaba tablas
  compartidas y la puesta al día de las normas del repositorio.
- Diecisiete PRs fusionadas, la gran mayoría del código de la semana. Hasta
  que se le acabó la semana el sábado.

### Codex en Orca (GPT): el diario

- **Forma, lunes:** cerró el **diario de nutrición editable por fecha**,
  con Diego validándolo en la web. Es la PR que chocó con la de la lista
  por las migraciones. Su única sesión de la semana, tres prompts.
- Y en **Skynet** pasó a estar disponible como proveedor en el chat.

### Claude en la nube: Skynet, el entreno, la casa y el homelab

- **Skynet:** el selector de modelo y proveedor, de punta a punta, en un
  hilo del proyecto. Y un ajuste pequeño de espacio en la página de
  Trabajos, que se quedó abierto.
- **Forma, desde su propio proyecto:** la sesión de entrenamiento deja de
  ser una tabla de veinte inputs y pasa a una fila por ejercicio, con
  imagen, y un diálogo serie a serie: botones grandes de más y menos, el
  peso de la serie anterior ya puesto y el descanso propio de cada
  ejercicio. Y la figura de frente y espalda con los músculos trabajados.
- **Casa Nueva:** un repositorio nuevo. Del plano del piso a un modelo 3D:
  muros, huecos y estancias trazados sobre el plano, convertidos a metros y
  a un visor en three.js con vista de maqueta, planta cortada con el plano
  encima y paseo en primera persona. Las puertas se abren con un clic, con
  la mano y el sentido revisados una por una con Diego.
- **Homelab:** el diagrama del homelab a partir de un JSON generado por
  Hermes, en el sandbox de Claude. Salió un PNG; no se guardó en el repo.

### ChatGPT y Dot: pensar en voz alta

**ChatGPT** no escribió código esta semana. En una conversación con
**Dot** el miércoles salió la idea de Orca y Skynet que se cuenta más
arriba. El jueves sirvió para redactar las instrucciones de Hermes para el
puente de GitHub: que cualquier issue nueva con la etiqueta `hermes:run` se
procese y reciba la respuesta en la misma issue, con una prueba que manda
NUBE y espera EBUN. El resto de la semana en ChatGPT fue personal y no
entra aquí.

### Hermes (GPT): desplegar, y no dar nada por bueno

**Hermes** desplegó lo que se iba fusionando de Skynet y Forma, diagnosticó
el choque de migraciones del lunes y, el sábado, por qué el dominio público
de Forma no cargaba desde casa pero sí desde otra red: una ruta hacia
Cloudflare, no la app.

El puente de GitHub avanzó como prototipo. Incluso con una prueba de fallo
fina: GitHub acepta el comentario, se pierde la confirmación, el proceso se
reinicia, y no hay un segundo comentario. Pero la revisión encontró
problemas antes de activarlo, y no se activó. Su frase de la semana: prueba
de concepto, deduplicación, recuperación y operación persistente **son
entregables diferentes**.

Y en casa: un componente de Home Assistant bajado de versión porque la
nueva no era compatible, un enchufe nuevo para Alexa, y una Raspberry
antigua sin métricas.

## Lo que no salió bien

- Dos ramas en paralelo **rompieron las migraciones** de prepro el lunes, y
  el sábado seguía pendiente comprobar una versión de esquema por delante
  de la rama desplegada.
- La lista de la compra llevaba desde agosto mostrando **el catálogo como
  si fuera el plan**, sin que nada lo delatara.
- El plátano duplicado tardó **cinco días** en cerrarse desde que se vio.
- Antigravity **agotó su cuota semanal** el sábado sin avisar; dos issues
  las terminó Claude Code.
- Codex y Antigravity en el chat de Skynet se desplegaron con salud y
  acceso comprobados, pero **sin aceptación funcional**; en la de Codex se
  pararon unas pruebas que gastaban cuota sin permiso.
- El puente de GitHub a Hermes sigue **sin activar**.

## Lo que me llevo

- **La mejor forma de pasarle trabajo a un agente es una issue bien
  escrita**: datos reales, criterios con números y las decisiones ya
  tomadas.
- **Quien escribe la issue no tiene por qué implementarla.** Pero alguien
  tiene que comprobar el resultado contra los datos reales, no contra el
  diff.
- **Los worktrees separan el código, no la base de datos.**
- **Una lista que parece razonable es el fallo más difícil de ver.**
- **Las cuotas se acaban.** El plan tiene que decir quién sigue cuando un
  agente se queda sin semana.

Lo siguiente: que Orca cambie de agente solo al detectar un límite; Skynet
como interfaz de Orca; activar el puente de GitHub a Hermes con una
identidad de evento seria; y la aceptación funcional de Codex y Antigravity
en el chat.

## La semana en cifras

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">Ventanas de 5 h por día (Orca y Claude en la nube)</span>
  <div class="ws-days">
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:4;--max:4"></span><b>L</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:4"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:3;--max:4"></span><b>X</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:4"></span><b>J</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:3;--max:4"></span><b>V</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:4;--max:4"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:4"></span><b>D</b></div>
  </div>
  <span class="ws-pulse-foot">18 ventanas: 15 de Orca, casi todas inferidas de la hora de los prompts, y 3 de Claude en la nube · lunes 07:59 → domingo 17:16 · ningún día sin actividad · Antigravity agotó su cuota semanal el sábado; Codex llegó al 77 % y Claude en la nube al 11 %</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs mergeadas</span>
  <span class="ws-v">30</span>
  <span class="ws-meter"><i class="ws-fill" style="width:80%"></i></span>
  <span class="ws-note">80 % en Forma (24, 21 desde Orca) · Skynet 4 · Casa Nueva 2 · acumulado de Skynet 197 · 2 abiertas</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Líneas</span>
  <span class="ws-v">+37.575 / −4.259</span>
  <span class="ws-meter"><i class="ws-add" style="width:90%"></i><i class="ws-del" style="width:10%"></i></span>
  <span class="ws-note">Forma +31.110 / −3.978 · Skynet +3.288 / −217 · Casa Nueva +3.177 / −64</span>
</div>

<div class="ws-row">
  <span class="ws-i">🐘</span>
  <span class="ws-k">Migraciones Flyway</span>
  <span class="ws-v">15</span>
  <span class="ws-note">Forma V68 → V81, la última fundiendo duplicados sin ids a mano · Skynet V67 · 23 issues cerradas y 4 hitos de Skynet</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude Code en Orca</span>
  <span class="ws-v">73 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:68%"></i></span>
  <span class="ws-note">68 % de los prompts de Orca · Opus 5.5 (una sesión en medium) · 10 sesiones · las issues de la lista, 3 PRs propias y la revisión de las demás · 5 arreglos de CI · ≥43 $ equivalentes, dentro de la suscripción</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity en Orca</span>
  <span class="ws-v">17 PRs</span>
  <span class="ws-meter"><i class="ws-fill" style="width:81%"></i></span>
  <span class="ws-note">81 % de las PRs de Orca (+25.300 / −3.243) · 31 prompts y 17 sesiones · Gemini 4 Neon High en 16, Carbon e Hydrogen Medium en 1 · 1,4 M tokens de salida · no publica coste ni cuota</span>
</div>

<div class="ws-row">
  <span class="ws-i">⚙️</span>
  <span class="ws-k">Codex en Orca</span>
  <span class="ws-v">1 PR</span>
  <span class="ws-note">El diario editable (+662 / −133) · 3 prompts, 1 sesión · GPT 6.1 Terra y 6.2 Sol · cuota semanal máx. 77 %</span>
</div>

<div class="ws-row">
  <span class="ws-i">☁️</span>
  <span class="ws-k">Claude en la nube</span>
  <span class="ws-v">8 PRs</span>
  <span class="ws-note">Skynet 4 con 11 prompts, Opus 5.5 y Haiku 5.5, ≈19 $ equivalentes · Forma 2 y Casa Nueva 2 desde sus propios proyectos, sin datos de uso · homelab sin PR</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT y Dot</span>
  <span class="ws-v">0 PRs</span>
  <span class="ws-note">Orca y Skynet con Dot, y las instrucciones del puente de GitHub a Hermes · recuperación parcial, sin tokens ni ventanas</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes</span>
  <span class="ws-v">129 sesiones</span>
  <span class="ws-note">2.171 llamadas a herramientas · GPT 6.1 Terra en 99 sesiones y GPT 5.6 Terra en 30 · 44,4 M tokens · 25 pruebas del puente de GitHub, todas simuladas</span>
</div>

</div>

<blockquote><small>Las capturas de Forma son en local, sobre el último commit
de <code>main</code> de la semana, con los datos de prueba del propio
repositorio (<code>dev:fixtures</code>), sin backend ni datos reales. La de
Skynet es su web en local, también sobre el último commit de la semana, con
la API sustituida por datos de demostración: la conversación, los
porcentajes de cuota y la pausa de Antigravity son de ejemplo. El
total de Forma incluye una PR fusionada el domingo 6 a las 23:07, después
del recap anterior. Las ventanas de Claude Code y Antigravity en Orca se
infieren de la hora de los prompts; solo Codex publica sus límites. El
coste de Claude Code es un mínimo: solo 5 de sus 10 sesiones lo registran.
Las cifras de Hermes son de su ventana móvil del 6 al 13, y el informe de
ChatGPT es una recuperación parcial.</small></blockquote>
