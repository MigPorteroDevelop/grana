-- La ruta de los tomatitos · seed
-- Contenido copiado literalmente de CLAUDE.md. Idempotente: el contenido se
-- sobrescribe (on conflict do update) y el estado solo se crea si no existe.

-- ───────────────────────── Textos globales ─────────────────────────

insert into content (key, value) values

('lock', $j${
  "intro": "Tienes un regalo pendiente… pero antes, una pregunta importante 🎁",
  "question": "¿Estás preparada para tu regalo?",
  "yes": "SÍ",
  "no": "NO",
  "answers": ["sí"],
  "fail": "Pues es lo que hay",
  "success": "Excelente decisión bombón… sigamos con el juego 😘"
}$j$::jsonb),

('letters', $j${
  "order": ["A", "R", "L", "A", "B", "A", "M", "H"],
  "points_per_letter": 5,
  "hint_after_fails": 3,
  "skip_button": "Saltar este juego ⏭️"
}$j$::jsonb),

('memory', $j${
  "symbols": ["🍅", "🏍️", "⭐", "❤️", "🌙", "🎁"]
}$j$::jsonb),

('catch_game', $j${
  "target": 25,
  "seconds": 25,
  "good": "🍅",
  "bad": [{ "emoji": "🥕", "penalty": 2 }, { "emoji": "🍎", "penalty": 1 }],
  "start": "¡Empezar!",
  "retry": "¡Casi! Prueba otra vez 💪",
  "retry_button": "Otra vez"
}$j$::jsonb),

('simon_game', $j${
  "length": 10,
  "start": "¡Empezar!",
  "retry": "¡Casi! Prueba otra vez 💪",
  "retry_button": "Otra vez"
}$j$::jsonb),

('anagram', $j${
  "word": "ALHAMBRA",
  "ready": "¡Ya tienes todas las letras! Ordénalas y descubre qué nos espera 🧳",
  "fail": "Casi… prueba otro orden 🤔",
  "success_title": "¡LA ALHAMBRA! 😍",
  "success": "Prepárate, que este finde la vas a tener muy cerquita…"
}$j$::jsonb),

('destination', $j${
  "button": "¿Ya lo sabes? Adivina el destino",
  "alhambra": ["alhambra", "la alhambra"],
  "granada": ["granada"],
  "wrong": [
    { "answers": ["jaén"], "text": "Jaén ya lo tenemos muy visto 😜" },
    { "answers": ["japón"], "text": "Ojalá… pero ese lo dejamos para más adelante 😉" }
  ],
  "fallback": "Frío, frío 🥶"
}$j$::jsonb),

('revelation', $j${
  "title": "¡Nos vamos a Granada! Del 8 al 10 de enero, solos tú y yo.",
  "message": "Este año los Reyes han venido con un regalo un poco distinto, un finde entero para nosotros dos. Sin prisas, sin planes de nadie más, solo tú y yo. Te lo mereces todo, tomatita, y esto es solo el principio. Ve preparando la maleta… 🍅",
  "ticket": {
    "header": "La ruta de los tomatitos 🍅",
    "destination": "GRANADA",
    "dates": "8 – 10 enero 2027",
    "passengers": "Tomatito & Tomatita",
    "stamp": "Regalo de Reyes 👑"
  },
  "button": "Preparar la maleta 🧳"
}$j$::jsonb),

('countdown', $j${
  "target": "2027-01-08T16:00:00+01:00",
  "done": "¡Hoy es el día! 🧳 La aventura empieza en cuanto lleguemos."
}$j$::jsonb),

('suitcase', $j${
  "items": [
    "Un conjunto para una cena informal",
    "Otro conjunto para una formal",
    "Calzado cómodo para andar cuesta arriba",
    "Abrigo",
    "Cargador del móvil, porque la aventura sigue allí",
    "Mudas… menos el tirachinas del Playboy 😏"
  ],
  "done": "¡Lista para la aventura!",
  "button": "Seguir ➜"
}$j$::jsonb),

('waiting', $j${
  "text": "La aventura continúa el 8 de enero. Guarda este enlace."
}$j$::jsonb),

('stops_common', $j${
  "keyword_prompt": "Cuando lleguemos, pídeme la palabra secreta 🔑",
  "keyword_hint_after_fails": 3,
  "link_neutral": "Te aviso cuando toque la siguiente 😉",
  "guess_prompt": "¿Adónde crees que vamos?",
  "guess_skip": "Ya lo veré al llegar",
  "panel_reminder": "Si vas a saltarte la siguiente, ocúltala antes de que termine esta."
}$j$::jsonb),

('epilogue', $j${
  "chest_text": "Tengo una última cosa para ti… 🎁",
  "chest_button": "Abrir el cofre ✨",
  "title": "Fin de la ruta de los tomatitos 🍅",
  "subtitle": "Granada, 8–10 de enero de 2027",
  "score_label": "¡Tomatita legendaria! 🏆",
  "score_button": "Ver mis premios 🎁",
  "shop_title": "La tienda de los tomatitos",
  "shop_text": "Canjea tus tomatitos por lo que quieras… te los debo 😏",
  "next_button": "Seguir ➜",
  "question": "Escribe qué es lo que más te ha gustado del finde ✍️",
  "answers_title": "Lo que me has dicho este finde",
  "postit_deseo": "Nuestro deseo para 2027",
  "postit_antes": "Lo que quiero hacer contigo antes de que acabe el año",
  "postit_gustado": "Lo que más me ha gustado del finde",
  "collage_title": "La ruta de los tomatitos · Granada 2027",
  "collage_button": "Descargar collage 📥",
  "photos_button": "Descargar todas las fotos 📁",
  "collage_next": "Una última cosa… ➜",
  "final_message": "Y así termina la ruta de los tomatitos… pero no lo nuestro.\n\nHace un rato estábamos dentro del sitio que llevamos todo el finde mirando desde fuera, y he pensado que contigo me pasa igual: cada día te conozco un poco más por dentro, y cada día me gustas más.\n\nEsto ha sido solo el primer capítulo de 2027. Gracias por jugar conmigo, por reírte conmigo y por ser tú.\n\nTe quiero, tomatita 🍅"
}$j$::jsonb),

('collage', $j${
  "title": "La ruta de los tomatitos",
  "subtitle": "Granada · 8–10 enero 2027",
  "signature": "Tomatito & Tomatita"
}$j$::jsonb)

on conflict (key) do update set value = excluded.value;

-- ───────────────────────── Fase 0 · las 8 pruebas ─────────────────────────

insert into phase0_challenges (id, letter, kind, icon, prompt, answers, accept_any, hint) values
(1, 'A', 'question', '❓', $$¿Cuál es nuestro viaje soñado?$$,
   array['japón'], false, $$Drift y uwu$$),
(2, 'R', 'riddle',   '🧩', $$Me llevas en la cabeza y no soy sombrero; si te vas al suelo, soy yo quien da la cara.$$,
   array['casco', 'el casco', 'un casco'], false, $$Sin mí, ni se te ocurra arrancar la moto$$),
(3, 'L', 'memory',   '🃏', null,
   '{}', false, null),
(4, 'A', 'question', '❓', $$¿Cuál es la marca de tubo de escape que quiero ponerle a la moto?$$,
   array['ixil'], false, $$Si no lo sabes me tienes que hacer la del tucán...$$),
-- Minijuego «Simón dice» (sustituye a la pregunta del sonido). Configuración en content.simon_game.
(5, 'B', 'simon',    '🎵', $$Repite la secuencia de los tomatitos 🍅$$,
   '{}', false, null),
-- Minijuego «Atrapa tomatitos» (sustituye al acertijo del agujero). Configuración en content.catch_game.
(6, 'A', 'catch',    '🧺', $$Atrapa 25 tomatitos antes de que se acabe el tiempo 🍅$$,
   '{}', false, null),
(7, 'M', 'riddle',   '🧩', $$Tengo agujas y no sé coser, tengo números y no sé contar.$$,
   array['reloj', 'un reloj', 'el reloj'], false, $$Me miras cuando llegas tarde$$),
(8, 'H', 'final',    '💌', $$Escribe en una frase por qué me quieres 💌$$,
   '{}', true, null)
on conflict (id) do update set
  letter = excluded.letter, kind = excluded.kind, icon = excluded.icon, prompt = excluded.prompt,
  answers = excluded.answers, accept_any = excluded.accept_any, hint = excluded.hint;

-- ───────────────────────── Paradas ─────────────────────────
-- challenges: [{ id, type: photo|text|choice|check, label, required?, options?, bonusValue?,
--               central?, epilogue?, requires?, inputMode? }]
-- pre:        { type: question|guess, prompt, answers, success, fail }
-- links:      [{ hidden?: [...], notHidden?: [...], text }]  → gana la primera que cumpla;
--             si ninguna cumple, sale stops_common.link_neutral.

insert into stops (
  id, phase, ord, day, day_label, day_ord, kind, name, admin_name, icon, points, bonus_points,
  hint, activation_note, pre,
  keyword_answers, keyword_prompt, keyword_hint,
  screen_title, screen_text, challenges, after_photo_text,
  reward_phrase, reward_letter, links,
  admin_secret, admin_note
) values

-- ── Viernes ──
('piso', 1, 1, 'viernes', 'Viernes', 1, 'fixed', 'Nuestro castillo', 'Llegada al piso', '🏠', 10, 0,
  null, null, null,
  array['castillo'], $$¡Hemos llegado! 🗝️ Pídeme la palabra secreta para entrar en nuestro castillo.$$, null,
  $$Bienvenida a nuestro castillo para este finde 🍅$$,
  $$Mira por la ventana… esas son nuestras vistas hasta el domingo.$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Haznos una foto a los dos en la ventana o el balcón, con la Alhambra de fondo 📷" }
  ]$j$::jsonb, null,
  $$Llevo semanas mordiéndome la lengua para no contarte nada. Verte aquí, con estas vistas, ya ha merecido la pena. Te quiero, tomatita.$$, null,
  $j$[
    { "notHidden": ["teteria"], "text": "Descansa un rato… lo próximo huele a menta." },
    { "hidden": ["teteria"], "notHidden": ["paseo"], "text": "Cuando se vaya el sol, todavía nos queda un paseo por dar…" },
    { "hidden": ["teteria", "paseo"], "text": "Esta noche cambiamos de país sin salir de Granada… ¿a cuál?" }
  ]$j$::jsonb,
  null, null),

('teteria', 1, 2, 'viernes', 'Viernes', 2, 'optional', 'Tetería', 'Tetería (C/ Calderería Nueva)', '🍵', 10, 0,
  $$En la calle de los que hacían calderos, hoy huele a menta y a especias. Allí te espera algo caliente y no soy yo…$$,
  null,
  $j${
    "type": "guess",
    "prompt": "¿Adónde crees que vamos?",
    "answers": ["tetería"],
    "success": "¡Premio! A ver si adivinas también qué té voy a pedir 😏",
    "fail": "Frío, frío… huele a menta, recuerda"
  }$j$::jsonb,
  array['hierbabuena'], null, null,
  null, $$Hoy no hay prisa. Solo té, dulces y nosotros.$$,
  $j$[
    { "id": "te", "type": "text", "label": "Pide el té con el nombre más raro de la carta y escribe aquí cómo se llama 🍵" },
    { "id": "foto", "type": "photo", "label": "Una foto brindando con los vasos de té 📷" }
  ]$j$::jsonb, null,
  $$Contigo hasta las tardes sin plan se convierten en mis favoritas.$$, null,
  $j$[
    { "notHidden": ["paseo"], "text": "Cuando se vaya el sol, todavía nos queda un paseo por dar…" },
    { "hidden": ["paseo"], "text": "Esta noche cambiamos de país sin salir de Granada… ¿a cuál?" }
  ]$j$::jsonb,
  null, null),

('paseo', 1, 3, 'viernes', 'Viernes', 3, 'optional', 'Paseo de los Tristes', 'Paseo de los Tristes', '🏮', 10, 0,
  $$Esta noche bajamos junto al río, a un rincón donde la Alhambra se enciende justo encima de nosotros.$$, null, null,
  array['darro'], null, null,
  null, $$Dicen que este paseo se llama así por los entierros que pasaban por aquí hacia el cementerio. Esta noche vamos a cambiarle el nombre.$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Un beso con la Alhambra iluminada detrás… y que quede en foto 😘" },
    { "id": "nombre", "type": "text", "label": "Escribe el nuevo nombre que le pondrías a este paseo ✍️" }
  ]$j$::jsonb, null,
  $$No hay vista en Granada que me guste más que la de tu cara cuando te sorprendo.$$, null,
  $j$[
    { "text": "Esta noche cambiamos de país sin salir de Granada… ¿a cuál?" }
  ]$j$::jsonb,
  null, null),

('mexico', 1, 4, 'viernes', 'Viernes', 4, 'fixed', 'Mi México', 'Cena en Mi México (21:00)', '🌮', 10, 0,
  null, null,
  $j${
    "type": "question",
    "prompt": "Esta noche cambiamos de país sin salir de Granada. ¿A cuál?",
    "answers": ["méxico", "méjico"],
    "success": "Mesa reservada en Mi México, calle Elvira · 21:00 🌮",
    "fail": "andale andaleeeee yiiihaaaa"
  }$j$::jsonb,
  array['tequila'], null, null,
  null, $$Primera cena del finde. Brindemos por todo lo que nos queda por vivir.$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Brindemos… y que quede en foto 🥂" },
    { "id": "japon", "type": "text", "label": "¿Qué pedirías si estuviéramos en Japón ahora mismo?" }
  ]$j$::jsonb, null,
  $$Da igual el país, mi sitio favorito del mundo es la mesa en la que estés tú.$$, null,
  $j$[
    { "notHidden": ["churros"], "text": "Mañana empieza temprano y dulce… 🌙" },
    { "hidden": ["churros"], "text": "Mañana más sorpresas… 🌙" }
  ]$j$::jsonb,
  $$Mi México · C/ Elvira, 85 · 21:00$$, null),

-- ── Sábado ──
('churros', 2, 5, 'sabado', 'Sábado', 1, 'optional', 'Churros', 'Churros', '☕', 10, 5,
  null, null,
  $j${
    "type": "question",
    "prompt": "Buenos días, tomatita. Hoy el desayuno es redondo, se moja y no es una galleta…",
    "answers": ["churros", "churro", "churros con chocolate"],
    "success": "¡Eso es! Ponte cómoda, que nos vamos de churros 😋",
    "fail": "Frío, frío… piensa en algo que se moja en chocolate"
  }$j$::jsonb,
  array['chocolate'], null, null,
  null, $$El día de hoy empieza dulce. Como tú.$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Haz una foto mojando el primer churro 📷" },
    { "id": "rps", "type": "choice", "label": "Duelo final: el último churro se lo lleva quien gane a piedra, papel o tijera ✊✋✌️",
      "options": [
        { "value": "ella", "label": "He ganado yo" },
        { "value": "el", "label": "Ha ganado él" }
      ],
      "bonusValue": "ella" }
  ]$j$::jsonb, null,
  $$Despertarme a tu lado ya era el plan perfecto. Lo demás es un extra.$$, null,
  $j$[
    { "notHidden": ["martires"], "text": "Ahora toca subir… a un jardín escondido con pavos reales y vistas." },
    { "hidden": ["martires"], "text": "Te aviso cuando toque la siguiente 😉" }
  ]$j$::jsonb,
  null, null),

('martires', 2, 6, 'sabado', 'Sábado', 2, 'optional', 'Carmen de los Mártires', 'Carmen de los Mártires', '🦚', 10, 5,
  $$Un jardín escondido en la colina de la Alhambra, donde los pavos reales pasean como si fuera suyo.$$,
  null,
  $j${
    "type": "guess",
    "prompt": "¿Adónde crees que vamos?",
    "answers": ["carmen de los mártires", "los mártires", "mártires"],
    "success": "¡Exacto! Te conoces Granada mejor de lo que pensaba 😏",
    "fail": "Casi… sigue buscando a los pavos reales"
  }$j$::jsonb,
  array['pavo real'], null, null,
  null, $$Bienvenida a uno de los rincones más bonitos de Granada. Hoy es nuestro jardín secreto.$$,
  $j$[
    { "id": "pavo", "type": "photo", "label": "Caza del pavo real: una foto con un pavo real detrás 🦚" },
    { "id": "cola", "type": "check", "label": "¡Ha abierto la cola!", "required": false, "bonusValue": "true" },
    { "id": "deseo", "type": "text", "label": "Busquemos el lago y escribamos juntos un deseo para este 2027 ✨", "epilogue": "deseo" }
  ]$j$::jsonb, null,
  $$Mi deseo para este año ya lo tengo delante: seguir sumando días como este contigo.$$, null,
  $j$[
    { "notHidden": ["tapeo"], "text": "Tanto subir y bajar da hambre… ¿unas cañas? 🍻" },
    { "hidden": ["tapeo"], "text": "Te aviso cuando toque la siguiente 😉" }
  ]$j$::jsonb,
  null, null),

('tapeo', 2, 7, 'sabado', 'Sábado', 3, 'optional', 'Tapeo', 'Tapeo (un solo bar)', '🍻', 10, 5,
  $$Hora de comer… hoy toca tapeo 🍻$$, null, null,
  array['caña'], null, null,
  null, $$Aquí la tapa viene de regalo… y la compañía también.$$,
  $j$[
    { "id": "tapa", "type": "text", "label": "Antes de que traigan la primera tapa, escribe qué crees que nos van a poner 🤔" },
    { "id": "acierto", "type": "choice", "label": "¿Acertaste?", "requires": "tapa",
      "options": [
        { "value": "si", "label": "Sí" },
        { "value": "no", "label": "No" }
      ],
      "bonusValue": "si" },
    { "id": "foto", "type": "photo", "label": "Una foto de la tapa… o de los dos con ella 📷" }
  ]$j$::jsonb, null,
  $$Me da igual el bar, la tapa o la ciudad. Si estás tú, ya es mi plan favorito.$$, null,
  $j$[
    { "text": "Ahora, lo que nos apetezca… te aviso cuando toque la siguiente 😉" }
  ]$j$::jsonb,
  null, null),

('atardecer', 2, 8, 'sabado', 'Sábado', 4, 'optional', 'Atardecer', 'Atardecer en el Mirador de San Miguel Alto', '🌅', 10, 0,
  $$Hoy el sol se despide desde lo más alto. Sube conmigo, por las cuevas, hasta donde Granada se ve entera.$$, null, null,
  array['atardecer'], null, null,
  null, $$Desde aquí se ve toda Granada… pero yo voy a estar mirando a otro sitio.$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Una foto de los dos a contraluz con el atardecer 🌅" },
    { "id": "antes", "type": "text", "label": "Escribe una cosa que quieras hacer conmigo antes de que acabe 2027 💫", "epilogue": "antes" }
  ]$j$::jsonb, null,
  $$Cada atardecer que veo contigo me parece el más bonito, y luego llega el siguiente y lo supera.$$, null,
  $j$[
    { "text": "Ahora toca ponerse guapos… aunque tú ya lo estás. Esta noche hay algo especial 🌙" }
  ]$j$::jsonb,
  null, null),

('cena', 2, 9, 'sabado', 'Sábado', 5, 'fixed', 'Nuestra cena', 'Cena sorpresa', '🍷', 20, 0,
  $$Esta noche te llevo a un sitio especial. No preguntes, solo déjate llevar 🌙$$,
  $j${
    "ifHidden": "atardecer",
    "text": "Ahora toca ponerse guapos… aunque tú ya lo estás. Esta noche hay algo especial 🌙"
  }$j$::jsonb,
  null,
  array['tomatitos'], null, null,
  null, $$Esta noche no hay retos. Solo tú, yo y estas vistas.$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Una foto de los dos en la mesa 📷", "central": true }
  ]$j$::jsonb,
  $$Disfruta de la cena… cuando llegue el postre, hay algo para ti 💌$$,
  null,
  $$Tomatita:

Sabes que a mí lo de decir las cosas con palabras me cuesta. Soy más de demostrarlo. Pero hoy quiero decírtelo bien claro, por escrito, para que lo puedas leer todas las veces que quieras.

Te quiero. Me encanta cómo eres, cómo me cuidas y cómo haces que todo sea más fácil a tu lado. Contigo tengo todo lo que buscaba, y cada día me doy más cuenta.

Este finde es solo una excusa para parar el mundo un rato y que sepas lo importante que eres para mí. Nos quedan muchos planes por cumplir: Japón, rutas en moto y todo lo que se nos ocurra por el camino.

Gracias por elegirme. Yo te elijo a ti, hoy y todos los días.

Tu tomatito 🍅$$,
  $j$[
    { "text": "Mañana todavía quedan sorpresas… 🌙" }
  ]$j$::jsonb,
  $$Carmen El Agua · Placeta del Aljibe de Trillo, 7, Albaicín · 20:15$$,
  $$Menú degustación sorpresa + rosa. Pide que saquen la rosa con el postre y pulsa "Abrir carta" en ese momento.$$),

-- ── Domingo ──
('banuelo', 3, 10, 'domingo', 'Domingo', 1, 'optional', 'El Bañuelo', 'El Bañuelo (baños árabes, Carrera del Darro)', '✨', 10, 0,
  $$Antes de irnos, un secreto de hace casi mil años escondido junto al río: unos baños árabes con estrellas en el techo.$$, null, null,
  array['estrellas'], null, null,
  null, $$Aquí la gente venía a relajarse hace siglos. Hoy nos toca a nosotros, aunque sea sin agua 😄$$,
  $j$[
    { "id": "estrellas", "type": "text", "label": "Cuenta cuántas estrellas ves en el techo de la sala principal y escribe el número ⭐", "inputMode": "numeric" },
    { "id": "foto", "type": "photo", "label": "Una foto de los dos bajo los arcos 📷" }
  ]$j$::jsonb, null,
  $$Ni todas las estrellas juntas me iluminan tanto como tu sonrisa$$, null,
  $j$[
    { "text": "Ahora toca subir… lo mejor del finde todavía no lo has visto." }
  ]$j$::jsonb,
  null, null),

('alhambra', 3, 11, 'domingo', 'Domingo', 2, 'fixed', 'La Alhambra', 'La Alhambra (12:00)', '🏰', 10, 0,
  $$Hoy no la vamos a mirar desde lejos. Hoy vamos a entrar.$$,
  null,
  $j${
    "type": "guess",
    "prompt": "¿Adónde crees que vamos?",
    "answers": ["alhambra", "la alhambra"],
    "success": "¡Premio! La primera vez que entro, y es a tu lado 😍",
    "fail": "Frío, frío… llevas todo el finde mirándola"
  }$j$::jsonb,
  array['leones'], null, null,
  null, $$Llevamos todo el finde mirándola desde fuera… hoy es nuestra 🏰$$,
  $j$[
    { "id": "foto", "type": "photo", "label": "Una foto de los dos en tu rincón favorito de la Alhambra 📷" }
  ]$j$::jsonb, null,
  $$Te he traído a ver el sitio más bonito de Granada, y aun así lo que más me ha gustado hoy has sido tú.$$, null,
  $j$[
    { "text": "Ya casi… queda lo último." }
  ]$j$::jsonb,
  null,
  $$Alhambra 12:00. La entrada a los Palacios Nazaríes es a hora exacta. Llevad los dos el DNI. Al acabar, buscad un rincón tranquilo y abre el cofre.$$)

on conflict (id) do update set
  phase = excluded.phase, ord = excluded.ord, day = excluded.day, day_label = excluded.day_label,
  day_ord = excluded.day_ord, kind = excluded.kind, name = excluded.name, admin_name = excluded.admin_name,
  icon = excluded.icon, points = excluded.points, bonus_points = excluded.bonus_points,
  hint = excluded.hint, activation_note = excluded.activation_note, pre = excluded.pre,
  keyword_answers = excluded.keyword_answers, keyword_prompt = excluded.keyword_prompt,
  keyword_hint = excluded.keyword_hint, screen_title = excluded.screen_title,
  screen_text = excluded.screen_text, challenges = excluded.challenges,
  after_photo_text = excluded.after_photo_text, reward_phrase = excluded.reward_phrase,
  reward_letter = excluded.reward_letter, links = excluded.links,
  admin_secret = excluded.admin_secret, admin_note = excluded.admin_note;

-- ───────────────────────── Vales ─────────────────────────

-- cost: lo que pagó al canjearlo. El precio se calcula solo (su total entre los tres).
insert into vouchers (id, cost, text) values
  (1, 0, $$un masaje$$),
  (2, 0, $$tú eliges peli y cena una noche$$),
  (3, 0, $$una ruta en moto donde tú digas$$),
  (4, 0, $$una sesión de apapachos$$),
  (5, 0, $$un desayuno en la cama$$),
  (6, 0, $$una cena hecha por mí, la que tú elijas$$),
  (7, 0, $$un plan sorpresa organizado por mí$$),
  (8, 0, $$una escapada de un día donde tú digas$$),
  (9, 0, $$una noche de juegos de mesa o videojuegos$$),
  (10, 0, $$un comodín, un sí a lo que tú pidas$$)
on conflict (id) do update set text = excluded.text;

-- ───────────────────────── Estado inicial ─────────────────────────

-- El epílogo ya no es una parada: es el cierre que se abre tras la Alhambra.
delete from stops where id = 'epilogo';

insert into game (id) values (true) on conflict (id) do nothing;

insert into stop_state (stop_id, status)
select id, 'locked'::stop_status from stops
on conflict (stop_id) do nothing;
