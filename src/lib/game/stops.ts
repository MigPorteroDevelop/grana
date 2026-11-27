import "server-only";
import { GameError } from "./errors";
import { pickLink } from "./links";
import { matches } from "./normalize";
import { award, revoke } from "./points";
import {
  db,
  getAnswers,
  getContent,
  getGame,
  getPhotos,
  getStopStates,
  getStops,
  must,
  nowIso,
  saveAnswer,
  transitionStop,
} from "./repo";
import { STOP_IDS, type AnswerRow, type ChallengeDef, type PhotoRow, type StopRow, type StopStateRow } from "./types";

// ───────── Utilidades compartidas (también las usa el panel y la vista de ella) ─────────

export function hiddenSet(states: Map<string, StopStateRow>): Set<string> {
  return new Set([...states.values()].filter((s) => s.status === "hidden").map((s) => s.stop_id));
}

export const isRequired = (c: ChallengeDef) => c.required !== false;

export function challengeDone(
  stopId: string,
  c: ChallengeDef,
  answers: AnswerRow[],
  photos: PhotoRow[],
): boolean {
  if (c.type === "photo")
    return photos.some((p) => p.kind === "challenge" && p.stop_id === stopId && p.challenge_id === c.id);
  return answers.some((a) => a.scope === stopId && a.challenge_id === c.id);
}

export function allRequiredDone(stop: StopRow, answers: AnswerRow[], photos: PhotoRow[]) {
  return stop.challenges.filter(isRequired).every((c) => challengeDone(stop.id, c, answers, photos));
}

// ───────── Contexto de una acción de ella ─────────

/** Ella identifica las paradas por su número de orden (`n`), nunca por id: no destripa. */
async function loadByOrd(n: number) {
  const [game, stops, states] = await Promise.all([getGame(), getStops(), getStopStates()]);
  if (!game.revealed_at) throw new GameError("not_allowed", "Sin revelar");
  const stop = stops.find((s) => s.ord === n);
  const state = stop && states.get(stop.id);
  if (!stop || !state || state.status === "hidden" || state.status === "locked")
    throw new GameError("not_found", `Parada ${n} no disponible`);
  return { stop, state, states };
}

function requireStatus(state: StopStateRow, ...allowed: StopStateRow["status"][]) {
  if (!allowed.includes(state.status))
    throw new GameError("not_allowed", `La parada está «${state.status}»`);
}

// ───────── Pregunta previa / adivina el sitio ─────────

export async function submitPre(n: number, answer: string) {
  const { stop, state } = await loadByOrd(n);
  requireStatus(state, "active");
  if (!stop.pre) throw new GameError("bad_request", "Esta parada no tiene pregunta previa");
  if (state.pre_solved) return { correct: true as const, text: stop.pre.success };

  if (!matches(answer, stop.pre.answers)) {
    await transitionStop(stop.id, ["active"], { pre_fails: state.pre_fails + 1 });
    return { correct: false as const, text: stop.pre.fail };
  }
  await transitionStop(stop.id, ["active"], { pre_solved: true });
  return { correct: true as const, text: stop.pre.success };
}

/** «Ya lo veré al llegar». */
export async function skipGuess(n: number) {
  const { stop, state } = await loadByOrd(n);
  requireStatus(state, "active");
  if (stop.pre?.type !== "guess") throw new GameError("bad_request", "No hay adivina el sitio");
  await transitionStop(stop.id, ["active"], { pre_skipped: true });
  return { ok: true as const };
}

// ───────── Palabra clave ─────────

export async function submitKeyword(n: number, answer: string) {
  const { stop, state } = await loadByOrd(n);
  if (state.status !== "active") return { correct: true as const }; // ya abierta
  const content = await getContent();

  if (!matches(answer, stop.keyword_answers)) {
    const fails = state.keyword_fails + 1;
    await transitionStop(stop.id, ["active"], { keyword_fails: fails });
    const hint =
      stop.keyword_hint && fails >= content.stops_common.keyword_hint_after_fails
        ? stop.keyword_hint
        : null;
    return { correct: false as const, hint };
  }

  const now = nowIso();
  // El epílogo no tiene retos ni premio: la palabra clave lo da por terminado.
  const patch: Partial<StopStateRow> =
    stop.id === STOP_IDS.epilogue
      ? { status: "completed", unlocked_at: now, completed_at: now }
      : { status: "unlocked", unlocked_at: now };
  await transitionStop(stop.id, ["active"], patch);
  return { correct: true as const };
}

// ───────── Retos (texto, elección, check) ─────────

export async function submitChallengeAnswer(n: number, challengeId: string, rawValue: string) {
  const { stop, state } = await loadByOrd(n);
  requireStatus(state, "unlocked");
  const c = stop.challenges.find((x) => x.id === challengeId);
  if (!c) throw new GameError("not_found", `Reto ${challengeId} no existe`);
  if (c.type === "photo") throw new GameError("bad_request", "Las fotos van por su propia subida");

  let value = rawValue.trim();
  if (c.type === "text") {
    if (!value) throw new GameError("bad_request", "Respuesta vacía");
    value = value.slice(0, 2000);
  } else if (c.type === "choice") {
    if (!c.options?.some((o) => o.value === value))
      throw new GameError("bad_request", "Opción no válida");
  } else if (c.type === "check") {
    if (value !== "true" && value !== "false") throw new GameError("bad_request", "Valor no válido");
  }

  if (c.requires) {
    const answers = await getAnswers(stop.id);
    const dep = stop.challenges.find((x) => x.id === c.requires);
    const photos = dep?.type === "photo" ? await getPhotos() : [];
    if (dep && !challengeDone(stop.id, dep, answers, photos))
      throw new GameError("not_allowed", `Antes hay que completar «${dep.id}»`);
  }

  await saveAnswer(stop.id, c.id, value);

  if (c.bonusValue !== undefined) {
    if (value === c.bonusValue) await award(`bonus:${stop.id}`, stop.bonus_points);
    else await revoke([`bonus:${stop.id}`]);
  }
  return { ok: true as const };
}

// ───────── Reclamar premio / abrir la carta ─────────

export async function claimReward(n: number) {
  const { stop, state, states } = await loadByOrd(n);
  if (state.status === "completed")
    return { points: 0, phrase: stop.reward_phrase, letter: stop.reward_letter, link: state.link_text };
  requireStatus(state, "unlocked");

  if (stop.id === STOP_IDS.dinner) {
    if (!state.letter_released) throw new GameError("not_allowed", "Miguel aún no ha abierto la carta");
  } else {
    const [answers, photos] = await Promise.all([getAnswers(stop.id), getPhotos()]);
    if (!allRequiredDone(stop, answers, photos))
      throw new GameError("not_allowed", "Faltan retos por completar");
  }

  const content = await getContent();
  const link = pickLink(stop, hiddenSet(states), content.stops_common.link_neutral);
  const changed = await transitionStop(stop.id, ["unlocked"], {
    status: "completed",
    completed_at: nowIso(),
    link_text: link,
  });
  if (changed) await award(`stop:${stop.id}`, stop.points);
  return {
    points: changed ? stop.points : 0,
    phrase: stop.reward_phrase,
    letter: stop.reward_letter,
    link,
  };
}

// ───────── Última visita ─────────

export async function touchVisit() {
  must(await db().from("game").update({ last_visit_at: nowIso() }).eq("id", true), "visit");
}
