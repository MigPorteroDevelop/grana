import "server-only";
import { chestState, QUESTION_ID, SEEN_ID } from "./closing";
import { challengePhoto, collagePhotos, freePhotoOpen, signPaths } from "./photos";
import { isMinigame, canGuessDestination, nextOpenChallenge } from "./phase0";
import { totalTomatoes } from "./points";
import { playerChannel } from "./realtime";
import { getAnswers, getContent, getGame, getPhase0, getPhotos, getStopStates, getStops, getVouchers } from "./repo";
import { allRequiredDone, challengeDone, isRequired } from "./stops";
import { STOP_IDS, type ChallengeDef, type StopStatus } from "./types";
import { priceVouchers } from "./vouchers";

// Lo ÚNICO que recibe el móvil de ella (sección 11.3):
// - Nada de Granada/Alhambra antes de la revelación.
// - Ni respuestas, ni palabras clave, ni pistas antes de tiempo.
// - Paradas identificadas por número de orden; sin nombre hasta superarlas.
// - El restaurante y la hora del sábado, nunca (admin_secret no sale de aquí).

export type LetterChallengeView = {
  id: number;
  kind: "question" | "riddle" | "memory" | "catch" | "simon" | "final";
  icon: string;
  status: "locked" | "open" | "solved";
  letter: string | null; // solo si está superada
  prompt: string | null; // solo si está abierta
  hint: string | null; // solo tras 3 fallos
  skip: string | null; // minijuego: botón para saltarlo, tras 3 intentos fallidos
};

export type ChallengeView = Omit<ChallengeDef, "bonusValue" | "central" | "epilogue"> & {
  required: boolean;
  done: boolean;
  value: string | null;
  photo: { id: string; url: string } | null; // miniatura
};

export type StopView = {
  n: number;
  dayLabel: string;
  dayOrd: number;
  status: Exclude<StopStatus, "hidden">;
  variant?: "normal" | "dinner";
  icon?: string;
  name?: string; // solo superada
  activationText?: string | null;
  hint?: string | null;
  pre?: {
    type: "question" | "guess";
    prompt: string;
    solved: boolean;
    skipped: boolean;
    successText: string | null; // solo si la ha acertado
  } | null;
  keyword?: { prompt: string; hint: string | null };
  screen?: { title: string | null; text: string | null };
  challenges?: ChallengeView[];
  afterPhotoText?: string | null;
  letterReady?: boolean;
  canClaim?: boolean;
  reward?: { phrase: string | null; letter: string | null; points: number };
  link?: string | null;
  photo?: { id: string; url: string } | null; // miniatura para el mapa
};

export async function buildPlayerState() {
  const [content, game, tomatoes] = await Promise.all([getContent(), getGame(), totalTomatoes()]);
  const base = { tomatoes, channel: playerChannel() };

  // ── 1. Bloqueo ──
  if (!game.lock_passed) {
    return {
      ...base,
      stage: "lock" as const,
      lock: { intro: content.lock.intro, question: content.lock.question, yes: content.lock.yes, no: content.lock.no },
    };
  }

  // ── 2. Letras y anagrama ──
  if (!game.revealed_at) {
    const all = await getPhase0();
    const open = nextOpenChallenge(all, game.phase0_solved);
    const challenges: LetterChallengeView[] = all.map((c) => {
      const solved = game.phase0_solved.includes(c.id);
      const isOpen = open?.id === c.id;
      const fails = game.phase0_fails[String(c.id)] ?? 0;
      return {
        id: c.id,
        kind: c.kind,
        icon: c.icon,
        status: solved ? "solved" : isOpen ? "open" : "locked",
        letter: solved ? c.letter : null,
        prompt: isOpen ? c.prompt : null,
        hint: isOpen && c.hint && fails >= content.letters.hint_after_fails ? c.hint : null,
        skip: isOpen && isMinigame(c) && fails >= content.letters.hint_after_fails ? content.letters.skip_button : null,
      };
    });
    const allSolved = !open;
    return {
      ...base,
      stage: "letters" as const,
      letters: {
        // Casillas en orden de obtención (A · R · L · A · B · A · M · H).
        slots: all.map((c) => (game.phase0_solved.includes(c.id) ? c.letter : null)),
        challenges,
        memorySymbols: content.memory.symbols,
        catchGame: content.catch_game,
        simonGame: content.simon_game,
        // null hasta superar los minijuegos.
        destinationButton: canGuessDestination(all, game.phase0_solved) ? content.destination.button : null,
        anagram: allSolved ? { ready: content.anagram.ready, tiles: all.map((c) => c.letter) } : null,
      },
    };
  }

  // ── 3. Revelación, maleta y finde ──
  const [stops, states, answers, photos] = await Promise.all([
    getStops(),
    getStopStates(),
    getAnswers(),
    getPhotos(),
  ]);
  const common = content.stops_common;

  // La parada más avanzada a la que se ha llegado: las opcionales anteriores que se quedaron
  // sin hacer no salen en el mapa (se las ha saltado y el camino se une sin hueco).
  const reached = Math.max(
    0,
    ...stops.filter((s) => states.get(s.id)?.status !== "hidden" && states.get(s.id)?.status !== "locked").map((s) => s.ord),
  );

  const signed = await signPaths(photos.map((p) => p.thumb_path));
  const photoOf = (stopId: string, challengeId: string) => {
    const p = challengePhoto(photos, stopId, challengeId);
    const url = p?.thumb_path && signed.get(p.thumb_path);
    return p && url ? { id: p.id, url } : null;
  };

  const views: StopView[] = [];
  for (const stop of stops) {
    const st = states.get(stop.id);
    if (!st || st.status === "hidden") continue;
    if (st.status === "locked" && stop.kind === "optional" && stop.ord < reached) continue;
    const v: StopView = { n: stop.ord, dayLabel: stop.day_label, dayOrd: stop.day_ord, status: st.status };
    views.push(v);
    if (st.status === "locked") continue;

    // active+
    v.variant = stop.id === STOP_IDS.dinner ? "dinner" : "normal";
    // El icono destripa el sitio: solo cuando lo ha acertado o ya ha llegado (palabra clave).
    v.icon = st.status !== "active" || st.pre_solved ? stop.icon : undefined;
    v.activationText = st.activation_text;
    v.hint = stop.hint;
    v.pre = stop.pre && {
      type: stop.pre.type,
      prompt: stop.pre.prompt,
      solved: st.pre_solved,
      skipped: st.pre_skipped,
      successText: st.pre_solved ? stop.pre.success : null,
    };
    v.keyword = {
      prompt: stop.keyword_prompt ?? common.keyword_prompt,
      hint:
        stop.keyword_hint && st.keyword_fails >= common.keyword_hint_after_fails ? stop.keyword_hint : null,
    };
    if (st.status === "active") continue;

    // unlocked+
    v.screen = { title: stop.screen_title, text: stop.screen_text };
    v.challenges = stop.challenges.map((c) => {
      const a = answers.find((x) => x.scope === stop.id && x.challenge_id === c.id);
      return {
        id: c.id,
        type: c.type,
        label: c.label,
        options: c.options,
        requires: c.requires,
        inputMode: c.inputMode,
        minWords: c.minWords,
        required: isRequired(c),
        done: challengeDone(stop.id, c, answers, photos),
        value: a?.value ?? null,
        photo: c.type === "photo" ? photoOf(stop.id, c.id) : null,
      };
    });
    if (stop.after_photo_text) {
      const photoDone = v.challenges.some((c) => c.type === "photo" && c.done);
      v.afterPhotoText = photoDone ? stop.after_photo_text : null;
    }
    if (v.variant === "dinner") v.letterReady = st.letter_released;
    v.canClaim =
      st.status === "unlocked" &&
      (v.variant === "dinner" ? st.letter_released : allRequiredDone(stop, answers, photos));
    if (st.status === "unlocked") continue;

    // completed
    v.name = stop.name;
    v.reward = { phrase: stop.reward_phrase, letter: stop.reward_letter, points: stop.points };
    v.link = st.link_text;
    v.photo = v.challenges.find((c) => c.photo)?.photo ?? null;
  }

  const lastCompleted = stops
    .map((s) => states.get(s.id)!)
    .filter((s) => s.status === "completed" && s.link_text && s.completed_at)
    .sort((a, b) => b.completed_at!.localeCompare(a.completed_at!))[0];



  // ── El cierre: nada de su contenido sale hasta que toca ──
  const chest = chestState(answers);
  const e = content.epilogue;

  return {
    ...base,
    stage: "trip" as const,
    chest,
    chestIntro: chest === "locked" ? null : { text: e.chest_text, button: e.chest_button },
    closing: chest === "open" ? await buildClosing() : null,
    revelation: {
      ...content.revelation,
      countdown: content.countdown,
    },
    suitcase: {
      items: content.suitcase.items,
      checked: game.suitcase_checked,
      done: !!game.suitcase_done_at,
      doneText: content.suitcase.done,
      button: content.suitcase.button,
    },
    waitingText: content.waiting.text,
    guess: { prompt: common.guess_prompt, skip: common.guess_skip },
    stops: views,
    lastLink: chest === "locked" ? (lastCompleted?.link_text ?? null) : null,
    freePhoto: freePhotoOpen(stops, states, photos),
    // «Mis fotos 🗂️»: sus fotos libres, la última primero, para borrar las que no le gusten.
    freePhotos: photos
      .filter((p) => p.kind === "free")
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .flatMap((p) => {
        const url = p.thumb_path && signed.get(p.thumb_path);
        return url ? [{ id: p.id, url }] : [];
      }),
  };

  async function buildClosing() {
    const vouchers = priceVouchers(await getVouchers(), tomatoes);
    const titles = { deseo: e.postit_deseo, antes: e.postit_antes };
    const liked = answers.find((a) => a.scope === STOP_IDS.last && a.challenge_id === QUESTION_ID)?.value;
    return {
      title: e.title,
      subtitle: e.subtitle,
      // Lo ganado en total, aunque luego lo gaste en la tienda.
      score: tomatoes + vouchers.reduce((sum, v) => sum + (v.redeemed_at ? v.cost : 0), 0),
      scoreLabel: e.score_label,
      scoreButton: e.score_button,
      shopTitle: e.shop_title,
      shopText: e.shop_text,
      vouchers: vouchers.map((v) => ({ id: v.id, cost: v.cost, text: v.text, redeemed: !!v.redeemed_at })),
      nextButton: e.next_button,
      question: liked ? null : e.question, // null si ya la ha contestado
      // Ya lo ha visto entero: al volver al cofre, solo los collages.
      seen: answers.some((a) => a.scope === STOP_IDS.last && a.challenge_id === SEEN_ID),
      answersTitle: e.answers_title,
      // Sin respuesta (parada oculta), no hay pósit.
      postits: [
        ...stops.flatMap((s) =>
        s.challenges.flatMap((c) => {
          const text = answers.find((a) => a.scope === s.id && a.challenge_id === c.id)?.value;
          return c.epilogue && text ? [{ title: titles[c.epilogue], text }] : [];
        }),
      ),
        ...(liked ? [{ title: e.postit_gustado, text: liked }] : []),
      ],
      collage: {
        ...content.collage,
        photos: await collagePhotos(),
        button: e.collage_button,
        photosButton: e.photos_button,
        next: e.collage_next,
      },
      finalMessage: e.final_message,
    };
  }
}

export type PlayerState = Awaited<ReturnType<typeof buildPlayerState>>;
