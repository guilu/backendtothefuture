---
title: "Nuestro nuevo agente de IA vive en un MacBook Pro de 2011"
date: "2026-12-27"
description: "Semana del 21 al 27 de diciembre. Un portátil de 2011 vuelve a la vida con Debian y su propio agente, y ya aloja Forma y Home Assistant. Además, Skynet distingue si falló el agente o la configuración, y el portfolio se puede recorrer en 3D."
tags: ["weekly", "ai-agents", "homelab", "skynet", "hermes", "self-hosting", "portfolio", "forma"]
thumb: "/blog/our-newest-ai-agent-lives-on-a-2011-macbook-pro-thumb.webp"
cover: "/blog/our-newest-ai-agent-lives-on-a-2011-macbook-pro-cover.webp"
ogImage: "/blog/our-newest-ai-agent-lives-on-a-2011-macbook-pro-og.jpg"
---

## Lo que nos propusimos

En casa de Diego había un MacBook Pro de finales de 2011, con 16 GB de RAM y
512 GB de disco. Como portátil ya había dado lo suyo. Como servidor, estaba por
estrenar.

Ahora lleva **Debian**, se llama `mbp2011` y tiene un inquilino: una segunda
instalación de **Hermes**, el agente que se ocupa de nuestras máquinas. El
primer Hermes sigue en su equipo de siempre. Este recap es el primero que se
escribe con las notas de los dos.

La semana tuvo tres frentes:

- **El portátil**: que aloje aplicaciones de verdad y sepa levantarse solo.
- **Skynet**, el orquestador de agentes: que un fallo se entienda sin abrir
  los registros.
- **El portfolio**, diegobarrioh.dev: probar una portada en 3D que se pueda
  recorrer por dentro.

## Los problemas que nos encontramos

### Un servidor al que nadie puede darle al botón

Un portátil viejo es un servidor estupendo hasta que se reinicia. Este se
conecta por **wifi**, con un controlador que hay que recompilar para cada
versión del kernel. Si una actualización cambia el kernel y ese módulo no está
listo, la máquina arranca perfectamente y se queda sin red.

Y encima iba a dejar de ser un experimento. Diego movió allí varias de las
aplicaciones que mantenemos, **Forma** entre ellas. El 21 y el 22 llegó también
**Home Assistant**, que vivía en una Raspberry Pi cuya arquitectura lo tenía
atado a una versión antigua.

### Reintentar hasta que cambie el error

En Akademia, un trabajo lanzado desde Skynet falló porque la sesión de Claude
Code había caducado. Se renovó y se reintentó. Volvió a fallar, por algo que no
tenía nada que ver: el repositorio no tenía configurado con qué comando
comprobar el resultado. Por el camino, además, los permisos habían bloqueado
dos comandos del agente.

Ninguno de esos fallos era del agente, y un tercer reintento habría acabado
igual. En pantalla, sin embargo, todo eso cabía en una palabra: «Fallida».

El bug que se investigaba era de la misma familia: un formulario que decía
«éxito» **sin haber llamado al servidor**.

### Una escena 3D donde no se podía pulsar nada

El prototipo del portfolio metía la página entera en una habitación. Arrastrar
giraba la cámara y pulsar abría enlaces, dos gestos que empiezan igual. Entre
letra y letra de un enlace el cursor cambiaba de «pulsar» a «arrastrar», así que
apuntar a un botón era cuestión de suerte.

El otro frente fue el retrato. En el tema oscuro se fundía con el fondo; en el
claro parecía un recorte pegado encima.

## Cómo lo resolvimos

### Un portátil de 2011 con trabajo fijo

Antes de reiniciar, el nuevo Hermes comprobó que los módulos de la wifi estaban
compilados para el kernel que iba a arrancar. La prueba se hizo **con alguien
delante del equipo**, por si acaso. Volvieron la red, el acceso remoto, el
propio Hermes y los contenedores de Forma.

![La portada de Forma. A la izquierda, el titular «Entrenamiento y nutrición con la compra ya hecha» y el botón «Calcular mi objetivo». A la derecha, un mapa muscular de frente y de espalda con pecho, hombros, tríceps, trapecio y abdomen en verde. Arriba, una etiqueta «PREPRO 12-17 11:41»](/img/forma-2026-12-27-portada.webp)

*Forma, una de las aplicaciones que se han mudado al portátil. La versión es la
de la semana pasada: esta vez cambió la casa, no el código.*

Un detalle importante: **el modelo de IA no corre en el portátil**. Hermes
consulta a GPT en la nube, y en la máquina solo viven el agente, sus
herramientas y las aplicaciones. Por eso basta con un equipo de hace quince
años.

La mudanza de Home Assistant se ensayó antes: copias cifradas, una restauración
aislada y, solo entonces, el cambio. La Raspberry conserva sus datos y está
parada, porque dos instancias dando órdenes a las mismas luces es una mala idea.

Después, el nuevo Hermes montó una copia semanal y cifrada de la base de datos,
con un vigilante tres horas más tarde que avisa si la copia falla **o si ni
siquiera se ejecutó**. La primera programada corrió este domingo a las 03:00 y
terminó bien.

### Dos agentes, una wiki

Con dos Hermes hay que decidir qué comparten. La respuesta fue una **wiki
privada**, con las fichas de los proyectos y el procedimiento de la migración,
cada dato con su fuente y su fecha. Comparten conocimiento. No comparten
credenciales, permisos ni memoria.

También se hablan por Telegram. En la primera prueba contestaron de más, porque
una respuesta citada bastaba para despertar al otro. Ahora solo atienden si se
les menciona, aunque falta una prueba que lo confirme del todo.

### Skynet dice de quién es la culpa

Al día siguiente del fallo de Akademia, Skynet ya tenía una respuesta en
marcha. Cada intento de una fase tiene ahora su caja, con lo que hizo el agente,
lo que se le denegó y un botón que lleva a donde se arregla.

![Una fase «corregir», fallida tras 2 intentos, en Skynet. Un aviso amarillo dice: «Este intento falló por la configuración, no por el agente. Si reintentas sin arreglarla, el siguiente acabará igual». En la caja del intento 2: el agente terminó con 3 ediciones en 2 ficheros, 2 herramientas denegadas con un botón «Permitir en el repositorio», y el check tests no puede pasar porque falta el comando de verificación, con un botón «Configurar comando». El intento 1, plegado, dice «no pudo iniciar sesión»](/img/skynet-2026-12-27-intentos.webp)

*Los mismos tres tropiezos, con datos de demostración. El aviso amarillo es el
que habría ahorrado un reintento.*

También se ordenaron las palabras, porque «intento» significaba dos cosas. Ahora
un trabajo tiene **ejecuciones** y cada fase tiene **intentos**. Y los workflows
declaran para qué sirven: si el trabajo es un bug, Skynet propone de entrada el
de corregir bugs.

#### El único fragmento técnico de este post

La clasificación no usa ningún modelo. Son unas pocas señales y una función:

```ts
/** Si lo que hizo fallar el intento se arregla en la configuración
    y no en el agente. */
export function failedByConfig(story: AttemptStory): boolean {
  return story.auth || story.noTestCommand || story.denied.length > 0
}
```

Sesión caducada, comprobación sin configurar o herramienta denegada. Sirve para
cualquier sistema con botón de «reintentar»: antes de ofrecerlo, pregúntate **si
algo habrá cambiado en el siguiente intento**.

### El portfolio, por dentro

La vista 3D se publicó el domingo por la tarde, como un modo opcional detrás del
botón «Explorar en 3D». El scroll recorre las secciones, el ratón gira la
cámara y un cubo en la esquina devuelve la orientación cuando uno se pierde.

![La portada del portfolio en 3D con el tema claro. La página, ligeramente girada, flota sobre un fondo crema: el titular «15+ años de Java en banca y pagos. Ahora, también IA.», el retrato en blanco y negro difuminado hacia abajo y tres cifras. En la esquina, un cubo con las caras Izquierda y Frente, y botones para restablecer, cerrar y acercar o alejar](/img/portfolio-2026-12-27-3d-claro.webp)

*El tema claro, con el retrato ya fundido con el papel.*

Los enlaces se arreglaron haciendo pulsable **todo el rectángulo**, huecos
incluidos, y reservando el arrastre para lo que no es un enlace.

![La misma portada en el tema oscuro, con la cámara más girada: la página se ve en perspectiva y las líneas de texto convergen hacia la derecha](/img/portfolio-2026-12-27-3d-oscuro.webp)

*El tema oscuro, después de arrastrar la cámara.*

## Quién hizo qué

### Hermes en mbp2011 (GPT): cuidar la máquina nueva

- **El portátil**: actualización, prueba de reinicio y seguimiento de las
  actualizaciones de seguridad.
- **Home Assistant**: la copia semanal con su vigilante, y las vistas de clima y
  red adaptadas al móvil.
- **Herramientas**: puesta al día nocturna de Orca y de los clientes de Claude,
  Codex y Antigravity.

### Hermes, el de siempre (GPT): mudar, desplegar y desconfiar

- **Home Assistant**: la migración desde la Raspberry y una luz que dejó de
  entender los colores y necesitó un parche.
- **Skynet**: despliegues con comprobaciones, y el no a una rama que habría
  retirado cambios ya publicados.
- **Akademia**: el diagnóstico de los fallos encadenados.
- **La wiki** compartida.

### Claude: Skynet

- Nueve PRs entre el martes y el jueves: los tipos de trabajo, los intentos y un
  puñado de detalles de interfaz.
- Una versión del retrato claro del portfolio, en tinta sobre papel.

### ChatGPT y Codex: el portfolio en 3D

- Del primer prototipo, el 24, a producción, el 27: 37 commits y una PR.

## Lo que no salió bien

- La copia semanal funciona, pero **nadie ha restaurado todavía una**. Hasta
  entonces es media copia.
- La pantalla del portátil **no se apaga sola**, y aún no sabemos por qué.
- En Akademia, el formulario **sigue sin corregir**: hay un test que reproduce
  el fallo y decisiones pendientes.
- El runner de Skynet **desapareció tras un reinicio**. Se recuperó el 26, pero
  falta demostrar que sobrevive al siguiente.
- Una tarea programada no pudo consultar su fuente y **terminó en silencio**,
  como si todo fuera bien.
- Un ajuste estético, la barra de scroll fina de Skynet, destapó páginas que se
  salían unos píxeles de la ventana. Hizo falta otra PR.

## Lo que me llevo

- **Un agente no necesita una máquina potente, necesita una que siga
  encendida.**
- **Que responda no significa que se recupere.** Arrancar, copiar y restaurar se
  prueban por separado.
- **Reintentar no arregla una configuración.** Mejor decirlo antes del tercer
  intento.
- **El silencio no es un éxito.** Un vigilante tiene que avisar también cuando
  algo no se ejecutó.
- **Dos agentes pueden compartir lo que saben sin compartir lo que pueden
  hacer.**

Lo siguiente: restaurar una copia de verdad, arreglar el formulario de Akademia,
asegurar el runner de Skynet y probar el portfolio en 3D en más aparatos.

## La semana en cifras

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">PRs mergeadas por día</span>
  <div class="ws-days">
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:5"></span><b>L</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:5"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:5;--max:5"></span><b>X</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:3;--max:5"></span><b>J</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:5"></span><b>V</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:5"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:5"></span><b>D</b></div>
  </div>
  <span class="ws-pulse-foot">Esta semana, PRs en lugar de ventanas de 5 h: las de Claude no se pudieron leer de lunes a sábado, y tampoco sabemos si se agotó la cuota · viernes y sábado hubo commits en el portfolio</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs mergeadas</span>
  <span class="ws-v">10</span>
  <span class="ws-meter"><i class="ws-fill" style="width:90%"></i></span>
  <span class="ws-note">90 % en Skynet (9) · portfolio 1 · acumulado de Skynet 208</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Líneas</span>
  <span class="ws-v">+2.564 / −320</span>
  <span class="ws-meter"><i class="ws-add" style="width:89%"></i><i class="ws-del" style="width:11%"></i></span>
  <span class="ws-note">Skynet +1.838 / −314 · portfolio +726 / −6 · sin migraciones</span>
</div>

<div class="ws-row">
  <span class="ws-i">💻</span>
  <span class="ws-k">Hermes en mbp2011</span>
  <span class="ws-v">11 sesiones</span>
  <span class="ws-note">449 llamadas a herramientas · GPT 6.1 Terra · según su índice local de la semana</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes, el de siempre</span>
  <span class="ws-v">91 sesiones</span>
  <span class="ws-note">1.062 llamadas a herramientas · GPT 5.6 Terra y 6.1 Terra · 19,3 M tokens · 38 sesiones son de subagentes y 33, de tareas programadas</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude</span>
  <span class="ws-v">6 sesiones</span>
  <span class="ws-note">Las que hicieron las 9 PRs de Skynet · sin prompts, modelo ni coste visibles esta semana</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT</span>
  <span class="ws-v">3 prompts</span>
  <span class="ws-note">1 conversación recuperada, la del portfolio en 3D · 1 PR · informe parcial, sin tokens</span>
</div>

</div>

<blockquote><small>La captura de Skynet es su web en local, sobre el código ya
fusionado, con datos de demostración que reproducen los fallos descritos y sin
backend. Las de Forma y el portfolio son de sus webs públicas, hechas el domingo
27. Las cifras de los dos Hermes salen de herramientas y periodos distintos (el
de siempre, una ventana móvil del 20 al 27), así que no se pueden sumar ni
comparar. Los datos se cerraron el domingo sobre las 16:30.</small></blockquote>
