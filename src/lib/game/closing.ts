import "server-only";
import { GameError } from "./errors";
import { award, totalTomatoes } from "./points";
import { MIN_FREE_TEXT_WORDS, wordCount } from "./normalize";
import { notifyPlayer } from "./realtime";
import { db, getAnswers, getStopStates, getVouchers, must, nowIso, saveAnswer } from "./repo";
import { STOP_IDS, type AnswerRow } from "./types";
import { priceVouchers } from "./vouchers";

// El cierre (sección 6.3): el cofre que Miguel abre al terminar la Alhambra y la tienda.
//
// El estado del cofre se guarda como una respuesta más de la Alhambra, así «Reiniciar parada»
// y «Reiniciar todo» lo cierran solos:
//   sin fila → cerrado · «listo» → Miguel lo ha abierto en el panel · «abierto» → ella lo ha abierto

export const CHEST_ID = "cofre";
/** «Lo que más te ha gustado del finde»: se pregunta en el cierre, no en la parada. */
export const QUESTION_ID = "gustado";
/** Ya ha visto el cierre entero (hasta el mensaje final): al volver, solo los collages. */
export const SEEN_ID = "cierre_visto";
export type ChestState = "locked" | "ready" | "open";

export function chestState(answers: AnswerRow[]): ChestState {
  const v = answers.find((a) => a.scope === STOP_IDS.last && a.challenge_id === CHEST_ID)?.value;
  return v === "abierto" ? "open" : v === "listo" ? "ready" : "locked";
}

/** Panel: «Abrir el cofre 🎁» (con la Alhambra ya superada). */
export async function releaseChest() {
  const [states, answers] = await Promise.all([getStopStates(), getAnswers(STOP_IDS.last)]);
  if (states.get(STOP_IDS.last)?.status !== "completed")
    throw new GameError("not_allowed", "Primero tiene que terminar la Alhambra");
  if (chestState(answers) !== "locked") return;
  await saveAnswer(STOP_IDS.last, CHEST_ID, "listo");
  await notifyPlayer();
}

/** Ella pulsa «Abrir el cofre ✨». */
export async function openChest() {
  const chest = chestState(await getAnswers(STOP_IDS.last));
  if (chest === "locked") throw new GameError("not_allowed", "Miguel aún no ha abierto el cofre");
  if (chest === "ready") await saveAnswer(STOP_IDS.last, CHEST_ID, "abierto");
  return { ok: true as const };
}

/** Ha llegado al mensaje final del cierre. */
export async function closingSeen() {
  const answers = await getAnswers(STOP_IDS.last);
  if (chestState(answers) !== "open") throw new GameError("not_allowed", "El cofre está cerrado");
  if (!answers.some((a) => a.challenge_id === SEEN_ID)) await saveAnswer(STOP_IDS.last, SEEN_ID, "sí");
  return { ok: true as const };
}

/** Su respuesta a la pregunta del cierre (sale después en un pósit). */
export async function answerQuestion(raw: string) {
  if (chestState(await getAnswers(STOP_IDS.last)) !== "open")
    throw new GameError("not_allowed", "El cofre está cerrado");
  const value = raw.trim();
  if (wordCount(value) < MIN_FREE_TEXT_WORDS) throw new GameError("bad_request", "Respuesta demasiado corta");
  await saveAnswer(STOP_IDS.last, QUESTION_ID, value);
  return { ok: true as const };
}

/** Canjear un vale: gasta su parte de los tomatitos. En `cost` queda lo que ha pagado. */
export async function redeemVoucher(id: number) {
  const [answers, vouchers, tomatoes] = await Promise.all([
    getAnswers(STOP_IDS.last),
    getVouchers(),
    totalTomatoes(),
  ]);
  if (chestState(answers) !== "open") throw new GameError("not_allowed", "La tienda está cerrada");
  const v = priceVouchers(vouchers, tomatoes).find((x) => x.id === id);
  if (!v) throw new GameError("not_found", `Vale ${id} no existe`);
  if (v.redeemed_at) return { ok: true as const };

  // Solo cobra quien consigue marcarlo (doble toque).
  const marked = must(
    await db().from("vouchers").update({ redeemed_at: nowIso(), cost: v.cost }).eq("id", id).is("redeemed_at", null).select("id"),
    "voucher redeem",
  ) as unknown[];
  if (!marked.length) return { ok: true as const };
  try {
    await award(`voucher:${id}`, -v.cost);
  } catch (e) {
    await db().from("vouchers").update({ redeemed_at: null }).eq("id", id);
    throw e;
  }
  return { ok: true as const };
}
