---
title: "Nuestra mascota fingía estar ocupada"
date: "2026-12-06"
description: "Semana del 30 de noviembre al 6 de diciembre. Skyny, la mascota de Skynet, enseñaba estados que no estaban pasando y no se enteraba de los que sí. La arreglamos haciendo que solo se mueva con eventos reales, y por el camino aprendimos lo mismo de los despliegues: que algo esté en verde no quiere decir que funcione."
tags: ["weekly", "ai-agents", "skynet", "frontend", "acceptance-testing", "threejs", "homelab"]
thumb: "/blog/our-mascot-was-pretending-to-be-busy-thumb.webp"
cover: "/blog/our-mascot-was-pretending-to-be-busy-cover.webp"
ogImage: "/blog/our-mascot-was-pretending-to-be-busy-og.jpg"
---

## Lo que nos propusimos

**Skynet** es el orquestador donde varios agentes de código planifican,
implementan, revisan y entregan cambios. **Skyny** es su mascota: un robot
3D con forma de onigiri y una pantalla por cara, que flota por encima de la
web y cambia de expresión según lo que hacen los agentes.

La semana pasada la dejamos con 53 estados, una IA que la diseña
(Antigravity) abriendo sus propias PRs y otra (Claude) revisándolas. Esta
semana tocaban dos cosas:

- que Skyny **ganara protagonismo** mientras se ejecutan los workflows:
  seguirlos, enseñar el progreso, dejarte aprobar desde ella;
- y rehacer **la cortina**, el chat con Skyny, que se había quedado plano:
  respuestas como un muro de texto, mucho scroll entre una y otra, y sin
  poder elegir con qué modelo ni con qué proveedor hablas.

Ocho PRs fusionadas, todas en Skynet. Pero lo interesante no fue la
cantidad. Fue descubrir que la mascota llevaba semanas **haciendo teatro**.

## Los problemas que nos encontramos

### Una mascota que se movía sin motivo

El lunes fusionamos el **modo paseo**: cuando no hay nada que hacer, Skyny
va pasando por sus estados al azar, con un rótulo que explica cada uno. Con
53 estados parecía buena idea: si no, nadie los vería nunca.

El miércoles Diego pidió quitarlo. En sus palabras:

> Que Skyny pase por todos los estados cuando está parado sin hacer nada
> confunde y parece que están pasando cosas que no ocurren.

Es exactamente eso. Una mascota que dice «Simulando» o «Desplegando»
cuando no hay nada en marcha no es un adorno: es **una interfaz que
miente**. Te giras, ves a Skyny cifrando algo y durante un segundo te
preguntas qué se está cifrando. Duró cuatro días en `main`.

### El progreso que no avanzaba

Con el modo paseo fuera, el trabajo fue el contrario: que Skyny enseñe lo
que **sí** está pasando. Primero como un tubo 3D que se llenaba de líquido
debajo de ella. No convenció. Después, dentro de su propia pantalla: una
**matriz de puntos** que se va encendiendo de abajo arriba, alternando con
los ojos igual que ya alternaba con el texto.

El viernes por la noche Diego lanzó un workflow de revisión de seguridad
para verla de verdad:

> veo el visor pero no veo que avance nada, debería de verse como se va
> llenando

La matriz estaba vacía. Y no por un fallo de dibujo, sino por tres
supuestos que no se cumplían: Skyny no puede saber cuánto le falta a un
agente; con varios agentes en paralelo, la estimación se quedaba en cero;
y si la ejecución no decía en qué fase estaba, Skyny no la encontraba y se
quedaba en «ejecutando» para siempre.

### Sorda a lo que ya estaba en el log

Seis minutos después llegó la segunda observación, y esta era peor. Diego
pegó los eventos de esa misma ejecución: artefactos creados, riesgo
evaluado, un worktree listo, una sesión iniciada, una herramienta tras
otra, una memoria guardada. Treinta y tantos eventos en cuatro minutos.

Skyny, mientras tanto, solo había cambiado entre dos caras: **Ejecutando y
Pensando**.

La información estaba ahí, en el mismo stream que pinta la página. Skyny
simplemente no escuchaba los eventos de herramientas. Teníamos una mascota
con 53 estados que en un workflow real usaba dos, y un modo paseo que
enseñaba los otros 51 cuando no pasaba nada. Justo al revés de lo que
tenía que ser.

### En verde, pero sin desplegar

En la cortina pasó algo parecido, pero con los despliegues. El sábado
**CV-A**, la cortina en dos columnas, estaba lista: Skyny a la izquierda,
el índice de preguntas debajo y la CI en verde. Y **Hermes**, el agente
que despliega, no la desplegó.

No era un fallo. Era su regla: un cambio con escenarios interactivos no se
da por bueno con la CI. Necesita un *runbook* que diga cómo probarlo, un
script de aceptación que lo ejecute contra el despliegue real, pruebas de
ese script, datos aislados que se limpien aunque falle, y una lista aparte
de lo que tiene que mirar una persona. Sin mocks haciéndose pasar por
aceptación, y sin llamadas de pago sin permiso.

### Un límite en la moneda equivocada

Y el último tropiezo fue de diseño. Para elegir modelo y proveedor por
conversación, el plan proponía **topes de gasto por turno**: 0,50 $ con
Haiku, 1 $ con Sonnet, 2 $ con Opus. Sonaba prudente. Diego lo paró:

> En los 3 proveedores uso mi suscripción, el runner tiene sesión iniciada
> con mi auth (…) no sé dónde entran los límites de gasto, cuando los
> proveedores lo que tienen son ventanas de ejecución de 5 h y semanales.

Un tope en dólares no protegía de nada, porque no se paga por turno. Y
habría hecho algo peor: **cortar una respuesta a la mitad** por un coste
que no existe.

## Cómo lo resolvimos

### Que Skyny solo se mueva por algo real

La regla quedó así: **si Skyny cambia, es porque ha llegado un evento**.
Ahora escucha `agent.tool.started` y las memorias, y cada herramienta le
cambia la cara de la fase durante ocho segundos. Lee un fichero, busca,
ejecuta un comando: se le nota. En reposo se queda en reposo, con un color
que se puede elegir.

Y «Pensando», que es el estado que más se ve, dejó de ser una cara fija:
burbujas que suben, una bombilla cuando hay idea y una mirada que va
repasando.

![Estudio de Skyny 3D con el estado «Pensando». Skyny, un robot lila con forma de onigiri y dos manos esféricas blancas, guiña un ojo en su pantalla negra mientras tres burbujas translúcidas suben desde su cabeza hacia la esquina superior derecha](/img/skynet-2026-12-06-pensando.webp)

*«Pensando», con las burbujas que suben. Es el estado que más se ve, así
que era el que más merecía no ser una cara fija.*

#### El único fragmento técnico de este post

Cómo se enseña progreso cuando **no sabes cuánto falta**. La versión que
no funcionaba intentaba estimarlo; la que funciona solo cuenta lo que sabe:

- **Lo que está terminado es un hecho.** El avance sale de las fases
  completadas y de los agentes que ya han acabado dentro de la fase en
  curso, no de una estimación de tiempo. Con agentes en paralelo, cada uno
  que termina sube la matriz.
- **La fase en curso se toma de la ejecución**, en lugar de buscarla a
  ciegas y quedarse en un «ejecutando» genérico.
- **«Sigo vivo» y «cuánto falta» son dos señales distintas.** Siempre hay
  al menos una fila encendida, y una ola recorre la matriz para que se
  note que sigue en marcha. La ola dice que hay trabajo; la altura, cuánto
  está hecho.
  Mezclarlas es como se acaba con una barra que se queda al 99 %.

![Skyny en el estado «Ejecutando», con la pantalla convertida en una matriz de puntos azules: las filas de abajo encendidas, una ola subiendo por el centro y las de arriba apagadas. Tres líneas de velocidad salen de su lado izquierdo](/img/skynet-2026-12-06-progreso.webp)

*El progreso en el visor: abajo, lo que ya está hecho; la ola, que sigue
habiendo actividad. Visto en el estudio, todavía no con un workflow real.*

### Que el despliegue lo dé por bueno alguien que prueba

Para CV-A se escribieron el runbook y el script de aceptación. Y el script,
ejecutado contra un Skynet levantado, **encontró un fallo que la CI no
veía**: el atajo Alt+↓, que salta a la siguiente pregunta, no movía la
marca cuando la conversación cabía en pantalla sin scroll. Arreglado, el
script terminó en verde, la evidencia quedó en la PR y se fusionó.

**CV-B** llegó esa misma noche: respuestas con estructura, en vez de un
muro de texto, y fichas que enlazan a las ejecuciones de las que habla
Skyny. En la misma PR entró algo que Diego vio en el móvil: los campos del
login eran tan anchos que, al hacer zoom, se salían de la pantalla. Letra
de 16 píxeles, que en iPhone es lo que evita el zoom automático (falta
comprobarlo en uno), y margen a los lados.

![La cortina de Skynet en dos columnas. A la izquierda, Skyny en reposo, un robot azul claro con forma de onigiri, y debajo el índice «En esta conversación» con las preguntas hechas. A la derecha, la pregunta «enséñame la última ejecución» y la respuesta estructurada: la ejecución AKA-4 «Revisión de seguridad» terminó con una etiqueta roja FAILED; en la etapa «revisar», con tres agentes en paralelo, el de seguridad lleva la etiqueta «falló» porque el runner se detuvo, y los de tests y arquitectura están completados; la etapa «informe» lleva la etiqueta gris «cancelada». Una respuesta anterior aparece plegada con el enlace «Ver la respuesta · 2 líneas»](/img/skynet-2026-12-06-cortina.webp)

*La cortina nueva: Skyny y el índice de preguntas a la izquierda, y las
respuestas con estructura, estados en etiquetas y las largas plegadas.
Alt+↑↓ salta entre preguntas; es el atajo que encontró el script.*

### Ventanas, no dólares

El plan de elegir modelo y proveedor se reescribió sin un solo dólar: los
límites son **las ventanas de 5 horas y semanales** de cada suscripción,
que es como de verdad se agota el uso. La primera pieza, la API para
guardar modelo y proveedor por conversación, está en una PR con todo en
verde esperando el «fusiona». El soporte de Codex está hecho en local, y el
de Antigravity espera una prueba en el Mac de Diego.

## Quién hizo qué

El reparto de esta semana fue muy desigual, y conviene contarlo tal cual.

### Claude: casi todo el código

Siete de las ocho PRs salieron de dos hilos de Claude en la nube: uno para
Skyny y otro para la cortina. El ritmo fue siempre el mismo: Diego pedía
algo en lenguaje natural, Claude proponía opciones, implementaba, enseñaba
capturas y fusionaba cuando Diego escribía «fusiona». Un tercer hilo dejó
un plan para que el visor de Skyny enseñe los comandos reales de los
agentes, sin código todavía.

### Antigravity: dos PRs y un relevo

**Antigravity**, el entorno de Google con Gemini, trabajó a principio de
semana en una sola sesión sobre el repositorio:

- El domingo por la noche Diego le pidió más ideas para dar protagonismo a
  Skyny en la web. Las ordenó e implementó los dos primeros bloques:
  celebrar cuando apruebas algo, saludar cuando vuelves a la pestaña y
  estados nuevos en la banda de cada ejecución.
- El lunes se fusionó la PR que había dejado lista la semana anterior:
  tres estados con accesorios propios, un globo terráqueo para buscar en la
  web, bloques para construir y un candado para cifrar.
- La de las reacciones no se pudo fusionar: la CI estaba en rojo por
  errores de tipos, apuntaba a la rama de otra PR en lugar de a `main` y
  chocaba con el modo paseo. Diego le pasó un prompt que preparó Claude con los cinco
  arreglos, y Antigravity hizo el rebase y corrigió los tipos. Mientras
  tanto, Claude había abierto una PR equivalente sobre `main`, en verde, y
  fue esa la que entró. La de Antigravity se cerró.
- El miércoles, poner su copia al día con `main`. Y ahí paró.

No consta ninguna decisión de apartarlo. Desde el miércoles por la noche
el trabajo fue conectar Skyny con los eventos de la web, y se hizo en el hilo de
Claude, que ya tenía ese contexto.

### ChatGPT y Dot: el intermediario con Hermes

**ChatGPT** no escribió código de Skynet esta semana. Hizo de
intermediario con Hermes: en cuatro hilos, Diego le contaba lo que
respondía Hermes y ChatGPT redactaba la siguiente instrucción. Por ahí
pasaron las decisiones del canal de GitHub:

- abandonar el primer diseño y quedarse con el segundo;
- comprobar que el servicio real de Hermes contestaba: Hermes se mandó
  «Responde solo al revés: SOL» y recibió «LOS»;
- simplificar el planteamiento: el repositorio es privado y solo escribe
  Diego, así que una issue etiquetada es como un mensaje suyo por Telegram;
- y que el puente escuche **siempre** todas las issues con la etiqueta, en
  lugar de activar una prueba suelta.

Además, una llamada de voz con **Dot** el sábado por la mañana para
repasar qué más añadirle a Skyny y cómo estaba GitHub. Ahí Diego decidió
no seguir, por ahora, con las dos pruebas rojas de `main`.

### Codex: trabajó, pero dentro de Skynet

**Codex** no tuvo ninguna conversación directa con Diego esta semana. Su
trabajo fue como **agente de Skynet**. En la revisión de seguridad del
viernes por la noche, la que Diego lanzó para ver la matriz de progreso,
revisaron tres agentes en paralelo: seguridad con Antigravity, tests con
Codex y arquitectura con Claude Code. Codex y Claude terminaron; el de
Antigravity se cayó porque el runner se paró a mitad. Es la ejecución que
cuenta Skyny en la captura de la cortina.

Y Codex es el siguiente proveedor que entra en el chat: está hecho en
local, esperando a que se fusione la API de modelo y proveedor.

### Hermes: desplegar, y no dar nada por bueno

**Hermes** vivió su propia versión de la historia. Al actualizarse a sí
mismo, conservando un pie personalizado en sus mensajes de Telegram, la
suite salió con **33 pruebas en rojo de 1.360**. Lo fácil era culpar al
pie, que era lo único distinto. En vez de eso, reprodujo los fallos **en la
versión limpia**, sin ningún cambio: un fichero de pruebas volvía a
importar el módulo de Telegram durante la recogida y dejaba las demás
pruebas apuntando a clases distintas. Contaminación entre pruebas, no el
cambio. Las 33 pasaban una a una.

En los despliegues de Skynet repitió su idea de cada semana con un matiz
nuevo: **el commit en `HEAD`, la imagen que está corriendo y lo que hay en
la cola son tres cosas distintas**. Cuando el head de una PR cambió
mientras esperaba la CI, paró el despliegue en vez de atribuir el
resultado anterior al commit nuevo. También desplegó una PR de Forma, la
app de nutrición y entreno, con todos sus servicios sanos.

El canal para hablar con él desde una issue de GitHub, el que ChatGPT iba
guiando, suma 430 pruebas en verde y sigue sin estar en marcha: falta una
aprobación real por Telegram, de punta a punta, sin simular nada en medio.

## Lo que no salió bien

- El modo paseo duró **cuatro días** en `main` antes de quitarlo.
- La matriz de progreso salió vacía con el primer workflow real, y el
  arreglo **todavía no se ha visto** con uno.
- Una PR de Antigravity llegó con la CI en rojo por errores de tipos que su
  descripción no mencionaba; acabó sustituida por otra.
- Dos pruebas de punta a punta lentas fallan en `main` desde el 17 de
  noviembre. Solo corren en `main`, por eso nadie las vio, y siguen sin
  investigar.
- La aceptación de CV-B no ejercitó una respuesta real de un modelo; hay
  comprobaciones visuales pendientes.
- El canal GitHub → Hermes sigue en laboratorio, y la clave de la GitHub
  App sigue fallando en algunos despliegues.

## Lo que me llevo

- **Una animación que no sale de un evento es una mentira simpática.** Si
  la interfaz se mueve, tiene que ser porque algo ha pasado.
- **El progreso honesto cuenta solo lo que sabe.** Lo terminado es un
  hecho; lo que falta, una estimación. Y «sigo vivo» es otra señal.
- **Antes de inventar datos para la interfaz, mira el log.** Casi siempre
  ya tiene lo que necesitas.
- **Un script de aceptación encuentra lo que la CI no busca.** En verde no
  es aceptado, y desplegado tampoco.
- **Un límite tiene que hablar la moneda del coste real.** Con
  suscripciones, eso son ventanas de uso, no dólares.
- **Antes de culpar a tu cambio de una prueba roja, reprodúcela sin él.**

Lo siguiente: fusionar la API de modelo y proveedor y seguir con el
selector en la cortina, Codex y Antigravity; ver la matriz de progreso con
un workflow de verdad; mirar por fin esas dos pruebas rojas de `main`; y
poner en marcha el canal de GitHub a Hermes.

## La semana en cifras

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">Ventanas de 5 h por día (Claude)</span>
  <div class="ws-days">
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>L</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>X</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:2"></span><b>J</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>V</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>D</b></div>
  </div>
  <span class="ws-pulse-foot">10 ventanas en 7 sesiones de Claude en la nube (una, el domingo anterior) · domingo 29 21:58 → domingo 6 17:51 · el jueves no hubo ventanas · la cuota semanal llegó al 39 %, sin aviso ni agotarse · ningún límite de 5 h</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs mergeadas</span>
  <span class="ws-v">8</span>
  <span class="ws-note">Todas en Skynet · 6 de Skyny y 2 de la cortina · acumulado 193 · 1 abierta y 1 cerrada sin fusionar</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Líneas en Skynet</span>
  <span class="ws-v">+7.436 / −1.246</span>
  <span class="ws-meter"><i class="ws-add" style="width:86%"></i><i class="ws-del" style="width:14%"></i></span>
  <span class="ws-note">Sumando PR a PR; la de las ideas de Skyny sola pone +2.987 / −608 · el diff neto de <code>main</code> toca 92 ficheros</span>
</div>

<div class="ws-row">
  <span class="ws-i">🧪</span>
  <span class="ws-k">Scripts de aceptación</span>
  <span class="ws-v">1 bug</span>
  <span class="ws-note">El de CV-A encontró que Alt+↓ no marcaba la pregunta sin scroll · la CI estaba en verde · 2 hitos cerrados (CV-A y CV-B)</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude</span>
  <span class="ws-v">37 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:63%"></i></span>
  <span class="ws-note">63 % de los prompts · 7 PRs · 7 sesiones en la nube, 10 ventanas de 5 h (3,7 prompts por ventana) · cuota semanal máx. 39 % · ≈109 $ equivalentes en API, dentro de la suscripción</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity</span>
  <span class="ws-v">4 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:7%"></i></span>
  <span class="ws-note">7 % · 1 PR fusionada (+352 / −5) y 1 cerrada · 1 sesión, 3 ventanas inferidas (domingo, lunes y miércoles) · ≈3 M tokens de entrada, 28 k de salida y 16,5 M de caché · sin coste ni cuota publicados</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT y Dot</span>
  <span class="ws-v">18 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:31%"></i></span>
  <span class="ws-note">31 % · 0 PRs · 4 hilos del canal GitHub → Hermes y 1 llamada de voz · recuperación parcial, sin tokens, coste ni ventanas</span>
</div>

<div class="ws-row">
  <span class="ws-i">⚙️</span>
  <span class="ws-k">Codex</span>
  <span class="ws-v">0 prompts</span>
  <span class="ws-note">Solo como agente de Skynet: el de tests en la revisión de seguridad del viernes · su cuota en ese momento, 27 % de 5 h y 38 % semanal</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes</span>
  <span class="ws-v">203 sesiones</span>
  <span class="ws-note">7.688 mensajes y 4.520 llamadas a herramientas · actualizado de 0.23.4 a 0.23.6 · 33 fallos de 1.360 explicados por contaminación entre pruebas</span>
</div>

</div>

<blockquote><small>Las capturas son del estudio de Skyny en local, sobre
<code>main</code> de Skynet tras la última PR fusionada de la semana, el
domingo 6 por la tarde: la de progreso pulsa el botón del estudio que
simula avanzar fases, no es un workflow real. La de la cortina es del
despliegue privado de Skynet esa misma tarde, con una conversación del
viernes, y está recortada antes del detalle de la revisión de seguridad. Las ventanas de Antigravity son inferidas de la
hora de sus mensajes, y el informe de ChatGPT es una recuperación parcial.
Las cifras de Hermes son de sus Insights, una ventana móvil de siete días;
su extractor por calendario da otras (152 prompts, 131 sesiones) y no se
suman.</small></blockquote>
