# CLAUDE.md — La ruta de los tomatitos 🍅

Especificación completa del proyecto. **Todo lo que aparece aquí está decidido y cerrado con Miguel.** Los textos entre comillas «…» son **literales**: se copian tal cual, con sus emojis, puntos suspensivos y signos. No se reescriben, no se «mejoran» y no se traducen. Solo quedan por definir el PIN del panel y el dominio, que los pone Miguel al desplegar (sección 13).

---

## 0. Cómo trabajar en este proyecto

- Idioma: español de España, informal (tú). Miguel es desarrollador (Next.js, React, Node, Supabase), así que no hace falta explicarle lo básico.
- **Paso a paso.** Seguir el orden de desarrollo de la sección 12. Al terminar cada paso, se para, se resume lo hecho en pocas líneas y se espera la confirmación de Miguel antes de pasar al siguiente. No adelantar trabajo de pasos posteriores.
- Respuestas cortas y al grano, sin relleno.
- Si aparece algo que no está definido aquí, **se pregunta a Miguel**, no se inventa. Esto vale sobre todo para cualquier texto que vaya a ver ella.
- Ningún texto de la experiencia de ella se cambia sin que Miguel lo pida.

---

## 1. Qué es

Una web para el móvil con forma de gymkana. Es el regalo de Miguel («tomatito») para su novia Irene («tomatita»). Juntos se llaman «los tomatitos».

- **6 de enero de 2027 (Reyes):** Miguel le da una tarjeta con un **QR** como regalo de Navidad. El QR abre la web y empieza la **Fase 0**: ella descubre jugando que se van de finde a Granada.
- **8–10 de enero de 2027:** finde romántico en Granada. La web se convierte en una gymkana que Miguel controla desde su móvil: paradas con pistas, palabras clave, retos, fotos y frases escritas por él. Los puntos son «tomatitos» 🍅.
- **Al final:** un cierre que se abre tras la Alhambra, con marcador, tienda de vales, sus respuestas, collage automático descargable y descarga de todas las fotos.
- **La idea de fondo:** que el finde sea romántico, divertido y original, sin gastar mucho más dinero, y que Miguel le diga con palabras, a lo largo de todo el finde, lo que siente por ella.

### Contexto real del finde (para que los textos cuadren)

- Viven en Jaén, cerca de Granada (los dos conocen bien Andalucía).
- Alojamiento: piso en Granada con vistas a la Alhambra. Llegada el viernes 8 por la tarde.
- **Viernes 8, 21:00:** cena en **Mi México**, C/ Elvira, 85 (reservada).
- **Sábado 9, 20:15:** cena en **Carmen El Agua**, Placeta del Aljibe de Trillo, 7, Albaicín (reservada). **Es sorpresa: en la app de ella nunca aparece ni el nombre ni la hora.** Solo aparece en el panel de Miguel. Nada antes de la cena debe insinuar que habrá una cena especial con vistas, salvo los textos definidos para la propia parada de la cena.
- **Domingo 10, 12:00:** visita a la **Alhambra** (reservada, Palacios Nazaríes a hora exacta, hay que llevar los dos el DNI). **Es sorpresa: ella no ve la hora.** Antes, a primera hora, El Bañuelo; después, vuelta a casa.
- Las únicas horas que se le muestran a ella son la cuenta atrás de la revelación (hasta el viernes 8 a las 16:00) y la hora de Mi México (21:00). **Ninguna parada se desbloquea por hora.**

---

## 2. Reglas globales

### 2.1 Normalización de respuestas (obligatoria en TODAS)

Afecta a todo lo que escribe ella para comprobar una respuesta: la pregunta de bloqueo, las pruebas de las letras, el anagrama, «Adivina el destino», las preguntas previas y los «adivina el sitio» de las paradas, y todas las palabras clave.

- Da igual mayúsculas o minúsculas.
- Da igual con tilde o sin tilde (á→a, é→e, í→i, ó→o, ú→u, ü→u). La ñ cuenta igual que la n.
- Se ignoran los espacios al principio y al final, y los espacios repetidos por dentro se reducen a uno.
- Se ignoran los signos de puntuación sueltos (¡ ! ¿ ? . , ; :).
- Ejemplo: «JAPON», «japón» y « Japon » valen igual.
- Implementación orientativa: `trim → toLowerCase → normalize('NFD') → quitar diacríticos → quitar puntuación → colapsar espacios`.
- Si una respuesta válida tiene varias palabras, se acepta también todo junto (*pavo real* = *pavoreal*).

### 2.1 bis Mínimo de palabras

En los textos largos que escribe ella (el deseo para 2027, lo que quiere hacer antes de que acabe 2027, la pregunta del cierre y el reto 8 de las letras) el botón «Guardar» está bloqueado hasta que escriba **al menos 3 palabras**. Se comprueba también en el servidor. Los de respuesta corta no tienen mínimo: el nombre del té, el nuevo nombre del paseo, la tapa a ciegas y el número de estrellas.

### 2.2 Desbloqueo de paradas

- **Ninguna parada se desbloquea por hora.** Solo con la **palabra clave**, que Miguel le dice cuando llegan al sitio. Sin palabra clave no se abre nada.
- Miguel controla el ritmo desde su **panel** (sección 9): activa cada parada (aparece su pista), la oculta o la desbloquea él mismo.
- **Paradas fijas:** siempre forman parte de la ruta.
- **Paradas opcionales:** Miguel decide sobre la marcha si las activa o las oculta, según lo que les apetezca. Nada debe obligar a seguir un horario (por ejemplo, el viernes pueden quedarse en el piso hasta la cena).
- Si una parada se oculta, desaparece del mapa y la ruta salta a la siguiente.
- **Sin notificaciones.** Cuando Miguel activa una parada, se lo dice él en persona. Al abrir la web, ella entra directa a la parada activa.

### 2.3 Tomatitos (puntos)

| Concepto | Puntos |
|---|---|
| Cada letra conseguida en la Fase 0 (8 letras) | +5 🍅 (40 en total) |
| Completar una parada normal | +10 🍅 |
| Completar la parada de la cena del sábado | +20 🍅 |
| Bonus churros: gana ella a piedra, papel o tijera | +5 🍅 |
| Bonus Carmen de los Mártires: el pavo real abre la cola | +5 🍅 |
| Bonus tapeo: acierta la tapa a ciegas | +5 🍅 |
| Bonus Mi México: prueban algo que no habían probado nunca («Sí») | +5 🍅 |
| Regalo de Miguel desde el panel («Regalar +10 🍅») | +10 🍅 cada vez |

- Máximo con todas las paradas activas y todos los bonus, sin contar regalos: 40 + 120 + 20 = **180 🍅**.
- **Los vales no tienen precio fijo:** el total que haya reunido, sea el que sea, se reparte entre todos los vales **según lo que vale cada uno, no a partes iguales** (pesos: apapachos y juegos 1; masaje, peli y cena, desayuno 2; ruta en moto, cena hecha por mí, plan sorpresa 3; escapada y comodín 4). Sin decimales y sumando justo el total (los sueltos van a los de más peso). Así siempre puede canjearlos todos y acaba en 0 🍅. Con 180 🍅: entre 7 y 29 según el vale.
- Si en la Fase 0 acierta el destino antes de tener todas las letras, se le suman igualmente los puntos de las letras que le faltaban (40 en total).
- El contador total se ve siempre arriba a la derecha y sube con animación cada vez que gana puntos.
- Los puntos se calculan y guardan **en el servidor**.

### 2.4 Textos de enlace entre paradas

Al completar una parada, debajo del premio y en gris y cursiva, aparece un **texto de enlace** que anuncia lo siguiente. **Regla:** cada enlace solo sale si encaja con lo que viene; si no, sale el neutro. **Si lo que viene es una parada opcional, no sale ningún texto** (puede que al final no se haga y la confundiría; decidido por Miguel):

> «Te aviso cuando toque la siguiente 😉»

Tabla completa (se evalúa en el momento de completar la parada, según qué paradas estén ocultas en ese momento):

| Al acabar… | Condición | Sale |
|---|---|---|
| Apartamento | Tetería no oculta | (nada) |
| Apartamento | Tetería oculta y paseo no oculto | (nada) |
| Apartamento | Tetería y paseo ocultos | «Esta noche cambiamos de país sin salir de Granada… ¿a cuál?» |
| Tetería | Paseo no oculto | (nada) |
| Tetería | Paseo oculto | «Esta noche cambiamos de país sin salir de Granada… ¿a cuál?» |
| Paseo de los Tristes | Siempre | «Esta noche cambiamos de país sin salir de Granada… ¿a cuál?» |
| Mi México (cierre del viernes) | Siempre | «Mañana más sorpresas… 🌙» |
| Churros | Mártires no oculta | (nada) |
| Churros | Mártires oculta | «Te aviso cuando toque la siguiente 😉» |
| Carmen de los Mártires | Tapeo no oculto | (nada) |
| Carmen de los Mártires | Tapeo oculto | «Te aviso cuando toque la siguiente 😉» |
| Tapeo | Siempre | «Ahora, lo que nos apetezca… te aviso cuando toque la siguiente 😉» |
| Atardecer | Siempre | «Ahora toca ponerse guapos… aunque tú ya lo estás. Esta noche hay algo especial 🌙» |
| Cena (cierre del sábado) | Siempre (el domingo siempre tiene sorpresa) | «Mañana todavía quedan sorpresas… 🌙» |
| Bañuelo | Siempre | «Una última parada antes de despedirnos de Granada… 😊» |
| La Alhambra | Siempre | «Ya casi… queda lo último.» |

Notas:
- Para que el enlace cuadre, Miguel debe ocultar las paradas que no vayan a hacer **antes** de terminar la parada anterior. En el panel se le recuerda con una línea pequeña bajo la parada en curso: «Si vas a saltarte la siguiente, ocúltala antes de que termine esta.»
- **Caso especial de la cena:** si el atardecer está oculto, el enlace «Ahora toca ponerse guapos…» no ha salido. Entonces, al activar la cena, aparece primero ese texto y debajo la pista de la cena (sección 5.5).
- Cuando ella abre la web entre paradas (no hay ninguna activa), ve el mapa y, debajo de los tomatitos, el último texto de enlace que le salió.

### 2.5 Frases de Miguel

Cada parada tiene **una frase escrita por Miguel**, que es el premio. Aparece al completar los retos y pulsar «Reclamar premio 🎁», dentro de un sobre que se abre con animación, en letra manuscrita y firmada con 🍅. La cena del sábado tiene una **carta** larga en lugar de frase.

### 2.6 Pantalla de palabra clave (texto común)

En todas las paradas, salvo el apartamento (que tiene texto propio), la pantalla de palabra clave dice:

> «Cuando lleguemos, pídeme la palabra secreta 🔑»

### 2.7 Pistas sin iconos

Las **pistas** (las que salen tras 3 fallos, las pistas de adivinar el sitio y los textos de fallo que orientan hacia la respuesta) **no llevan emojis ni iconos**, porque destripan la respuesta. Los textos de este documento ya están escritos así: copiarlos tal cual. El resto de textos (pantallas, frases, enlaces) mantiene sus emojis.

### 2.8 Nada de Granada antes de la revelación

Hasta que ella acierte el anagrama (o el destino), **no puede aparecer nada que delate Granada ni la Alhambra**:
- Ni granadas (la fruta), ni la Alhambra, ni la palabra «Granada» o «Alhambra» en adornos, pegatinas, iconos flotantes, fondos, ilustraciones o textos.
- **Adornos permitidos antes de la revelación:** tomatitos, corazones, estrellas, motos, avioncitos de papel, regalos y lazos.
- A partir de la revelación entra todo lo de Granada (pegatinas «Granada 2027», granadas, Alhambra, plano ilustrado…).
- **Fuera de la web:** el dominio, el `<title>` de la página, el favicon y la vista previa del enlace (Open Graph) no pueden llevar nada de Granada ni de la Alhambra. El favicon es un tomatito.
- **Título de la pestaña:** «Un regalo para ti 🎁» hasta la revelación; «La ruta de los tomatitos» desde la revelación. La vista previa del enlace (Open Graph) siempre con el neutro, «Un regalo para ti 🎁», porque se genera una sola vez.
- **El nombre «La ruta de los tomatitos»** aparece por primera vez en la revelación, como sello arriba del billete («La ruta de los tomatitos 🍅»). A partir de ahí se usa normal (mapa, cierre, collage). Antes no sale (en el juego de las letras el título es «¿Adónde nos vamos?»).
- El cliente de ella no recibe ningún dato de Granada antes de la revelación (ni nombres de paradas, ni imágenes del mapa).

### 2.8 bis Botón de foto libre

- Icono **pequeño 📷**, fijo en la **esquina inferior derecha**, discreto.
- **Aparece a partir de que Miguel active la primera parada del viernes.** Antes no existe, para que no se cuelen fotos de casa en el collage.
- Permite subir fotos en cualquier momento, sin reto. Esas fotos («libres») van al mismo collage y a la descarga final.
- **Borrar fotos libres:** en el menú del 📷, además de «Abrir la cámara 📷» y «Elegir de la galería 🖼️», sale «Mis fotos 🗂️» (si ya tiene alguna): sus fotos libres en cuadrícula, cada una con «Borrar» y la confirmación «¿Borrar esta foto?». Para cambiar una, la borra y hace otra. Miguel también las puede borrar desde el panel (tarjeta «Fotos»). Al borrarla sale del collage y de la descarga, y deja hueco para otra.
- **Desaparece al acabar el viaje** (en cuanto la Alhambra está superada) y cuando las fotos libres llenan su hueco. **Tope de 30 fotos en total**, el del collage: se guarda sitio para la foto de cada reto de las paradas que no estén ocultas (con todas, 11), así que las libres pueden ser como mucho 30 menos esas. Las fotos de los retos siempre se pueden hacer.

---

## 3. Fase 0 — Reyes (6 de enero, en casa)

Flujo: **Intro → Bloqueo → Juego de las letras → Anagrama → Revelación → Maleta → Mapa (espera hasta el viernes)**.

Ella todavía no sabe nada del viaje. Funciona desde que escanea el QR, sin bloqueos por fecha. El progreso se guarda en el servidor: si cierra y vuelve a entrar, continúa donde lo dejó.

### 3.1 Bloqueo

- Texto: «Tienes un regalo pendiente… pero antes, una pregunta importante 🎁»
- Pregunta: «¿Estás preparada para tu regalo?»
- Dos botones: «SÍ» y «NO». El «NO» parece desactivado (gris, apagado) a modo de broma, pero se puede pulsar.
- Si pulsa «NO»: «Pues es lo que hay»
- Si pulsa «SÍ»: «Excelente decisión bombón… sigamos con el juego 😘» → pasa sola al juego de las letras.

### 3.2 Juego de las letras

**Mecánica:**
- Hay **8 pruebas**. Cada prueba superada le da **una letra** y **+5 🍅**.
- La palabra que forman es **ALHAMBRA**.
- Las letras salen en este orden, desordenadas a propósito (la M y la H al final para que no lo vea venir): **A · R · L · A · B · A · M · H**.
- Las pruebas se hacen **en orden**: al superar una, se abre la siguiente.
- Con las 8 letras, tiene que **ordenarlas** arrastrándolas para formar *ALHAMBRA* (sección 3.3).
- **Pista:** en las pruebas con respuesta, después de **3 fallos** aparece el botón «💡 Pista».
- **Saltar un minijuego:** si pierde 3 veces Atrapa tomatitos o Simón dice, le sale el botón «Saltar este juego ⏭️» debajo del juego (no mientras juega ni una vez ganado), que le da la letra y sus 5 🍅 igual. (El Memory no se puede perder.)
- Los minijuegos (Memory, Simón dice y Atrapa tomatitos) van en la 3, la 5 y la 6. (El botón «¿Ya lo sabes? Adivina el destino» está quitado, sección 3.4.)

**Las 8 pruebas:**

| # | Letra | Tipo | Enunciado | Respuestas válidas | Pista (tras 3 fallos) |
|---|---|---|---|---|---|
| 1 | A | ❓ Pregunta sobre vosotros | «¿Cuál es nuestro viaje soñado?» | *Japón* | «Drift y uwu» |
| 2 | R | 🧩 Acertijo | «Me llevas en la cabeza y no soy sombrero; si te vas al suelo, soy yo quien da la cara.» | *casco*, *el casco*, *un casco* | «Sin mí, ni se te ocurra arrancar la moto» |
| 3 | L | 🃏 Memory | 12 cartas boca abajo (6 parejas). Se supera al emparejar todas. | — | — |
| 4 | A | ❓ Pregunta sobre vosotros | «¿Cuál es la marca de tubo de escape que quiero ponerle a la moto?» | *Ixil* | «Si no lo sabes me tienes que hacer la del tucán...» |
| 5 | B | 🎵 Simón dice | «Repite la secuencia de los tomatitos 🍅» (minijuego, ver abajo) | — | — |
| 6 | A | 🧺 Atrapa tomatitos | «Atrapa 25 tomatitos antes de que se acabe el tiempo 🍅» (minijuego, ver abajo) | — | — |
| 7 | M | 🧩 Acertijo | «Tengo agujas y no sé coser, tengo números y no sé contar.» | *reloj*, *un reloj*, *el reloj* | «Me miras cuando llegas tarde» |
| 8 | H | 💌 Reto final | Escribir en una frase por qué te quiere. | Cualquier frase de **mínimo 3 palabras** (el botón no se activa antes), para que no pase sin escribirla | — |

- **Memory:** 12 cartas con dorso de tomatito. Al darles la vuelta salen 6 parejas: 🍅 🏍️ ⭐ ❤️ 🌙 🎁.
- **Atrapa tomatitos (prueba 6):** caen tomatitos 🍅 y alguna zanahoria 🥕. Tiene 25 segundos para atrapar 25 tomatitos tocándolos. El juego solo se acaba al ganar o al terminarse el tiempo. También caen manzanas rojas 🍎, que se confunden con el tomate: cada zanahoria resta 2 y cada manzana resta 1. Entre zanahorias y manzanas son 4 de cada 10 cosas que caen. Botón «¡Empezar!». Si se acaba el tiempo: «¡Casi! Prueba otra vez 💪» y botón «Otra vez». Sustituye al acertijo del agujero.
- **Simón dice (prueba 5):** cuatro botones de colores que se iluminan con su nota; tiene que repetir la secuencia, que empieza con 2 luces, crece en una cada ronda y va cada vez más rápida, hasta 10. Los cuatro colores salen repartidos (casi las mismas veces, todos en las primeras luces y nunca tres iguales seguidas). Arriba, 9 tomatitos (uno por secuencia) que se rellenan al acertar cada secuencia (empiezan todos vacíos). Tras acertar una, ~1 s de pausa y ~1 s más antes de enseñar la siguiente. Si se equivoca, sale «¡Casi! Prueba otra vez 💪» un momento y se le repite la misma secuencia para que lo intente otra vez (no vuelve al principio). Cada fallo cuenta para «Saltar este juego ⏭️». Botón «¡Empezar!».
- La respuesta del reto 8 se guarda y se muestra en el panel de Miguel.

### 3.3 Anagrama

- Al conseguir las 8 letras: «¡Ya tienes todas las letras! Ordénalas y descubre qué nos espera 🧳»
- Las 8 fichas se sueltan y se mezclan; ella las arrastra a 8 casillas.
- **Si las coloca todas y el orden no es *ALHAMBRA*:** las fichas tiemblan y **se quedan donde estaban** (no se desordenan), para que pueda seguir moviéndolas. Puede quitar cualquier letra tocándola o sacándola de su casilla, y tiene los botones «⌫ Borrar» (la última) y «Borrar todo». Texto: «Casi… prueba otro orden 🤔»
- **Si acierta:** las fichas se iluminan una a una, estalla el confeti y sale en dos partes: arriba, grande, «¡LA ALHAMBRA! 😍» y debajo «Prepárate, que este finde la vas a tener muy cerquita…» → revelación.

### 3.4 Adivina el destino (quitado)

**Quitado por decisión de Miguel:** el botón «¿Ya lo sabes? Adivina el destino» no sale en la pantalla de las letras, y el servidor no deja adivinar. La única forma de llegar a la revelación es el anagrama. Lo de abajo queda como referencia, por si se recupera.

- Botón secundario pequeño: «¿Ya lo sabes? Adivina el destino». No aparece hasta superar los minijuegos (pruebas 3, 5 y 6).
- Respuestas válidas: *Alhambra*, *la Alhambra* o *Granada*.
  - Si escribe *Alhambra*: sale el texto de acierto del anagrama (arriba «¡LA ALHAMBRA! 😍», debajo «Prepárate, que este finde la vas a tener muy cerquita…») → revelación.
  - Si escribe *Granada*: va directa a la revelación.
  - En ambos casos se le suman los puntos de las letras que le faltaban.
- Si falla:

| Escribe | Respuesta |
|---|---|
| Jaén | «Jaén ya lo tenemos muy visto 😜» |
| Japón | «Ojalá… pero ese lo dejamos para más adelante 😉» |
| Cualquier otra cosa | «Frío, frío 🥶» |

### 3.5 Revelación

- Titular: «¡Nos vamos a Granada! Del 8 al 10 de enero, solos tú y yo.»
- Mensaje de Miguel:
  > «Este año los Reyes han venido con un regalo un poco distinto, un finde entero para nosotros dos. Sin prisas, sin planes de nadie más, solo tú y yo. Te lo mereces todo, tomatita, y esto es solo el principio. Ve preparando la maleta… 🍅»
- Cuenta atrás en directo hasta el **viernes 8 de enero de 2027 a las 16:00, hora de Madrid** (Europe/Madrid): días, horas, minutos y segundos.
- Cuando la cuenta atrás llega a cero, en su lugar sale: «¡Hoy es el día! 🧳 La aventura empieza en cuanto lleguemos.»
- Botón: «Preparar la maleta 🧳»

### 3.6 Maleta

Lista para ir marcando. Las marcas se guardan y se mantienen si vuelve a entrar otro día.

- Un conjunto para una cena informal
- Otro conjunto para una formal
- Calzado cómodo para andar cuesta arriba
- Abrigo
- Cargador del móvil, porque la aventura sigue allí
- Mudas… menos el tirachinas del Playboy 😏

Con todo marcado: «¡Lista para la aventura!». Botón «Seguir ➜», que lleva al mapa: **desactivado hasta que estén marcadas todas las casillas**.

### 3.7 Espera hasta el viernes (mapa)

Cada vez que abra la web entre Reyes y el viernes, entra al mapa de progreso con:
- El texto: «La aventura continúa el 8 de enero. Guarda este enlace.»
- Una cuenta atrás pequeña (la misma de la revelación; al llegar a cero, «¡Hoy es el día! 🧳 La aventura empieza en cuanto lleguemos.»).
- Dos iconos para volver a ver **el billete** (revelación) y **la maleta**.
- Las paradas del finde con candado y **sin nombre** («???»).

---

## 4. Fase 1 — Viernes 8

| # | Parada | Tipo | Palabra clave |
|---|---|---|---|
| 1 | Llegada al piso | **Fija** | *Nidito* |
| 2 | Tetería (C/ Calderería Nueva) | Opcional | *Hierbabuena* |
| 3 | Paseo de los Tristes | Opcional | *Darro* |
| 4 | Cena en Mi México (21:00) | **Fija** | *Tequila* |

### 4.1 Parada 1 · Llegada al piso (fija)

- **Al activarla:** no tiene pista. Va directa a la palabra clave con este texto propio: «¡Hemos llegado! 🗝️ Pídeme la palabra secreta para entrar en nuestro castillo.»
- **Palabra clave:** *Nidito*
- **Pantalla:**
  - Título: «Bienvenida a nuestro castillo para este finde 🍅»
  - Texto: «Mira por la ventana… esas son nuestras vistas hasta el domingo.»
- **Reto:** 📷 una foto de los dos en la ventana o el balcón, con la Alhambra de fondo.
- **Frase de Miguel:** «Llevo semanas mordiéndome la lengua para no contarte nada. Verte aquí, con estas vistas, ya ha merecido la pena. Te quiero, tomatita.»
- **Puntos:** +10 🍅
- Al activar esta parada aparece por primera vez el botón 📷 de fotos libres.

### 4.2 Parada 2 · Tetería (opcional)

- **Pista (al activarse):** «En la calle de los que hacían calderos, hoy huele a menta y a especias. Allí te espera algo caliente y no soy yo…»
- **Adivina el sitio (opcional para ella):** debajo de la pista, la pregunta «¿Adónde crees que vamos?» con un campo y el enlace pequeño «Ya lo veré al llegar», para pasar sin contestar. No bloquea nada.
  - Respuesta válida: *tetería*
  - Si acierta: «¡Premio! A ver si adivinas también qué té voy a pedir 😏»
  - Si falla: «Frío, frío… huele a menta, recuerda»
- **Palabra clave:** *Hierbabuena*
- **Pantalla:** «Hoy no hay prisa. Solo té, dulces y nosotros.»
- **Retos:**
  1. ✍️ Pedir el té con el nombre más raro de la carta y escribir el nombre en la web.
  2. 📷 Una foto brindando con los vasos de té.
- **Frase de Miguel:** «Contigo hasta las tardes sin plan se convierten en mis favoritas.»
- **Puntos:** +10 🍅

### 4.3 Parada 3 · Paseo de los Tristes (opcional)

- **Pista (al activarse):** «Esta noche bajamos junto al río, a un rincón donde la Alhambra se enciende justo encima de nosotros.»
- **Palabra clave:** *Darro*
- **Pantalla:** «Dicen que este paseo se llama así por los entierros que pasaban por aquí hacia el cementerio. Esta noche vamos a cambiarle el nombre.»
- **Retos:**
  1. 📷 Un beso con la Alhambra iluminada detrás, en foto.
  2. ✍️ Escribir el nuevo nombre que le pondría al paseo (vale cualquier respuesta).
- **Frase de Miguel:** «No hay vista en Granada que me guste más que la de tu cara cuando te sorprendo.»
- **Puntos:** +10 🍅

### 4.4 Parada 4 · Cena en Mi México (fija)

- **Pregunta previa (al activarse):** «Esta noche cambiamos de país sin salir de Granada. ¿A cuál?»
  - Respuestas válidas: *México*, *Méjico*.
  - Si falla: «andale andaleeeee yiiihaaaa»
  - Si acierta, se revela: «Mesa reservada en Mi México, calle Elvira · 21:00 🌮»
  - La palabra clave no aparece hasta que acierte la pregunta. Si llegan al restaurante sin que la haya acertado, Miguel la abre con «Desbloquear ahora».
- **Palabra clave al llegar:** *Tequila*
- **Pantalla:** «Primera cena del finde. Brindemos por todo lo que nos queda por vivir.»
- **Retos** (sin nada que escribir, para que en la cena no esté con el móvil):
  1. 📷 Brindis con foto: «Brindemos 🥂».
  2. 🎮 «Probemos algo que no hayamos probado nunca», con dos botones, «Sí» y «No». Vale cualquiera de los dos para reclamar el premio; con «Sí», **+5 🍅 extra**; con «No», nada.
- **Frase de Miguel:** «Da igual el país, mi sitio favorito del mundo es la mesa en la que estés tú.»
- **Puntos:** +10 🍅 (+5 de bonus)
- **Cierre del día:** según la tabla de la sección 2.4.

---

## 5. Fase 2 — Sábado 9

| # | Parada | Tipo | Palabra clave |
|---|---|---|---|
| 1 | Churros | Opcional | *Chocolate* (antes, acertar *churros*) |
| 2 | Carmen de los Mártires | Opcional | *Pavo real* |
| 3 | Tapeo (un solo bar) | Opcional | *Caña* |
| 4 | Atardecer en el Mirador de San Miguel Alto | Opcional | *Atardecer* |
| 5 | Cena sorpresa (Carmen El Agua, 20:15) | **Fija** | *Tomatitos* |

### 5.1 Parada 1 · Churros (opcional)

- **Pregunta previa (al despertar, cuando Miguel la activa):** «Buenos días, tomatita. Hoy el desayuno es redondo, se moja y no es una galleta…»
  - Respuestas válidas: *churros*, *churro*, *churros con chocolate*.
  - Si falla: «Frío, frío… piensa en algo que se moja en chocolate»
  - La palabra clave no aparece hasta que acierte la pregunta. Si llegan a la churrería sin que la haya acertado, Miguel la abre con «Desbloquear ahora».
- **Palabra clave al llegar:** *Chocolate*
- **Pantalla:** «El día de hoy empieza dulce. Como tú.»
- **Retos:**
  1. 📷 Foto mojando el primer churro.
  2. 🎮 Duelo: el último churro se lo lleva quien gane a piedra, papel o tijera. Ella marca quién ganó con dos botones grandes, «He ganado yo» y «Ha ganado él». Si gana ella: **+5 🍅 extra**.
- **Frase de Miguel:** «Despertarme a tu lado ya era el plan perfecto. Lo demás es un extra.»
- **Puntos:** +10 🍅 (+5 de bonus)

### 5.2 Parada 2 · Carmen de los Mártires (opcional)

- **Pista (al activarse):** «Un jardín escondido en la colina de la Alhambra, donde los pavos reales pasean como si fuera suyo.»
- **Adivina el sitio (opcional para ella):** debajo de la pista, «¿Adónde crees que vamos?» con campo y el enlace «Ya lo veré al llegar». No bloquea nada.
  - Respuestas válidas: *Carmen de los Mártires*, *los Mártires*, *Mártires*
  - Si acierta: «¡Exacto! Te conoces Granada mejor de lo que pensaba 😏»
  - Si falla: «Casi… sigue buscando a los pavos reales»
- **Palabra clave:** *Pavo real*
- **Pantalla:** «Bienvenida a uno de los rincones más bonitos de Granada. Hoy es nuestro jardín secreto.»
- **Retos:**
  1. 📷 Caza del pavo real: una foto con un pavo real detrás. Si consigue que abra la cola, **+5 🍅 extra**: ella lo marca con un check, «¡Ha abierto la cola!».
  2. ✍️ Buscar el lago y escribir juntos en la web un deseo para este 2027. Se guarda y sale en el cierre. «Guardar» bloqueado hasta escribir al menos 3 palabras.
- **Frase de Miguel:** «Mi deseo para este año ya lo tengo delante: seguir sumando días como este contigo.»
- **Puntos:** +10 🍅 (+5 de bonus)

### 5.3 Parada 3 · Tapeo (opcional)

- **Pista (al activarse):** «Hora de comer… hoy toca tapeo 🍻» (sin pregunta).
- Es **un solo bar**.
- **Palabra clave al llegar:** *Caña*
- **Pantalla:** «Aquí la tapa viene de regalo… y la compañía también.»
- **Reto: la tapa a ciegas**
  1. ✍️ Antes de que traigan la primera tapa, ella escribe qué cree que les van a poner.
  2. 🎮 Cuando llega, la web le pregunta «¿Acertaste?» (Sí / No). Si acertó: **+5 🍅 extra**.
  3. 📷 Foto de la tapa (o de los dos con ella).
- **Frase de Miguel:** «Me da igual el bar, la tapa o la ciudad. Si estás tú, ya es mi plan favorito.»
- **Puntos:** +10 🍅 (+5 de bonus)

### 5.4 Parada 4 · Atardecer en San Miguel Alto (opcional)

- **Pista (al activarse):** «Hoy el sol se despide desde lo más alto. Sube conmigo, por las cuevas, hasta donde Granada se ve entera.» (sin pregunta).
- **Palabra clave:** *Atardecer*
- **Pantalla:** «Desde aquí se ve toda Granada… pero yo voy a estar mirando a otro sitio.»
- **Retos:**
  1. 📷 Una foto de los dos a contraluz con el atardecer.
  2. ✍️ Escribir una cosa que quiera hacer contigo antes de que acabe 2027. Se guarda y le vuelve a salir en el cierre. «Guardar» bloqueado hasta escribir al menos 3 palabras.
- **Frase de Miguel:** «Cada atardecer que veo contigo me parece el más bonito, y luego llega el siguiente y lo supera.»
- **Puntos:** +10 🍅

### 5.5 Parada 5 · Cena sorpresa (fija)

**Muy importante:** la cena es especial y es sorpresa. En la app de ella **nunca** aparece el nombre del restaurante ni la hora. No se mezcla con ningún otro plan: no hay mirador ni reto antes.

- **Cuándo se activa:** Miguel la activa **cuando toca empezar a arreglarse**, no cuando ya están listos.
- **Al activarse:**
  - Si el atardecer estaba oculto, sale primero: «Ahora toca ponerse guapos… aunque tú ya lo estás. Esta noche hay algo especial 🌙»
  - Pista (siempre): «Esta noche te llevo a un sitio especial. No preguntes, solo déjate llevar 🌙»
- **Palabra clave al llegar a la puerta:** *Tomatitos*
- **Pantalla:** «Esta noche no hay retos. Solo tú, yo y estas vistas.»
- **Durante la cena:**
  - Nada de juegos.
  - 📷 Una foto de los dos en la mesa (es **la foto central** del collage).
  - Después de la foto sale: «Disfruta de la cena… cuando llegue el postre, hay algo para ti 💌»
  - **La carta la abre Miguel:** en su panel tiene el botón «Abrir carta 💌». Cuando lo pulsa, a ella le aparece el botón **«Ábrelo ahora 💌»**.
- **Sorpresa física (fuera de la app, solo la ve Miguel):** Miguel tiene reservado en el restaurante un menú degustación que ella no se espera y una rosa. El plan es pedir que **saquen la rosa con el postre** y que Miguel pulse «Abrir carta 💌» en ese mismo momento, para que la rosa y la carta lleguen a la vez. Nada de esto aparece nunca en la app de ella.
- **Premio: la carta de Miguel**, que se abre con ese botón:

  > «Tomatita:
  >
  > Sabes que a mí lo de decir las cosas con palabras me cuesta. Soy más de demostrarlo. Pero hoy quiero decírtelo bien claro, por escrito, para que lo puedas leer todas las veces que quieras.
  >
  > Te quiero. Me encanta cómo eres, cómo me cuidas y cómo haces que todo sea más fácil a tu lado. Contigo tengo todo lo que buscaba, y cada día me doy más cuenta.
  >
  > Este finde es solo una excusa para parar el mundo un rato y que sepas lo importante que eres para mí. Nos quedan muchos planes por cumplir: Japón, rutas en moto y todo lo que se nos ocurra por el camino.
  >
  > Gracias por elegirme. Yo te elijo a ti, hoy y todos los días.
  >
  > Tu tomatito 🍅»

- **Puntos:** +20 🍅, al abrir la carta.
- **Cierre del día:** según la tabla de la sección 2.4.

---

## 6. Fase 3 — Domingo 10

| # | Parada | Tipo | Palabra clave |
|---|---|---|---|
| 1 | El Bañuelo (baños árabes, Carrera del Darro) | Opcional | *Estrellas* |
| 2 | La Alhambra (12:00) | **Fija** | *Leones* |

La Alhambra es la última parada. Al terminarla se abre el cierre (6.3), que no es una parada.

### 6.1 Parada 1 · El Bañuelo (opcional)

- **Pista (al activarse):** «Antes de irnos, un secreto de hace casi mil años escondido junto al río: unos baños árabes con estrellas en el techo.»
- **Palabra clave al llegar:** *Estrellas*
- **Pantalla:** «Aquí la gente venía a relajarse hace siglos. Hoy nos toca a nosotros, aunque sea sin agua 😄»
- **Retos:**
  1. ✍️ Contar cuántos tragaluces en forma de estrella ve en la sala principal y escribir el número. Vale cualquier número; es para que mire hacia arriba.
  2. 📷 Una foto de los dos bajo los arcos.
- **Frase de Miguel:** «Ni todas las estrellas juntas me iluminan tanto como tu sonrisa»
- **Puntos:** +10 🍅

### 6.2 Parada 2 · La Alhambra (fija)

- **Reservada a las 12:00.** Ella **no ve la hora** (es sorpresa). En el panel, la tarjeta lleva esta nota fija: «Alhambra 12:00. La entrada a los Palacios Nazaríes es a hora exacta. Llevad los dos el DNI. Al acabar, buscad un rincón tranquilo y abre el cofre.» Lo del DNI se lo dice Miguel sin dar pistas (por ejemplo, «llévate el DNI por si acaso»).
- **Pista (al activarse):** «Hoy no la vamos a mirar desde lejos. Hoy vamos a entrar.»
- **Adivina el sitio (opcional para ella):** «¿Adónde crees que vamos?» con campo y el enlace «Ya lo veré al llegar».
  - Respuestas válidas: *Alhambra*, *la Alhambra*
  - Si acierta: «¡Premio! La primera vez que entro, y es a tu lado 😍»
  - Si falla: «Frío, frío… llevas todo el finde mirándola»
- **Palabra clave:** *Leones*
- **Pantalla:** «Llevamos todo el finde mirándola desde fuera… hoy es nuestra 🏰»
- **Reto:** 📷 «Una foto de los dos en tu rincón favorito de la Alhambra 📷»
- **Frase de Miguel:** «Te he traído a ver el sitio más bonito de Granada, y aun así lo que más me ha gustado hoy has sido tú.»
- **Puntos:** +10 🍅
- **Nombre corto** (mapa y collage): «La Alhambra».

### 6.3 El cierre (no es una parada)

Se abre al terminar la Alhambra, cuando Miguel pulsa «Abrir el cofre 🎁» en su panel. No tiene palabra clave. Cada paso es una pantalla y se avanza con su botón.

0. Tras completar la Alhambra, ella ve su frase y el enlace «Ya casi… queda lo último.». Espera a que Miguel abra el cofre.
1. **El cofre** (cuando Miguel lo abre, le llega al instante):
   - Texto: «Tengo una última cosa para ti… 🎁»
   - Botón: «Abrir el cofre ✨». Al pulsarlo, el cofre se abre y salen disparados tomatitos, corazones y estrellas; los tomatitos aparecen con medalla.
2. **Marcador:**
   - «Fin de la ruta de los tomatitos 🍅»
   - «Granada, 8–10 de enero de 2027»
   - Contador de 0 al total ganado (no baja aunque luego canjee vales), con el rótulo único «¡Tomatita legendaria! 🏆»
   - Botón: «Ver mis premios 🎁»
3. **Tienda:**
   - Título: «La tienda de los tomatitos»
   - Texto: «Canjea tus tomatitos por lo que quieras… te los debo 😏»
   - Vales (10): un masaje · tú eliges peli y cena una noche · una ruta en moto donde tú digas · una sesión de apapachos · un desayuno en la cama · una cena hecha por mí, la que tú elijas · un plan sorpresa organizado por mí · una escapada de un día donde tú digas · una noche de juegos de mesa o videojuegos · un comodín, un sí a lo que tú pidas. Cada uno cuesta su parte de lo que haya reunido, unos más que otros (sección 2.3)
   - Botón «Canjear» en cada vale; canjear **gasta** sus tomatitos y siempre le llegan para todos. Al canjear, el contador baja con animación, el vale se marca con un sello rojo «Canjeado» y aparece en el panel de Miguel. Además, al canjear, en el móvil de ella se abre el menú de compartir con la imagen del vale y el texto «Tomatita ha solicitado un vale, [vale] 🎟️», para que lo mande ella desde su WhatsApp al chat de Miguel (si el móvil no deja compartir, la imagen se guarda: en Android se descarga; en iPhone, menú de compartir para «Guardar imagen»).
   - Botón: «Seguir ➜»
   - **Icono 🎟️:** una vez vista la tienda por primera vez, sale siempre arriba, al lado del contador de tomatitos, aunque no haya canjeado nada. Abre la tienda para canjear los que queden (con todos canjeados se titula «Mis vales»). (Sin botón «Guardar mis vales», cada vale se guarda al canjearlo.)
4. **La pregunta** (en su propia pantalla; no es un reto de la Alhambra, para que la parada no se quede a medias):
   - Texto: «Escribe qué es lo que más te ha gustado del finde ✍️», con campo de libreta y botón «Guardar». «Guardar» bloqueado hasta escribir al menos 3 palabras. Solo sale la primera vez.
5. **Sus respuestas:**
   - Título: «Lo que me has dicho este finde»
   - Pósits: «Nuestro deseo para 2027» (Carmen de los Mártires, 5.2), «Lo que quiero hacer contigo antes de que acabe el año» (atardecer, 5.4) y «Lo que más me ha gustado del finde» (la pregunta anterior). Si una parada se ocultó, su pósit no aparece.
   - Botón: «Seguir ➜»
6. **Collage:** se monta animado (sección 10), con «Descargar collage 📥» y el secundario «Descargar todas las fotos 📁» (sección 10.3). Botón: «Una última cosa… ➜»
7. **Mensaje final de Miguel:** aparece escribiéndose poco a poco, en letra manuscrita (Caveat), con firma 🍅:

   > «Y así termina la ruta de los tomatitos… pero no lo nuestro.
   >
   > Hace un rato estábamos dentro del sitio que llevamos todo el finde mirando desde fuera, y he pensado que contigo me pasa igual: cada día te conozco un poco más por dentro, y cada día me gustas más.
   >
   > Esto ha sido solo el primer capítulo de 2027. Gracias por jugar conmigo, por reírte conmigo y por ser tú.
   >
   > Te quiero, tomatita 🍅»

   Al terminar: los tomatitos abrazados y confeti suave.

---

## 7. Resumen de respuestas y palabras clave

| Fase | Dónde | Respuestas válidas | Palabra clave |
|---|---|---|---|
| 0 | Bloqueo | botón «SÍ» | — |
| 0 | Prueba 1 | *Japón* | — |
| 0 | Prueba 2 | *casco* / *el casco* / *un casco* | — |
| 0 | Prueba 3 | minijuego Memory | — |
| 0 | Prueba 4 | *Ixil* | — |
| 0 | Prueba 5 | minijuego «Simón dice» | — |
| 0 | Prueba 6 | minijuego «Atrapa tomatitos» | — |
| 0 | Prueba 7 | *reloj* / *un reloj* / *el reloj* | — |
| 0 | Prueba 8 | cualquier texto | — |
| 0 | Anagrama | *ALHAMBRA* | — |
| 0 | Adivina el destino (quitado) | — | — |
| 1 | Piso | — | *Nidito* |
| 1 | Tetería | (adivinar, opcional) *tetería* | *Hierbabuena* |
| 1 | Paseo de los Tristes | — | *Darro* |
| 1 | Mi México | *México* / *Méjico* | *Tequila* |
| 2 | Churros | *churros* / *churro* / *churros con chocolate* | *Chocolate* |
| 2 | Carmen de los Mártires | (adivinar, opcional) *Carmen de los Mártires* / *los Mártires* / *Mártires* | *Pavo real* |
| 2 | Tapeo | — | *Caña* |
| 2 | San Miguel Alto | — | *Atardecer* |
| 2 | Cena sorpresa | — | *Tomatitos* |
| 3 | El Bañuelo | — | *Estrellas* |
| 3 | La Alhambra | (adivinar, opcional) *Alhambra* / *la Alhambra* | *Leones* |

---

## 8. Diseño

### 8.1 Identidad visual

- **Nombre:** «La ruta de los tomatitos».
- **Estilo:** cuaderno de viaje ilustrado, cálido, con un punto de juego. Tiene que parecer hecho a mano para ella, no una app genérica. **Muchos adornos e iconos.**
- **Colores:**
  - Rojo tomate: color principal (botones, tomatitos, detalles).
  - Crema cálido: fondo, como papel.
  - Verde hoja: acento (hojitas del tomate, checks).
  - Tierra/terracota: guiños a Granada y la Alhambra (solo después de la revelación).
- **Tipografía (Google Fonts):** **Caveat** como manuscrita, para títulos y frases de Miguel (que parezca «su letra»), y **Nunito** como redonda y legible para el resto.
- **Mascota:** dos tomatitos dibujados en SVG (él y ella), cogidos de la mano. Aparecen celebrando en cada parada superada y cambian de pose según la pantalla: asomando, con gafas de sol y maleta, con medalla…
- **Ilustraciones de cabecera de cada parada:** un piso con ventana para el apartamento, una tetera, un farol junto al río para el Paseo de los Tristes, un sombrero o un taco para Mi México, un churro con su taza, un pavo real, una caña con tapa, un sol poniéndose, una copa de vino para la cena, el techo de estrellas del Bañuelo, la fuente del Patio de los Leones bajo un arco nazarí para la Alhambra (icono del mapa: un arco nazarí) y un cofre para el cierre.
- **Formato:** solo móvil, vertical. En escritorio basta con centrarla a ancho de móvil.
- **Sin scroll** en las pantallas que no sean largas: se ajustan al alto del móvil. Las largas (billete, maleta, mapa, retos, cartas) sí se deslizan. Para que valga en cualquier móvil y con cualquier tamaño de letra, si una pantalla corta no cabe se encoge entera en proporción hasta caber (como mucho hasta un 72 %; más pequeño ya no se lee y entonces sí hay scroll).
- Respetar siempre la regla de la sección 2.8 (nada de Granada antes de la revelación).

### 8.2 Intro al abrir la app (≈1,5 s en total, no lenta)

1. **0–0,8 s:** los dos tomatitos aparecen en el centro, diminutos, y crecen con un rebote suave, cogidos de la mano y sonriendo.
2. **0,8–1,1 s:** se hinchan un poco más, tiemblan… y ¡pum!
3. **1,1–1,5 s:** explotan en confeti de minitomatitos, corazones y hojitas verdes. El confeti cae y deja ver la pantalla que toque.

Sale **solo la primera vez que abre la web cada día** (se guarda en localStorage; si falla, se muestra).

### 8.3 Adornos en toda la app

- **Fondo:** papel crema con garabatos sutiles (corazones, estrellitas, flechas, hojas), como un cuaderno pintado a mano.
- **Iconos flotantes:** tomatitos, corazones, motos, estrellas y teteras moviéndose despacio por los bordes. Las granadas solo después de la revelación.
- **Pegatinas:** 2–3 pegatinas ladeadas en las esquinas de cada pantalla (un tomatito guiñando un ojo, una moto…). El sello «Granada 2027», solo después de la revelación.
- **Celebraciones:** al acertar o superar un reto, mini explosión de confeti, los tomatitos bailando y el contador de 🍅 sumando con animación.
- **Detalles:** washi tape sujetando tarjetas y fotos, marcos tipo polaroid y subrayados a rotulador en los títulos.
- Respetar `prefers-reduced-motion`: reducir animaciones flotantes y confeti, pero mantener la intro de forma breve.

- **Ningún adorno encima de un texto ni de una imagen:** iconos flotantes, pegatinas y garabatos si en su sitio tocarían algo (letras, dibujos, fotos, botones, tarjetas u otro adorno), se mueven al hueco libre más cercano. No se quitan.

### 8.4 Pantallas

#### Pantalla 1 · Bloqueo
1. **Cabecera:** sin título (el nombre «La ruta de los tomatitos» no sale aquí: junto a las motos parecería una ruta en moto). Pegatina ladeada en la esquina: «Reyes 2027 👑».
2. **Ilustración central:** un regalo grande con lazo rojo y un candado dorado. Los dos tomatitos asoman por detrás, uno a cada lado, con cara de pillos.
3. **Texto:** «Tienes un regalo pendiente… pero antes, una pregunta importante 🎁»
4. **Pregunta** en una tarjeta de papel con washi tape: «¿Estás preparada para tu regalo?»
5. **Dos botones:** «SÍ» rojo tomate y grande; «NO» gris y apagado, como desactivado (pero pulsable).
6. **Adornos:** corazones y estrellitas flotando alrededor del regalo, y dos pegatinas más en las esquinas: **un regalo y un lazo**. Nada de motos en esta pantalla (ni pegatinas ni iconos flotantes) y nada de granadas.
- **Si pulsa «NO»:** el candado tiembla, los tomatitos niegan con la cabeza y sale «Pues es lo que hay».
- **Si acierta:** el candado se abre, el lazo se desata, salta confeti de corazones, los tomatitos se abrazan y sale «Excelente decisión bombón… sigamos con el juego 😘». Pasa sola a la pantalla de las letras.

#### Pantalla 2 · Juego de las letras y anagrama
1. **Cabecera:** «¿Adónde nos vamos?» en manuscrita roja, con una pegatina de avión de papel ✈️ en la esquina.
2. **Las 8 casillas:** fila de 8 fichas tipo Scrabble con borde de madera. Las vacías llevan «?» y las conseguidas muestran su letra con un brillo. En pantallas estrechas, que quepan en una fila (fichas más pequeñas) o en dos filas de 4.
3. **Las 8 pruebas:** tarjetas de papel en cuadrícula de 2 columnas, cada una con su icono y número (❓ pregunta, 🧩 acertijo, 🃏 memory, 🎵 Simón dice, 🧺 atrapa tomatitos, 💌 reto final). Estados: bloqueada (candado), abierta (la que toca) o superada (check verde y su letra).
4. ~~Botón secundario «¿Ya lo sabes? Adivina el destino»~~ quitado (sección 3.4).
- **Al abrir una prueba:** tarjeta grande encima con la pregunta, el campo de respuesta y el botón «Comprobar».
  - Si falla: la tarjeta tiembla. A los 3 fallos aparece «💡 Pista».
  - Si acierta: la letra sale volando de la tarjeta hasta su casilla, el contador suma +5 🍅 y los tomatitos aplauden.
- **Memory:** 12 cartas con dorso de tomatito (🍅 🏍️ ⭐ ❤️ 🌙 🎁).
- **Anagrama:** con las 8 letras sale el texto de la sección 3.3, las fichas se sueltan y se mezclan, y ella las arrastra a las casillas (táctil, con dnd-kit). Comportamiento de acierto y fallo según la sección 3.3.

#### Pantalla 3 · Revelación
- **Entrada:** desde el centro se despliega un billete de viaje de papel, con troquel lateral, que gira hasta quedar de frente. A la vez, lluvia de confeti con minitomatitos y granadas.
1. **El billete** (protagonista, media pantalla):
   - Sello arriba del billete: «La ruta de los tomatitos 🍅»
   - Destino: «GRANADA» en grande, en rojo
   - Fechas: «8 – 10 enero 2027»
   - Pasajeros: «Tomatito & Tomatita»
   - Sello: «Regalo de Reyes 👑»
   - Silueta de la Alhambra en el fondo del billete
2. **Titular** en manuscrita: «¡Nos vamos a Granada! Del 8 al 10 de enero, solos tú y yo.»
3. **Mensaje de Miguel** en tarjeta de papel con washi tape (texto en 3.5).
4. **Cuenta atrás:** 4 fichas tipo calendario (días · horas · minutos · segundos), con los segundos pasando en directo. Al llegar a cero, el texto de la sección 3.5.
5. **Botón:** «Preparar la maleta 🧳».
6. **Adornos:** los tomatitos con gafas de sol y maleta en una esquina, pegatinas de avión de papel y corazones.

#### Pantalla 4 · Maleta
1. **Cabecera:** «Prepara la maleta» en manuscrita roja, con una pegatina de etiqueta de equipaje: «GRX 🍅».
2. **Ilustración:** una maleta abierta dibujada que se va llenando al marcar: aparecen dentro un vestidito, unas zapatillas, un abrigo, un cargador…
3. **Lista** en una hoja de libreta de rayas, con casillas dibujadas a mano (los 6 elementos de 3.6).
4. **Al marcar cada cosa:** check verde tipo rotulador, un mini corazón que salta y la prenda que cae dentro de la maleta.
5. **Con todo marcado:** la maleta se cierra de golpe, los tomatitos se suben encima y sale «¡Lista para la aventura!».
6. Las marcas se mantienen si vuelve a entrar.
7. **Botón:** «Seguir ➜», que lleva al mapa. Desactivado hasta que estén marcadas todas las casillas.

#### Pantalla 5 · Parada tipo (plantilla para todas)
Cada parada pasa por 4 estados en la misma pantalla:
1. **Pista** (cuando Miguel la activa): cabecera con la ilustración (o «❓» hasta que el sitio esté revelado, como en el mapa) y el número de la parada («Parada 2 · Viernes»); la pista en tarjeta de papel con washi tape y letra manuscrita. Según la parada, debajo puede haber:
   - Una **pregunta previa** (Mi México, churros): campo y botón «Comprobar».
   - Un **adivina el sitio** opcional (tetería, Mártires): campo, botón «Comprobar» y el enlace «Ya lo veré al llegar». La palabra clave no aparece hasta que lo acierte o pulse «Ya lo veré al llegar».
   - Las paradas sin pista (el piso) empiezan directamente en el estado 2.
2. **Palabra clave:** candado grande dibujado con el texto común «Cuando lleguemos, pídeme la palabra secreta 🔑» (o el texto propio del piso), campo y botón «Desbloquear». Si acierta, el candado se abre con chispas.
3. **Pantalla y reto:** el texto de bienvenida en manuscrita y los retos como tarjetas de misión con icono:
   - 📷 Foto: botón «Hacer foto»; la foto queda en un marco polaroid ladeado, con la forma de la foto (vertical o apaisada, sin recortarla).
   - ✍️ Escribir: campo de texto con fondo de libreta y botón «Guardar».
   - 🎮 Otros (piedra, papel o tijera; tapa a ciegas; pavo real con la cola abierta): botones grandes.
   - Al completar todos los retos se activa «Reclamar premio 🎁».
4. **Premio:** un sobre que se abre con animación y deja ver la frase de Miguel en manuscrita, firmada con 🍅. El contador sube (+10) con animación y los tomatitos bailan. Debajo, el texto de enlace (sección 2.4) en gris y cursiva. Botón «Volver al mapa».
- **Siempre visible:** contador 🍅 total arriba a la derecha y, desde la primera parada del viernes, el botón pequeño 📷 abajo a la derecha.
- **Variante cena del sábado:** sin tarjetas de misión, solo la foto en la mesa, el texto «Disfruta de la cena…» y, cuando Miguel lo dispara, el botón «Ábrelo ahora 💌». El premio es la carta completa (más espacio, papel de carta, sin prisas).

#### Pantalla 6 · Mapa de progreso
1. **Cabecera:** «Nuestra ruta» en manuscrita roja; contador 🍅 arriba a la derecha.
2. **El mapa:** un camino dibujado a rotulador que serpentea de arriba abajo sobre un plano de Granada ilustrado y simplificado (Alhambra, río y colinas). Solo existe después de la revelación.
3. **Paradas sobre el camino**, en tres tramos con etiqueta en pegatina: «Viernes», «Sábado», «Domingo». Estados:
   - **Bloqueada:** círculo gris con candado y «???» (sin nombre, para no destripar).
   - **Activa:** círculo rojo que late suavemente, con «¡Aquí!» y el icono de la parada (o «❓» mientras no haya acertado la pregunta previa o el adivina el sitio ni metido la palabra clave, para no destripar el sitio). Al tocarlo se abre.
   - **Superada:** check verde, icono a color y una miniatura polaroid de la foto del reto al lado.
   - **Oculta desde el panel:** no aparece y el camino se une sin hueco.
   - **Opcional saltada** (sigue pendiente pero ya se ha llegado a una parada posterior): tampoco aparece, el camino se une sin hueco.
4. **Los tomatitos** caminan cogidos de la mano y se colocan en la parada activa. Al superar una, avanzan por el camino hasta la siguiente. Debajo de ellos, el último texto de enlace.
5. **Al final del camino**, justo después de la Alhambra: un cofre cerrado con candado, sin rótulo. Brilla cuando Miguel pulsa «Abrir el cofre 🎁». Una vez abierto se queda abierto, y al tocarlo ella vuelve al cierre cuando quiera, pero sin marcador ni tienda (está en el icono 🎟️): va directa a la pregunta o, si ya la contestó, a sus respuestas, el collage y el mensaje. Una vez que ha llegado al mensaje final, al volver a tocar el cofre sale **solo la pantalla de los collages** (con sus descargas y sin «Una última cosa… ➜»).
6. **Adornos:** nubes, estrellas, pequeñas motos y corazones dibujados en los márgenes.
- **Hasta el viernes:** además, lo de la sección 3.7 (texto, cuenta atrás pequeña e iconos del billete y la maleta).

#### Pantalla 7 · El cierre
Siete pasos, uno por pantalla (tras la tienda va la pregunta), con los textos y botones de la sección 6.3.
- **Entrada:** al pulsar «Abrir el cofre ✨», el cofre se abre y salen disparados tomatitos, corazones y estrellas. Los tomatitos aparecen con una medalla al cuello.
1. **Cabecera:** «Fin de la ruta de los tomatitos 🍅» y debajo «Granada, 8–10 de enero de 2027», con una pegatina de sello «Misión cumplida».
2. **Marcador final:** número grande de 🍅 que cuenta desde 0 hasta el total, con el rótulo «¡Tomatita legendaria! 🏆».
3. **Tienda:** 10 tarjetas tipo vale con borde troquelado, cada una con su precio y el botón «Canjear». Al canjear, el contador baja y sale el sello rojo «Canjeado».
4. **Sus respuestas:** pósits con washi tape (sección 6.3).
5. **El collage:** se monta animado, con las fotos cayendo una a una en polaroids ladeadas y el título «La ruta de los tomatitos · Granada 2027». Botón grande «Descargar collage 📥» y, debajo, el secundario «Descargar todas las fotos 📁».
6. **Mensaje final de Miguel** en manuscrita, escribiéndose poco a poco, firmado. Después, los tomatitos abrazados y confeti suave.

#### Pantalla 8 · Panel de control de Miguel
Más sobrio y funcional, pero con la misma paleta para que no desentone. Pensado para usarlo con una mano desde el móvil, en la calle.
- **Acceso:** ruta `/admin` con **PIN de 4 dígitos**, validado en el servidor. Se queda recordado en su móvil (cookie de sesión httpOnly de larga duración).
1. **Parada en curso** (fija arriba, en una tarjeta grande roja):
   - Nombre de la parada
   - 🔑 **Palabra clave en letra muy grande**
   - Respuestas válidas de la pregunta previa o del adivina el sitio, si los tiene
   - Botones «Activar siguiente» y «Desbloquear ahora»
   - Recordatorio pequeño: «Si vas a saltarte la siguiente, ocúltala antes de que termine esta.»
2. **Estado general:** tomatitos actuales de ella, número de fotos en el collage, última vez que entró en la web y el botón **«Regalar +10 🍅»**.
3. **Lista de todas las paradas**, agrupadas por fase (0, 1, 2, 3). Cada tarjeta lleva:
   - Nombre y tipo (fija u opcional)
   - 🔑 Palabra clave y respuestas válidas
   - Interruptor 🟢 Activa / ⚪ Oculta (solo en las opcionales)
   - Estado: pendiente, en curso o superada
   - Botón «Desbloquear ahora» (sin palabra clave, por si a ella se le atasca)
   - Botón «Activar esta» (en las pendientes), para saltar directamente a esa parada
   - Botón «Reiniciar parada», por si algo se tuerce
   - En la Alhambra: la nota fija «Alhambra 12:00. La entrada a los Palacios Nazaríes es a hora exacta. Llevad los dos el DNI. Al acabar, buscad un rincón tranquilo y abre el cofre.», el texto del mensaje final y, cuando la parada está superada, el botón **«Abrir el cofre 🎁»**
   - En la cena del sábado: el nombre real del restaurante (Carmen El Agua, 20:15), que ella nunca ve, el botón **«Abrir carta 💌»** y esta nota fija: «Menú degustación sorpresa + rosa. Pide que saquen la rosa con el postre y pulsa "Abrir carta" en ese momento.»
   - En la Fase 0: en qué prueba va, sus fallos y las respuestas válidas de cada prueba, y dos botones por si se atasca: «✅ Dar por superada» (lo que toque: el bloqueo, la prueba abierta con su letra y sus 5 🍅, o el anagrama) y «↩️ Volver atrás» (quita la última letra y sus puntos).
4. **Sus respuestas:** todo lo que ha escrito (el reto 8 de las letras, el té más raro, el nombre nuevo del paseo, la tapa a ciegas, el deseo 2027, lo de antes de que acabe el año, el número de estrellas…), según vaya llegando.
5. **Vales canjeados:** los de la tienda que le toca cumplir.
6. **Fotos:** botón «Descargar todas las fotos» (sección 10.3) y sus fotos libres en miniatura, cada una con «Borrar».
- **Al abrir el panel**, baja solo hasta donde va ella: la parada en curso, o la Fase 0 si no la ha terminado, o la siguiente pendiente.
7. **Zona peligrosa** (abajo del todo, en gris): «Reiniciar todo», con confirmación doble.
- Los cambios del panel le llegan **al instante** al móvil de ella (sección 11.4).

---

## 9. Lógica del panel y estados de las paradas

- Estados posibles de cada parada: `hidden` (oculta), `locked` (bloqueada, visible con candado), `active` (pista visible, esperando pregunta previa o palabra clave), `unlocked` (palabra clave correcta, retos en curso), `completed` (premio reclamado).
- **Estado inicial:** todas las paradas de las Fases 1–3 en `locked`.
- «Activar siguiente» pone en `active` la siguiente parada no oculta en el orden de la ruta.
- «Activar esta» pone en `active` esa parada concreta. Al activar o desbloquear una parada, las opcionales anteriores que sigan sin empezar se ocultan solas (no se quedan «???» en el mapa). Si hay una opcional en curso (aunque esté a medias), también se oculta sola, con confirmación en el panel; si la que está en curso es fija, no se puede saltar.
- «Desbloquear ahora» la pasa directamente a `unlocked`, saltándose la pregunta previa y la palabra clave.
- «Reiniciar parada» la devuelve a `active`, borra sus respuestas y sus fotos de reto (pidiendo confirmación) y resta sus puntos.
- Ocultar una parada que ya está `completed` no se permite. Una opcional a medias (`unlocked`) sí se puede ocultar: se borran sus respuestas y puntos, y sus fotos pasan a libres.
- Las paradas **fijas** no tienen interruptor de ocultar.
- Puede haber como mucho **una parada `active` o `unlocked` a la vez**.
- Con pregunta previa o adivina el sitio, ella no ve la palabra clave hasta acertarla (o pulsar «Ya lo veré al llegar» en el adivina el sitio). Si se atasca, Miguel usa «Desbloquear ahora».
- La cena pasa a `completed` cuando ella abre la carta (después de que Miguel pulse «Abrir carta 💌»).
- El cierre no es una parada: se abre a mano desde el panel con «Abrir el cofre 🎁», solo cuando la Alhambra está `completed`. Si se reinicia la Alhambra, el cofre se vuelve a cerrar.

---

## 10. Fotos, collage y descargas

### 10.1 Fotos

- Se suben desde los retos 📷 o desde el botón libre 📷 (que existe a partir de la primera parada del viernes).
- Al pulsar sale un menú: «Abrir la cámara 📷» o «Elegir de la galería 🖼️» (en los retos y en el botón libre). En Android la cámara va **dentro de la web** (`getUserMedia`, solo con https), porque al abrir la del móvil el sistema puede cerrar la página y se pierde la foto; en iPhone se usa la suya. Ojo con HEIC en iPhone: comprobar que llega como JPEG o convertirlo.
- Se guardan en Supabase Storage a **resolución original, sin comprimir**.
- Además se generan versiones ligeras para que la web vaya fluida: una **miniatura** (~400 px, para el mapa y las polaroids pequeñas) y una **versión media** (~1200 px, para el collage). Se pueden generar en el cliente antes de subir.
- Cada foto guarda: parada asociada (o «libre»), día, hora y tipo (reto o libre).

### 10.2 Collage

- **Formato:** vertical, **1080 × 1920 px** (sirve de fondo de pantalla o para una historia). Se genera en `<canvas>` en el navegador y se exporta como PNG.
- **De arriba abajo:**
  1. **Cabecera:** «La ruta de los tomatitos» en manuscrita roja, subrayado a rotulador; debajo, «Granada · 8–10 enero 2027».
  2. **Las fotos** como polaroids blancas ladeadas al azar, sujetas con trocitos de washi tape de colores:
     - La foto de la **cena del sábado**, en el centro, **más grande** que el resto y con un corazón de pegatina. (Si por lo que sea no hay foto de la cena, ocupa el centro la última foto de reto).
     - Las demás fotos de retos, a tamaño medio, en **orden cronológico** de arriba abajo.
     - Las fotos libres, más pequeñas, rellenando huecos.
     - Debajo de cada polaroid, un pie en manuscrita con la parada y el día: «Tetería · viernes», «Atardecer · sábado»… Las libres llevan solo el día («Sábado»).
  3. **Adornos:** pegatinas repartidas entre las fotos (la Alhambra, una tetera, un pavo real, un churro, una moto, granadas y corazones) y garabatos de estrellas y flechas.
  4. **Pie:** los dos tomatitos cogidos de la mano con el total real de puntos («🍅 × [total] tomatitos») y la firma «Tomatito & Tomatita».
- **Se adapta solo:** según cuántas fotos haya (de unas 8 a unas 30), la distribución se reajusta para que siempre quede lleno y equilibrado, sin huecos ni fotos solapadas de más. La rotación aleatoria usa una semilla fija, para que el collage salga igual cada vez que se genera.
- **Tope de 30 fotos** en el collage: entran todas las de reto y, de las libres, una muestra repartida en el tiempo. La descarga de «todas las fotos» sí lleva todas. Con muchas fotos, también se colocan a los lados de la central.
- **Dos collages**, uno debajo de otro y sin rótulo, cada uno con su «Descargar collage 📥»: uno solo con fotos y otro con fotos y sus frases (los pósits del cierre, como notas junto a la foto central; si una parada se ocultó, su nota no sale). Con frases, los lados de la central son solo para las notas y las fotos van arriba y abajo; cada nota se estira a lo alto según lo largo que sea su texto (si no cabe, la letra baja y, en último caso, se corta con «…»).
- Esperar a que carguen las fuentes (`document.fonts.ready`) y las imágenes antes de dibujar.
- **Descarga del collage:** en iPhone, con el menú nativo de compartir (`navigator.share` con el archivo) para que pueda pulsar «Guardar imagen»; en Android y en el ordenador, descarga directa del PNG.

### 10.3 Descargar todas las fotos por separado

- Botón «Descargar todas las fotos 📁» en el cierre (secundario, debajo del collage) y en el panel de Miguel.
- **En el móvil: NO zip.** En **Android**, descarga directa al móvil, una a una, sin menú de compartir. En **iPhone**, el menú nativo de compartir con todas a la vez (`navigator.share({ files })`), para pulsar «Guardar imágenes», porque una descarga iría a Archivos y no a Fotos; si no se puede, una a una. Lo mismo con «Descargar collage 📥» (Android, descarga directa; iPhone, menú de compartir).
- **En el ordenador:** un `.zip` con todas (JSZip).
- La web detecta sola desde dónde se abre; el botón es el mismo.
- Se descargan en **resolución original**.
- **Nombres de archivo** ordenados y descriptivos:
  - Fotos de reto: `01_viernes_piso.jpg`, `07_sabado_atardecer.jpg`… (número correlativo por orden cronológico, día y parada).
  - Fotos libres: `libre_sabado_1342.jpg` (día y hora HHMM).

---

## 11. Técnica

### 11.1 Stack

- **Frontend:** Next.js (App Router) con TypeScript, React y Tailwind.
- **Tipografías:** Caveat y Nunito (Google Fonts, vía `next/font`).
- **Animaciones:** Framer Motion (transiciones y tomatitos) y canvas-confetti (explosiones).
- **Anagrama:** dnd-kit, con soporte táctil.
- **Collage:** canvas en el navegador → PNG.
- **Zip (solo escritorio):** JSZip.
- **Backend:** Supabase:
  - Postgres: estado del juego, respuestas, puntos y vales.
  - Storage: fotos (bucket privado, con URLs firmadas).
  - Realtime: lo que Miguel cambia en el panel le llega al instante al móvil de ella.
- **Alojamiento:** **Vercel** (plan gratuito, proyecto personal), con el **dominio propio de Miguel** y HTTPS automático. Despliegue con `git push`.
- Zona horaria de referencia: **Europe/Madrid**.
- **Cron diario de Vercel** (`vercel.json`, `/api/cron/keepalive`, protegido con `CRON_SECRET`): una consulta mínima para que Supabase (plan gratuito) no pause el proyecto tras una semana sin actividad.

### 11.2 Base de datos

| Tabla | Qué guarda |
|---|---|
| `stops` | Cada parada: id, fase, orden, día, tipo (fija u opcional), palabra clave y respuestas válidas, pregunta previa o adivina el sitio con sus respuestas y textos de acierto y fallo, pista, textos de pantalla, retos, frase (o carta), puntos, bonus y textos de enlace con sus condiciones. Se rellena con un seed a partir de este documento. |
| `stop_state` | Estado de cada parada (`hidden`, `locked`, `active`, `unlocked`, `completed`), fechas de cada cambio, último texto de enlace mostrado y si la carta está abierta por Miguel. |
| `answers` | Lo que escribe ella en cada reto (parada, reto, texto y fecha), incluidos el reto 8 de las letras y los resultados de los minijuegos. |
| `photos` | Ruta en Storage del original, la miniatura y la versión media; parada asociada o «libre»; tipo; fecha y hora. |
| `game` | Estado global: tomatitos totales, progreso de la Fase 0 (bloqueo superado, pruebas superadas, letras conseguidas, fallos por prueba, destino acertado, maleta) y última visita. |
| `vouchers` | Vales de la tienda (texto, lo que pagó por él) y si están canjeados, con su fecha. |

Respuestas, palabras clave, frases y la carta viven en `stops`, que **solo lee el servidor**. Las pruebas de la Fase 0 pueden ir en `stops` (fase 0) o en una tabla `phase0_challenges` con la misma idea.

### 11.3 Seguridad

- **Acceso de ella:** solo con el enlace del QR, que lleva un **token largo e imposible de adivinar**. Sin token válido, la web no enseña nada.
- **Panel de Miguel:** `/admin` con PIN, validado en el servidor y con cookie httpOnly. El PIN va en una variable de entorno, nunca en el código.
- **Respuestas y palabras clave:** se comprueban **en el servidor** (route handlers o server actions con la service role key) y **nunca se mandan al móvil de ella**. No se pueden ver inspeccionando la web.
- **Sin spoilers:** el cliente de ella solo recibe el contenido de lo que ya tiene desbloqueado:
  - Nada de Granada ni de la Alhambra antes de la revelación (sección 2.8).
  - Ni la pista de una parada antes de que esté `active`, ni la pantalla y los retos antes de `unlocked`, ni la frase o la carta antes de `completed` (o de que Miguel abra la carta).
  - Ni los nombres de las paradas bloqueadas (en el mapa salen como «???»).
  - El nombre y la hora del restaurante del sábado **nunca**.
- **Supabase:** RLS activado y sin acceso directo desde el cliente de ella a las tablas. Todo pasa por la API propia del servidor.
- **Puntos:** se suman y restan en el servidor, nunca desde el cliente.

### 11.4 Tiempo real

- Cuando Miguel cambia algo en el panel, el móvil de ella se actualiza al instante.
- Supabase Realtime con un canal *broadcast* identificado por el token, al que publica el servidor después de cada cambio del panel. Ella recibe solo un aviso de «hay cambios» y vuelve a pedir su estado a la API (así no se filtra contenido por el canal).
- Respaldo: si el tiempo real falla, refrescar el estado cada 10 segundos y al volver a la pestaña (`visibilitychange`).

### 11.5 Otros detalles

- Todos los textos de ella en español, con sus emojis (salvo las pistas, sección 2.7).
- Botones de al menos 44 px de alto y campos de 16 px (para que iOS no haga zoom).
- En los campos de respuesta: `autocapitalize="off"`, `autocorrect="off"` y `spellcheck="false"`, para que el autocorrector no le cambie la palabra.
- `<title>`: «Un regalo para ti 🎁» hasta la revelación y «La ruta de los tomatitos» desde la revelación (sección 2.8).
- Probar en iPhone (Safari) y Android (Chrome).

---

## 12. Orden de desarrollo (paso a paso, confirmando cada paso con Miguel)

1. **Proyecto base:** Next.js, TypeScript, Tailwind y Supabase; esquema de la base de datos y seed con **todo el contenido** de este documento.
2. **Lógica del servidor:** validación de respuestas y palabras clave, normalización, puntos, estados de las paradas, textos de enlace y token de acceso.
3. **Panel de control** (`/admin`).
4. **Fase 0:** bloqueo, juego de las letras (con memory), anagrama, adivina el destino, revelación con cuenta atrás, maleta y espera hasta el viernes.
5. **Mapa de progreso y plantilla de parada.**
6. **Fotos:** subida, botón 📷, miniaturas, collage y descargas.
7. **El cierre y la tienda de tomatitos.**
8. **Intro animada, adornos y pulido final.**
9. **Despliegue en Vercel** con el dominio de Miguel y **generación del QR** (que apunte a la URL con el token; en alta resolución, para imprimirlo en una tarjeta).

---

## 13. Pendiente

- **PIN del panel** (4 dígitos): lo pone Miguel como variable de entorno.
- **Dominio** concreto: lo elige Miguel al desplegar. **No puede contener «granada» ni «alhambra»** (sección 2.8).
- Todo lo demás está cerrado. Si al programar surge algo no previsto aquí, se pregunta a Miguel.
