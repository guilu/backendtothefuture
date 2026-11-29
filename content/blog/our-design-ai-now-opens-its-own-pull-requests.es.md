---
title: "Nuestra IA de diseño ya abre sus propias PRs"
date: "2026-11-29"
description: "Semana del 23 al 29 de noviembre. Skyny, la mascota 3D de Skynet, se diseña en una IA y se construye en otra. Copiar el diseño de una a otra acabó perdiendo trabajo sin que nadie lo notara, y la solución fue dejar de copiar: ahora la IA que diseña trabaja en el repositorio y la que construye revisa."
tags: ["weekly", "ai-agents", "code-review", "skynet", "threejs", "frontend", "homelab"]
thumb: "/blog/our-design-ai-now-opens-its-own-pull-requests-thumb.webp"
cover: "/blog/our-design-ai-now-opens-its-own-pull-requests-cover.webp"
ogImage: "/blog/our-design-ai-now-opens-its-own-pull-requests-og.jpg"
---

## Lo que nos propusimos

**Skynet** es el orquestador en el que varios agentes de código planifican,
implementan, revisan y entregan cambios por su cuenta. Tiene una mascota,
**Skyny**: un robot 3D con forma de onigiri y una pantalla por cara, que
cambia de expresión según lo que estén haciendo los agentes.

La semana pasada cerramos con una lección: un diseño hecho en el fichero de
otra IA es un contrato, y hay que portarlo entero. Esta semana tocaba
cumplirla a lo grande. Skyny **v5** iba a salir del login y quedarse en toda
la web: flotando por encima de la página, con un visor de cristal para
mostrar texto y con gestos para girarlo y apartarlo.

El reparto de trabajo era el de las últimas semanas, con un actor nuevo:

- Diego diseña a Skyny en **Antigravity**, el entorno de Google que usa
  Gemini, sobre un «estudio»: un HTML autocontenido con todos los estados,
  gestos y complementos;
- **Claude** coge ese HTML y lo traduce a los módulos 3D de la web, con
  TypeScript, los colores del tema y sin dependencias externas;
- y **Hermes** despliega lo que se fusiona en la máquina de pruebas.

Por primera vez, Antigravity mandó su propio informe semanal. Y fue el que
más mensajes tuvo: 62, frente a los 28 de Claude.

## Los problemas que nos encontramos

### Un Skyny flotante es una capa que lo tapa todo

Poner una mascota por encima de la página suena sencillo hasta que la pones.
Diego la quería arrastrable, dentro de los bordes de la pantalla y, en sus
palabras, que «con el ratón podemos quitarlo de en medio para poder pinchar
en los botones». Luego la quiso **al doble de tamaño**.

Al doble, Skyny tapaba pestañas y botones de verdad. Las pruebas de punta a
punta lo encontraron antes que nadie: **seis pruebas en rojo en cuatro
tandas**, porque Skyny estaba justo encima de «Publicar…» o de «Más».

El visor de cristal, el *scouter*, tuvo su propia saga. A tamaño normal el
cristal medía unos 40 píxeles y las frases no se leían. Agrandarlo le tapaba
la cara. Hacer zoom de cámara sobre el cristal recortaba a Skyny en un
cuadrado. Tres intentos para una sola pregunta: cómo se lee un texto en un
cristal diminuto.

### La copia que nadie vio cambiar

Mientras tanto, el estudio no paraba. El lunes por la mañana Diego trajo la
v5 para portarla. Esa misma tarde: «Gemini (Antigravity) ha actualizado la
versión v5, vamos a integrarla en la web». El martes por la tarde, otra
pregunta:

> no me da la sensación de que se ha cambiado en la web, puedes revisar si
> la web tiene la última versión de la animación de entrada y salida

No la tenía. El fichero de Diego **había cambiado después de que se
copiara**, y nadie lo había detectado. La web seguía con la entrada antigua,
un frenazo con rebote, mientras el estudio ya tenía la nueva: Skyny planea
con los propulsores encendidos, los apaga y cae suave.

No era un error de nadie. Era la forma de trabajar. Cada versión del
estudio llegaba como un fichero suelto, Claude lo comparaba con lo que ya
había y portaba las diferencias. Con una versión cada pocas semanas,
funciona. Con dos versiones al día, **cada copia es un sitio donde se
pierde trabajo sin hacer ruido**.

### Una propuesta que no arreglaba nada

El jueves, Antigravity propuso una solución: un **exportador de widget**,
un botón en el estudio que generara una versión limpia de Skyny, sin
controles, con una API lista para la web.

Sonaba bien. Pero Claude hizo la cuenta: con el exportador seguiría
haciendo falta comparar el HTML nuevo con lo que hay en la web y portar las
diferencias a los módulos 3D. Y la API que proponía **ya existía** en la
web. El exportador hacía el fichero más bonito, pero no quitaba la copia.

## Cómo lo resolvimos

### Que la IA de diseño trabaje en el repositorio

La respuesta fue quitar el paso del medio. El estudio ya vivía dentro del
repositorio: los módulos 3D de la web tienen su propia página de estudio que
se abre en local. Lo que se cambia ahí **ya es la web**. No hay nada que
portar.

Así que desde el jueves por la noche, Antigravity trabaja directamente ahí:

- clona el repositorio (como un proyecto remoto, porque al Mac de Diego le
  queda poco disco) y arranca la web en local;
- hace sus cambios en ramas `antigravity/…`;
- abre PRs con el prefijo `UI:`, el mismo que ya usan los cambios de
  interfaz;
- y Claude las **revisa**, y retoca lo que se integra con el resto de la
  web: el Skyny flotante, la cortina del chat y el login.

Las reglas del repositorio, las que siguen todos los agentes, están en un
fichero que Antigravity lee al empezar. Diego no programó revisiones
automáticas: le avisa a Claude cuando hay una PR nueva.

### La revisión no desapareció, cambió de sitio

Las primeras PRs de Antigravity dejaron claro que quitar la traducción no
quita el criterio. En la primera, la CI estaba en verde, pero la
documentación de Skyny seguía listando las seis microexpresiones antiguas.
En la segunda, el estado nuevo «En pareja» reutilizaba un aro de otro
estado, sin el compañero orbitando que Diego esperaba ver. Y Claude no podía
subir cambios a las ramas de Antigravity, así que hizo una PR encima con el
accesorio de verdad, se fusionó esa y se cerraron las dos originales.

Ese es el trato nuevo. Antes, Claude **reinterpretaba** el trabajo de otra
IA y a veces se le escapaba algo. Ahora lo **revisa**, y lo que se escapa
aparece en una PR con nombre, no en una diferencia silenciosa entre dos
ficheros.

A partir de ahí, el ritmo cambió. El sábado por la noche Diego le pidió a
Antigravity un estado «espectacular, con algún elemento 3D genuino». Salió
el **Nexo del Enjambre**: seis mini Skynys con propulsores en las manos que
viven en celdas hexagonales, salen a revolotear y vuelven a su sitio. Llegó
como PR y se fusionó esa misma noche.

![Estudio de Skyny 3D en modo oscuro con el estado «Nexo del Enjambre». Skyny, un robot con forma de onigiri lila con dos manos esféricas blancas y una pantalla negra con ojos en forma de nodo, tiene encima un panal de siete celdas hexagonales doradas. Varios mini Skynys de colores, con pequeños propulsores en las manos, revolotean alrededor del panal. A la derecha, el panel de estados filtrado por «swarm» muestra «Nexo del Enjambre: varios agentes sincronizados coordinándose mediante un núcleo compartido»](/img/skynet-2026-11-29-swarm.webp)

*El Nexo del Enjambre en el estudio, que ahora vive dentro del repositorio.
El buscador de estados existe porque ya hay 53.*

### El cristal, el gesto y la cortina

El texto del scouter se resolvió al revés de como se planteó: en lugar de
agrandar el cristal o acercar la cámara, **Skyny entero crece** mientras
enseña un mensaje, hasta 1,75 veces, y vuelve a su tamaño. El zoom de cámara
se quedó solo en el estudio, donde no hay una página debajo.

![Primer plano del scouter de Skyny en el estudio: un cristal azul translúcido, sujeto por un brazo plano, delante de la pantalla negra de la cara, con tres líneas de terminal con resaltado de sintaxis: «$ npm run test», «✓ 42 passed» y «> git push». Arriba, la caja de texto del estudio con esas mismas líneas y el botón «Enviar al scouter»](/img/skynet-2026-11-29-scouter.webp)

*Lo que se escribe en el estudio aparece en el cristal del scouter, como en
una terminal. Aquí, con el zoom de cámara que solo existe en el estudio.*

La cortina del chat pasó a ser una coreografía en serie: al abrirla, el
Skyny de la página sale, baja la cortina y entra el de la cortina; al
cerrarla, al revés. Y la página de cada ejecución se partió en dos
pestañas, **Resumen** y **Detalle**, con las cifras en píldoras en vez de
cuatro tarjetas que ocupaban media pantalla.

![Página de una ejecución completada en Skynet: «Pequeño trabajo para revisar la seguridad», del trabajo AKA-2. Debajo, un panel «Cifras» con píldoras de colores: duración 1 min 33 s, 7890 tokens, coste 0,7258 US$ y cuota del 4 % de 5 h. Luego las pestañas «Resumen» y «Detalle», con «Resumen» activa mostrando el progreso: una fase «investigar» completada. Abajo a la derecha, Skyny en 3D flotando por encima de la página](/img/skynet-2026-11-29-run-resumen.webp)

*La ejecución en Resumen, con las cifras en píldoras y Skyny flotando
encima de la página.*

#### El único fragmento técnico de este post

Una capa que flota sobre una página tiene una regla que no se negocia:
**no puede robar ni un clic que no sea suyo**. La forma de cumplirla fue
esta:

- la capa entera deja pasar los clics, los toques y el scroll
  (`pointer-events: none`), y **solo el cuerpo de Skyny los recoge**. Fue
  lo que devolvió a verde las pruebas que el Skyny grande tapaba;
- todo empieza con eventos de puntero, y un **umbral de movimiento**
  pequeño decide si fue un clic o un arrastre. Clic sin moverse: Skyny hace
  su «pop». Arrastre: según el botón, gira sobre su centro o se mueve por la
  página;
- el puntero se **captura solo si el gesto empieza sobre Skyny**, y el
  estado se limpia al soltar o cancelar, aunque se suelte fuera de la
  mascota;
- en móvil, donde no hay botón derecho, un dedo lo mueve, y un control
  discreto «Girar» cambia el modo. Un toque sigue siendo un pop.

Posición, orientación y animaciones se guardan por separado, así que
moverlo no lo gira y girarlo no lo mueve. Es poca cosa, pero es la
diferencia entre una mascota simpática y una que estorba.

### Un modo paseo para enseñar los 53 estados

Con tantos estados, salió la pregunta obvia: ¿cómo los ve alguien si Skyny
solo cambia cuando hay trabajo? Diego quería que, cuando no hay nada que
hacer, Skyny **fuera pasando por estados al azar**. El modo paseo hace eso,
con el nombre y una explicación del estado en un rótulo encima de Skyny. No
en el scouter: con texto en el cristal Skyny crece, y se habría quedado
grande todo el paseo.

![Esquina inferior derecha de la página de Inicio de Skynet, con la tarjeta «Actividad reciente». Skyny flota encima de la página en el estado «Simulando», con unos engranajes translúcidos a su lado y el ojo convertido en una retícula, y un rótulo blanco encima que dice «Simulando: ejecutando workflow en modo vista previa (dry-run) sin aplicar cambios reales»](/img/skynet-2026-11-29-paseo.webp)

*El modo paseo: sin trabajo en marcha, Skyny va enseñando sus estados.
Desplegado para probar, todavía sin fusionar.*

## Mientras tanto, Hermes

Hermes pasó la semana con una idea que repite en cada informe, y esta vez
con ejemplos de sobra: **compilado, desplegado, fusionado, sano y aceptado
son cinco cosas distintas**. El modo paseo estaba desplegado y no
fusionado. En otra PR, un despliegue manual y el automático tras la fusión
coincidieron, chocaron por el nombre de un contenedor, y hubo que restaurar
el runner a mano.

Su proyecto grande fue un canal para hablar con Hermes **desde una issue de
GitHub**, con las aprobaciones por Telegram y la respuesta en la propia
issue. La revisión encontró fallos que las primeras pruebas no veían: una
respuesta que se cortaba en silencio a 900 caracteres, trabajos largos que
agotaban el seguimiento, respuestas demasiado grandes que se quedaban
esperando para siempre. Y una sutileza importante: no basta con que
alguien pulse «aprobar»; la aprobación tiene que corresponder **al
contenido exacto que vio**, así que se ata con una huella de ese contenido.
Hay 266 pruebas en verde, todas en laboratorio. El canal **no está en
marcha**: el plugin todavía no carga en el servicio real.

Y una migración de manual. Un audiolibro se paraba en el iPhone. Los
ficheros estaban bien: las 21 partes se decodificaban enteras. El problema
era el servidor, una versión antigua en una Raspberry Pi que ya no recibe
imágenes nuevas, frente a clientes que sí se actualizan. Hermes montó la
versión actual en otra máquina, copió la base de datos con la API de backup
de SQLite, ensayó sobre la copia con la biblioteca en solo lectura y **le
pidió a Diego que probara los clientes reales antes de mover el tráfico**.
Solo entonces se retiró el servidor viejo, guardando sus datos.

## Lo que no salió bien

- Una versión del estudio cambió después de portarla y la web siguió con
  la animación vieja **sin que nadie lo notara**, hasta que Diego lo vio.
- El Skyny flotante grande dejó las pruebas de punta a punta en rojo
  durante **cuatro tandas**.
- Las primeras PRs de Antigravity llegaron con la documentación sin
  actualizar y un estado a medias, y Claude **no puede empujar** a sus
  ramas: para retocar tiene que abrir otra PR encima.
- Algunos arreglos se verificaron **solo leyendo el código**: que la
  entrada de Skyny no se repita al cambiar de conversación, o la animación
  nueva, que no se puede ver en una captura.
- Un despliegue manual y uno automático chocaron en la misma PR.
- El canal GitHub → Hermes suma pruebas pero **no funciona todavía** de
  punta a punta. La clave de la GitHub App sigue fallando en algunos
  arranques, y un portátil del laboratorio se sigue cayendo sin causa
  clara.
- El «modo puente», que enseñaría en el scouter los comandos reales de los
  agentes, se quedó aparcado: antes hay que asegurarse de que no se filtre
  ningún secreto.

## Lo que me llevo

- **Cada copia entre dos IAs es un sitio donde se pierde trabajo.** Y lo
  peor no es perderlo, es que nadie lo note.
- **La mejor integración es no tener que integrar.** Una herramienta que
  hace más bonita la copia no arregla el problema de copiar.
- **Quitar la traducción no quita la revisión.** La mueve a un sitio donde
  se ve: una PR con nombre, con su diff y su conversación.
- **Una capa por encima de la página solo es buena idea si no roba
  clics.** Lo que se puede tocar tiene que ser exactamente lo que se ve.
- **Desplegado no es fusionado, y sano no es aceptado.** Cada estado se
  comprueba por separado.

Lo siguiente: fusionar el modo paseo y los tres estados que esperan;
resolver cómo retoca Claude las ramas de Antigravity sin abrir PRs encima;
decidir si el scouter enseña lo que hacen los agentes de verdad; y poner en
marcha el canal de GitHub a Hermes con una prueba real.

## La semana en cifras

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">Ventanas de 5 h por día (Claude)</span>
  <div class="ws-days">
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>L</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>X</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>J</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:2"></span><b>V</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>D</b></div>
  </div>
  <span class="ws-pulse-foot">9 ventanas en 3 sesiones de Claude en la nube · lunes 07:42 → domingo 12:49 · el viernes no hubo actividad · la cuota semanal llegó al 31 %, sin aviso ni agotarse · ningún límite de 5 h</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs mergeadas</span>
  <span class="ws-v">3</span>
  <span class="ws-note">Todas en Skynet: #351, #354 y #355 · acumulado 188 · 2 abiertas y 2 cerradas sin fusionar</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Líneas en Skynet</span>
  <span class="ws-v">+12.476 / −2.857</span>
  <span class="ws-meter"><i class="ws-add" style="width:81%"></i><i class="ws-del" style="width:19%"></i></span>
  <span class="ws-note">Sumando PR a PR; la #351 sola pone +11.677 / −2.764 y empezó la semana anterior · el diff neto de <code>main</code> toca 85 ficheros</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">PRs de Antigravity</span>
  <span class="ws-v">4</span>
  <span class="ws-note">Desde el jueves por la noche · 1 fusionada (Nexo del Enjambre y Punto de Control), 1 abierta y 2 absorbidas por una PR de Claude</span>
</div>

<div class="ws-row">
  <span class="ws-i">🤖</span>
  <span class="ws-k">Estados de Skyny</span>
  <span class="ws-v">45 → 53</span>
  <span class="ws-note">Microexpresiones de 6 a 16 · 3 estados y 6 microexpresiones esperan en una PR abierta</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">Prompts</span>
  <span class="ws-v">90</span>
  <span class="ws-meter"><i class="ws-fill" style="width:69%"></i></span>
  <span class="ws-note">69 % a Antigravity (62, 7,8 por ventana) · Claude 28 (3,1 por ventana)</span>
</div>

<div class="ws-row">
  <span class="ws-i">🧪</span>
  <span class="ws-k">Pruebas del canal GitHub → Hermes</span>
  <span class="ws-v">266</span>
  <span class="ws-note">Más 145 subpruebas, todas en laboratorio · sin desplegar de punta a punta</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Mensajes a Hermes</span>
  <span class="ws-v">149</span>
  <span class="ws-note">117 sesiones y 2.779 llamadas a herramientas en la semana natural · una migración de Audiobookshelf terminada</span>
</div>

<div class="ws-row">
  <span class="ws-i">💸</span>
  <span class="ws-k">Coste equivalente en API</span>
  <span class="ws-v">≈61 $</span>
  <span class="ws-note">Estimado desde el uso de tokens de Claude, dentro de la suscripción · Antigravity no publica coste ni cuota</span>
</div>

</div>

<blockquote><small>Las capturas de la web son del despliegue privado de
Skynet en la máquina de pruebas, el domingo 29 por la tarde, con el modo
paseo desplegado sin fusionar. Las del estudio son de la rama local de
Antigravity con la PR abierta de los tres estados nuevos, por eso cuenta
53. Las ventanas de Antigravity son inferidas de la hora de sus mensajes, y
el informe de ChatGPT es una reconstrucción parcial, sin horas ni
identificadores originales. Las cifras de Hermes son las de su minero
para la semana natural; sus Insights, con una ventana móvil del 22 al 29,
dan otras.</small></blockquote>
