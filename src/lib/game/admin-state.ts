import "server-only";
import { CHEST_ID, chestState, QUESTION_ID, SEEN_ID } from "./closing";
import { nextOpenChallenge } from "./phase0";
import { collagePhotos, signPaths } from "./photos";
import { totalTomatoes } from "./points";
import {
  getAnswers,
  getContent,
  getGame,
  getPhase0,
  getPhotos,
  getStopStates,
  getStops,
  getVouchers,
} from "./repo";
import { STOP_IDS, type StopStatus } from "./types";

// Todo lo que ve Miguel en /admin. Aquí sí van palabras clave, respuestas y secretos.

export type AdminStop = {
  id: string;
  phase: number;
  dayLabel: string;
  dayOrd: number;
  name: string;
  icon: string;
  kind: "fixed" | "optional";
  status: StopStatus;
  keywords: string[];
  pre: { type: "question" | "guess"; prompt: string; answers: string[]; solved: boolean; fails: number } | null;
  keywordFails: number;
  isDinner: boolean;
  isLast: boolean; // lleva el botón «Abrir el cofre 🎁»
  secret: string | null;
  note: string | null;
  letterReleased: boolean;
  releaseLabel: string | null; // botón para abrir lo que espera (la carta de la cena)
  activatedAt: string | null;
  completedAt: string | null;
};

export async function buildAdminState() {
  const [content, game, phase0, stops, states, answers, photos, vouchers, tomatoes] = await Promise.all([
    getContent(),
    getGame(),
    getPhase0(),
    getStops(),
    getStopStates(),
    getAnswers(),
    getPhotos(),
    getVouchers(),
    totalTomatoes(),
  ]);

  const adminStops: AdminStop[] = stops.map((s) => {
    const st = states.get(s.id)!;
    return {
      id: s.id,
      phase: s.phase,
      dayLabel: s.day_label,
      dayOrd: s.day_ord,
      name: s.admin_name,
      icon: s.icon,
      kind: s.kind,
      status: st.status,
      keywords: s.keyword_answers,
      pre: s.pre && {
        type: s.pre.type,
        prompt: s.pre.prompt,
        answers: s.pre.answers,
        solved: st.pre_solved,
        fails: st.pre_fails,
      },
      keywordFails: st.keyword_fails,
      isDinner: s.id === STOP_IDS.dinner,
      isLast: s.id === STOP_IDS.last,
      secret: s.admin_secret,
      note: s.admin_note,
      letterReleased: st.letter_released,
      releaseLabel: s.id === STOP_IDS.dinner ? "Abrir carta 💌" : null,
      activatedAt: st.activated_at,
      completedAt: st.completed_at,
    };
  });

  const current = adminStops.find((s) => s.status === "active" || s.status === "unlocked") ?? null;
  const next = adminStops.find((s) => s.status === "locked") ?? null;

  // ── Fase 0 ──
  const open = nextOpenChallenge(phase0, game.phase0_solved);
  const phase0View = {
    lockPassed: game.lock_passed,
    lockFails: game.lock_fails,
    lockAnswers: content.lock.answers,
    revealedAt: game.revealed_at,
    revealedBy: game.revealed_at ? (game.destination_guessed ? "destino" : "anagrama") : null,
    destinationFails: game.destination_fails,
    destinationAnswers: [...content.destination.alhambra, ...content.destination.granada],
    anagramWord: content.anagram.word,
    suitcase: { checked: game.suitcase_checked.length, total: content.suitcase.items.length },
    passLabel: !game.lock_passed
      ? "Pasar el bloqueo"
      : open
        ? `Dar por superada la prueba ${open.id}`
        : "Resolver el anagrama",
    canGoBack: !game.revealed_at && (game.phase0_solved.length > 0 || game.lock_passed),
    challenges: phase0.map((c) => ({
      id: c.id,
      letter: c.letter,
      kind: c.kind,
      prompt: c.prompt,
      answers: c.accept_any ? ["(cualquier texto)"] : c.answers,
      solved: game.phase0_solved.includes(c.id),
      open: !game.revealed_at && game.lock_passed && open?.id === c.id,
      fails: game.phase0_fails[String(c.id)] ?? 0,
    })),
  };

  // ── Sus respuestas, en orden de llegada ──
  const writtenAnswers = answers.filter((a) => a.challenge_id !== CHEST_ID && a.challenge_id !== SEEN_ID).map((a) => {
    if (a.scope === "phase0") {
      const c = phase0.find((x) => String(x.id) === a.challenge_id);
      return { where: "Fase 0 · letras", label: c?.prompt ?? `Prueba ${a.challenge_id}`, value: a.value, at: a.created_at };
    }
    if (a.scope === STOP_IDS.last && a.challenge_id === QUESTION_ID)
      return { where: "El cierre", label: content.epilogue.question, value: a.value, at: a.created_at };
    const stop = stops.find((s) => s.id === a.scope);
    const ch = stop?.challenges.find((c) => c.id === a.challenge_id);
    const value =
      ch?.type === "choice"
        ? (ch.options?.find((o) => o.value === a.value)?.label ?? a.value)
        : ch?.type === "check"
          ? a.value === "true"
            ? "Sí"
            : "No"
          : a.value;
    return { where: stop?.admin_name ?? a.scope, label: ch?.label ?? a.challenge_id, value, at: a.created_at };
  });

  return {
    tomatoes,
    photoCount: photos.length,
    // Para «Descargar todas las fotos»: originales con su nombre de archivo.
    photos: photos.length ? (await collagePhotos()).map((p) => ({ original: p.original, fileName: p.fileName })) : [],
    freePhotos: await freeThumbs(),
    lastVisitAt: game.last_visit_at,
    chest: {
      state: chestState(answers),
      available: states.get(STOP_IDS.last)?.status === "completed",
    },
    finalMessage: content.epilogue.final_message,
    reminder: content.stops_common.panel_reminder,
    current,
    next,
    phase0: phase0View,
    stops: adminStops,
    answers: writtenAnswers,
    vouchers: vouchers.filter((v) => v.redeemed_at),
  };
}

export type AdminState = Awaited<ReturnType<typeof buildAdminState>>;

/** Sus fotos libres en miniatura, la última primero, para poder borrarlas desde el panel. */
async function freeThumbs() {
  const free = (await getPhotos())
    .filter((p) => p.kind === "free")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const signed = await signPaths(free.map((p) => p.thumb_path));
  return free.flatMap((p) => {
    const url = p.thumb_path && signed.get(p.thumb_path);
    return url ? [{ id: p.id, url, at: p.created_at }] : [];
  });
}
