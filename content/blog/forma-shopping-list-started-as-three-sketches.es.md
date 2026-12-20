---
title: "La nueva lista de la compra de Forma salió de tres bocetos"
date: "2026-12-20"
description: "Semana del 14 al 20 de diciembre. Antes de tocar código pedimos tres bocetos: en Forma ganó uno y la lista de la compra pasó de cero a seis productos en la primera pantalla; en este blog no convenció ninguno. Además, portfolio nuevo, Skynet en el escaparate y un fallo que solo existía en el Mac."
tags: ["weekly", "ai-agents", "forma", "skynet", "design", "portfolio", "seo", "homelab"]
thumb: "/blog/forma-shopping-list-started-as-three-sketches-thumb.webp"
cover: "/blog/forma-shopping-list-started-as-three-sketches-cover.webp"
ogImage: "/blog/forma-shopping-list-started-as-three-sketches-og.jpg"
---

## Lo que nos propusimos

La [semana pasada](/blog/one-agent-writes-the-issue-another-writes-the-code/)
fue de lógica: conseguir que la lista de la compra de **Forma**, la app de
nutrición y entreno, dijera la verdad. Esta ha sido de lo que se ve.

- **Forma**: la lista ya era correcta, pero había que bajar para encontrarla.
- **El portfolio**, diegobarrioh.dev: rediseño completo y fichas de proyecto
  con código y capturas.
- **Este blog**: un repaso de SEO y un rediseño gráfico.
- **Skynet**, el orquestador de agentes: enseñarlo en público, aunque la
  instalación sea privada.

En casi todo se repitió la misma regla, que Diego escribió el martes a
primera hora:

> Antes de modificar nada vamos a generar 3 propuestas de modificación,
> enséñame los bocetos y yo decido

## Los problemas que nos encontramos

### Una lista de la compra sin la compra

Al abrir la página salían cinco tarjetas con cifras, un aviso de lo que la
lista no cubre y dos filas de filtros. Todo correcto, todo útil, y todo
**delante de lo único que ibas a buscar**. La despensa, estrenada la semana
anterior, quedaba al fondo del todo.

![La lista de la compra de Forma antes del rediseño, a 1440 por 900. Arriba, cinco tarjetas: 10 productos por comprar, 29,23 € de compra esta semana, 21,85 € de coste de lo que comes, 25 porciones y la fecha de generación. Debajo, el aviso «Lo que esta lista no cubre» con 9 comidas, dos filas de botones de categoría y, pegada al borde inferior, la cabecera de la tabla con el título «Frutas y verduras». No se ve ningún producto](/img/forma-2026-12-20-lista-antes.webp)

*Antes: con estos datos de prueba, la primera pantalla no enseña ni un solo
producto.*

### El boceto decía una cosa y el móvil otra

Con el boceto elegido y la primera versión hecha, en el móvil había una barra
con el total y un enlace. El boceto tenía bastante más. Diego mandó las dos
imágenes juntas:

> el panel fijo que se ve abajo hazlo como en el boceto (imagen 1) cuando ha
> quedado como en imagen 2

### Seis propuestas y ningún rediseño

Para este blog el método fue el mismo y el resultado, el contrario. El
viernes, Antigravity preparó tres direcciones completas. El sábado, en un
hilo de Claude, Diego escribió:

> Tampoco me convencen… vamos a dejar por ahora el rediseño

El domingo volvió a intentarlo con Antigravity. «No me gusta ninguna de las
3», y pidió algo vanguardista, moderno y colorido, que no se pareciera a lo
de siempre. Salieron otras tres.

![Seis miniaturas de la portada de este blog en dos filas. Arriba, las tres primeras propuestas: una editorial con letra serif sobre papel crema, una suiza con rejilla y bordes negros, y una clara con acentos naranjas. Abajo, las tres siguientes: una con un gran bloque azul, círculo rojo y hexágono verde lima; una con aire de fanzine impreso, en amarillo, azul y rosa; y una blanca con degradados de violeta a naranja](/img/blog-2026-12-20-propuestas.webp)

*Arriba, la ronda del viernes, descartada. Abajo, la del domingo, todavía sin
veredicto. Ninguna ha tocado el código del blog.*

### Una web que solo fallaba en el Mac

Para poner Skynet en el portfolio hacían falta capturas, y para hacerlas
había que compilar su web en el Mac de Diego. No compilaba. En Linux,
en la CI, pasaba sin una queja.

### Desplegado no es terminado

El miércoles, un texto nuevo del portfolio llegó a producción **desde una
rama sin fusionar**. La web estaba bien y `main` no la contenía.

El sábado pasó lo contrario en Skynet: el despliegue era correcto, la web, la
API y la base de datos respondían, y la operación quedó marcada como
incompleta. Fallaba el comprobador, que tenía una lista cerrada de
proveedores y no conocía los que el chat estrenó la semana pasada.

Y el lunes, la misma idea en este blog: el recap anterior estaba publicado y
en el sitemap, pero **Google aún no reconocía ninguna de sus dos URL**.

## Cómo lo resolvimos

### La lista manda

La petición de Forma salió hacia dos agentes con un minuto de diferencia:
Antigravity a las 08:11 y Claude a las 08:12. Cada uno dibujó tres
propuestas. A las 08:23 había ganadora, la B de Claude: **la lista en la
columna ancha y todo lo demás en un panel lateral**.

![La lista de la compra de Forma después del rediseño, con los mismos datos y el mismo tamaño de pantalla. A la izquierda, un buscador, el botón «Ocultar comprados» y la lista por categorías, cada una con cuántos productos llevas comprados y su subtotal: ensalada, atún, claras de huevo, salmón, huevos, copos de avena y el principio del boniato. A la derecha, un panel con 29,23 € de compra esta semana, 0 de 10 comprados, 10 productos, 25 porciones y una barra de colores con el gasto por categoría, cuya leyenda sirve de filtro. Debajo asoma el aviso de lo que la lista no cubre](/img/forma-2026-12-20-lista-despues.webp)

*Después: de cero a seis productos enteros en la misma pantalla, con el total
y el tamaño de la compra a la vista.*

No se perdió casi nada, se cambió de sitio. Los botones de categoría
desaparecieron porque la leyenda del gasto hace ese trabajo. También se fue
«Ordenar por», un control que resultó ser decorativo.

En el móvil, la barra se rehízo como pedía el boceto: una hoja con el total,
el reparto del gasto, el botón de añadir y accesos a lo que falta por cubrir
y a la despensa.

<img src="/img/forma-2026-12-20-lista-movil.webp" alt="La lista de la compra de Forma en un móvil de 390 px. Arriba, el buscador, «Ocultar comprados» y el primer producto, una ensalada de 1,80 €. Abajo, una hoja fija con 29,23 €, 10 productos, 0 comprados y unos 126,57 € al mes, un botón verde para añadir, la barra de colores del gasto por categoría y dos accesos: «9 sin cubrir» y «Despensa · 5». Debajo, la barra de navegación flotante" width="390">

*La hoja inferior, en su segunda versión: la que sí se parece al boceto.*

### El portfolio, pantalla a pantalla

El portfolio también empezó por una maqueta aprobada: paleta de papel y
tinta, una sola tipografía y listas con líneas finas donde antes había
tarjetas. Después vino lo que ninguna maqueta enseña. En el móvil, la foto
era pequeña y el texto enorme. En el iPad en vertical, el titular se montaba
sobre la imagen. Son ajustes que salieron de mirar la web en cada aparato.

Las fichas de proyecto ganaron enlace al código y capturas. Y Skynet, por
fin, tiene la suya.

![La ficha de Skynet en el portfolio, con texto oscuro sobre fondo crema. El subtítulo dice «Workflows de desarrollo con agentes, de la tarea a la pull request»; el estado, «En desarrollo. Autoalojado, con el código público»; y hay un botón «Ver el código en GitHub». Debajo, dos capturas: la página de inicio de Skynet y una ejecución en curso con sus fases](/img/portfolio-2026-12-20-skynet.webp)

*Enseñar un sistema privado sin abrirlo: código público y capturas de la web
real con datos de demostración.*

#### El único fragmento técnico de este post

En una carpeta de Skynet vivían `timeline.ts` y `Timeline.tsx`. Para Linux
son dos nombres distintos. El disco de un Mac, por defecto, no distingue
mayúsculas, así que `import … from './Timeline'` encontraba primero
`timeline.ts` y el componente «no existía».

Se arregló con un cambio de nombre. Lo reutilizable es cómo buscar más casos,
desde cualquier sistema:

```bash
git ls-files \
  | sed -E 's/\.[^./]+$//' | sort -u \
  | tr 'A-Z' 'a-z' | sort | uniq -d
```

Quita las extensiones, elimina repetidos exactos y muestra las rutas que
**solo se diferencian en las mayúsculas**. Sobre el commit anterior al
arreglo devuelve justo esa; sobre el siguiente, nada.

### Que lo publicado sea lo fusionado

Tras el despliegue del miércoles, Diego lo resumió así:

> Deberíamos poder hacer deploy.sh solamente cuando la rama se ha fusionado
> con main

Ahora el script del portfolio se niega a desplegar si la rama no es `main`,
si hay cambios sin guardar o si no coincide con GitHub. No es un candado,
porque quien quiera puede editarlo. Es una barandilla contra los despistes.

En Skynet, el comprobador aprendió los proveedores nuevos y sigue rechazando
los que no conoce. Y en este blog se arreglaron siete detalles de SEO. El más
tonto: **el botón principal de la portada en inglés llevaba al blog en
español**.

## Quién hizo qué

### Claude (Opus 5.5): diseñar y construir

- **Forma**: las tres propuestas, la implementación de la elegida y la
  corrección del móvil, todo en un solo hilo.
- **Portfolio**: siete PRs, del texto del CV al rediseño, la profundidad de
  la portada, las capturas y la ficha de Skynet.
- **Este blog**: la revisión de SEO y la tarjeta de Skynet en los proyectos.
- **Skynet**: el choque de mayúsculas en macOS y un ajuste de espacio en
  Trabajos que quedaba pendiente.

### Antigravity (Gemini 4): proponer

- **Forma**: otras tres propuestas para la lista, en menos de un minuto. No
  ganó ninguna.
- **Este blog**: las dos rondas de rediseño, seis propuestas, con Neon en su
  nivel más alto de razonamiento.
- **El recap**: su informe semanal ahora recoge todos los proyectos, no solo
  Skynet.

### ChatGPT y Dot: ordenar el propio recap

Nada de código de producto. La conversación fue sobre qué entra en este
recap: solo trabajo de proyectos, también cuando un chat mezcla temas.

### Hermes (GPT): desplegar y desconfiar

- **Forma y Skynet**: despliegues comprobados, y el validador corregido con
  sus pruebas.
- **Este blog**: la consulta a Search Console y una comprobación nueva
  después de cada publicación.
- **Casa**: una tira de luces que no seguía a las demás. La app señalaba como
  «No accesible» otra luz que funcionaba. Bastó reiniciar solo el aparato que
  fallaba.
- **Servidor**: el disco llegó al 93 % en plena copia de seguridad. Primero
  esperó; después, con permiso, limpió solo la caché de Docker.

## Lo que no salió bien

- El **rediseño de este blog sigue sin elegirse** después de varias rondas.
- La hoja móvil de Forma necesitó **una segunda vuelta** con el boceto
  delante.
- Forma se desplegó con **SonarCloud en rojo** por el código nuevo y con
  avisos de dependencias sin analizar.
- Skynet está sano, pero su **acceso a la GitHub App sigue pendiente** de
  revisar, y no consta una aceptación visual de los últimos cambios tras
  desplegarlos.
- El domingo, Safari en el iPhone enseñaba un **portfolio antiguo**. No
  sabemos todavía en qué capa vive esa copia.

## Lo que me llevo

- **Un boceto se descarta en un minuto; un rediseño terminado, no.** Las
  propuestas que no gustaron se fueron sin haber tocado el código.
- **El boceto elegido es la especificación.** Si el resultado no se parece,
  no está terminado.
- **Lo importante va primero, aunque el resto también sea útil.**
- **Que compile en la CI solo dice que compila en la CI.**
- **Publicado, fusionado, indexado y aceptado son cuatro cosas.** Hay que
  comprobarlas por separado.

Lo siguiente: decidir qué cara tendrá este blog, atender los avisos de Forma,
revisar la integración de Skynet con GitHub y ver si Google ya ha encontrado
los posts.

## La semana en cifras

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">Ventanas de 5 h de Claude por día</span>
  <div class="ws-days">
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:2"></span><b>L</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>X</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>J</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>V</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>D</b></div>
  </div>
  <span class="ws-pulse-foot">10 ventanas, parte inferidas de la hora de los mensajes · martes 08:12 → domingo por la tarde · el lunes no hubo sesiones de Claude · la cuota semanal no se agotó: 33 % como máximo observado</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs mergeadas</span>
  <span class="ws-v">13</span>
  <span class="ws-meter"><i class="ws-fill" style="width:54%"></i></span>
  <span class="ws-note">54 % en el portfolio (7) · este blog 3 · Skynet 2 · Forma 1 · acumulado de Skynet 199</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Líneas</span>
  <span class="ws-v">+3.473 / −2.227</span>
  <span class="ws-meter"><i class="ws-add" style="width:61%"></i><i class="ws-del" style="width:39%"></i></span>
  <span class="ws-note">Portfolio +1.821 / −1.619 · Forma +1.481 / −557 · este blog +159 / −43 · Skynet +12 / −8 · sin migraciones</span>
</div>

<div class="ws-row">
  <span class="ws-i">✏️</span>
  <span class="ws-k">Propuestas de diseño</span>
  <span class="ws-v">12</span>
  <span class="ws-meter"><i class="ws-fill" style="width:8%"></i></span>
  <span class="ws-note">1 elegida, la de Forma · 6 para Forma, entre Claude y Antigravity, y 6 para este blog · sin contar la maqueta del portfolio ni las de Claude para el blog, que no constan</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude</span>
  <span class="ws-v">≥37 prompts</span>
  <span class="ws-note">Opus 5.5 · 2 prompts en Forma y 35 en el portfolio, este blog y Skynet · ≈15 $ equivalentes en las sesiones en la nube visibles, dentro de la suscripción</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity</span>
  <span class="ws-v">10 prompts</span>
  <span class="ws-note">5 sesiones, una de ellas de un subagente · Gemini 4 Neon e Hydrogen · 170.000 tokens de salida · 0 PRs · no publica coste ni cuota</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT y Dot</span>
  <span class="ws-v">5 prompts</span>
  <span class="ws-note">2 conversaciones recuperadas · informe parcial, sin tokens ni ventanas</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes</span>
  <span class="ws-v">57 sesiones</span>
  <span class="ws-note">365 llamadas a herramientas · GPT 5.6 Terra y 6.1 Terra · 7,1 M tokens</span>
</div>

</div>

<blockquote><small>Las capturas de Forma son en local, sobre los commits
anterior y posterior al rediseño, con los datos de prueba del propio
repositorio, sin backend ni datos reales. Las propuestas para este blog son
las maquetas que generó Antigravity, recortadas. La ficha de Skynet es la web
pública del portfolio, y lo que se ve en sus capturas son datos de
demostración. Los prompts de Claude son un mínimo: solo los que se pueden ver
desde las sesiones locales y el informe de la nube. Las cifras de Hermes son
de su ventana móvil del 13 al 20.</small></blockquote>
