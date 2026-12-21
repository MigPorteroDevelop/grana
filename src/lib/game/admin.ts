import "server-only";
import { randomUUID } from "node:crypto";
import { GameError } from "./errors";
import { pickActivationText } from "./links";
import { award, revoke } from "./points";
import { notifyPlayer } from "./realtime";
import { db, deletePhotos, getPhotos, getStop, getStopStates, getStops, getVouchers, must, nowIso, transitionStop } from "./repo";
import { hiddenSet } from "./stops";
import { STOP_IDS, type StopStateRow } from "./types";

// Acciones del panel de Miguel (sección 9). Cada una avisa al móvil de ella al terminar.

const IN_PROGRESS: StopStateRow["status"][] = ["active", "unlocked"];

function inProgress(states: Map<string, StopStateRow>, exceptId?: string) {
  return [...states.values()].find((s) => IN_PROGRESS.includes(s.status) && s.stop_id !== exceptId);
}

async function requireNoneInProgress(states: Map<string, StopStateRow>, exceptId?: string) {
  const other = inProgress(states, exceptId);
  if (other) {
    const stop = await getStop(other.stop_id);
    throw new GameError("conflict", `Ya hay una parada en curso: ${stop.admin_name}`);
  }
}

const freshProgress = {
  pre_solved: false,
  pre_skipped: false,
  pre_fails: 0,
  keyword_fails: 0,
  link_text: null,
  letter_released: false,
  letter_released_at: null,
  unlocked_at: null,
  completed_at: null,
} satisfies Partial<StopStateRow>;

/**
 * Oculta una opcional. Si estaba a medias, se borran sus respuestas y su bonus,
 * y sus fotos pasan a libres (no se pierden).
 */
async function hideOptional(stopId: string, status: StopStateRow["status"]) {
  if (status === "unlocked") {
    must(await db().from("answers").delete().eq("scope", stopId), "hide answers");
    must(
      await db()
        .from("photos")
        .update({ kind: "free", stop_id: null, challenge_id: null })
        .eq("kind", "challenge")
        .eq("stop_id", stopId),
      "hide photos",
    );
    await revoke([`stop:${stopId}`, `bonus:${stopId}`]);
  }
  await transitionStop(stopId, ["locked", "active", "unlocked"], {
    ...freshProgress,
    status: "hidden",
    hidden_at: nowIso(),
    activated_at: null,
    activation_text: null,
  });
}

/**
 * Antes de activar o desbloquear otra parada: si hay una opcional en curso, se oculta
 * (Miguel ha decidido saltársela). Si la que está en curso es fija, no se deja.
 */
async function skipOptionalInProgress(exceptId: string) {
  const states = await getStopStates();
  const other = inProgress(states, exceptId);
  if (!other) return;
  const stop = await getStop(other.stop_id);
  if (stop.kind !== "optional")
    throw new GameError("conflict", `Ya hay una parada fija en curso: ${stop.admin_name}`);
  await hideOptional(stop.id, other.status);
}

/**
 * Las opcionales anteriores a `stop` que siguen sin empezar se ocultan solas al saltárselas,
 * para que no se queden «???» en el mapa. Devuelve el estado actualizado.
 */
async function hideSkipped(stopOrd: number) {
  const [stops, states] = await Promise.all([getStops(), getStopStates()]);
  const skipped = stops.filter(
    (s) => s.ord < stopOrd && s.kind === "optional" && states.get(s.id)?.status === "locked",
  );
  for (const s of skipped)
    await transitionStop(s.id, ["locked"], { ...freshProgress, status: "hidden", hidden_at: nowIso() });
  return skipped.length ? getStopStates() : states;
}

/** «Activar esta»: activa una parada concreta (las opcionales saltadas se ocultan). */
export async function activateStop(stopId: string) {
  const [stop, states0] = await Promise.all([getStop(stopId), getStopStates()]);
  if (states0.get(stopId)?.status !== "locked")
    throw new GameError("not_allowed", "Solo se puede activar una parada pendiente");
  await skipOptionalInProgress(stopId);
  const states = await hideSkipped(stop.ord);

  const ok = await transitionStop(stopId, ["locked"], {
    ...freshProgress,
    status: "active",
    activated_at: nowIso(),
    activation_text: pickActivationText(stop, hiddenSet(states)),
  });
  if (!ok) throw new GameError("conflict", "No se pudo activar (¿doble toque?)");
  await notifyPlayer();
  return { stopId };
}

/** «Activar siguiente»: la siguiente parada no oculta y sin empezar, en el orden de la ruta. */
export async function activateNext() {
  const [stops, states] = await Promise.all([getStops(), getStopStates()]);
  const next = stops.find((s) => states.get(s.id)?.status === "locked");
  if (!next) throw new GameError("not_found", "No quedan paradas por activar");
  return activateStop(next.id);
}

/** «Desbloquear ahora»: salta pregunta previa y palabra clave. */
export async function unlockNow(stopId: string) {
  const [stop, states0] = await Promise.all([getStop(stopId), getStopStates()]);
  const state = states0.get(stopId)!;
  if (state.status !== "locked" && state.status !== "active")
    throw new GameError("not_allowed", `No se puede desbloquear una parada «${state.status}»`);
  if (state.status === "locked") await skipOptionalInProgress(stopId);
  else await requireNoneInProgress(states0, stopId);
  const states = state.status === "locked" ? await hideSkipped(stop.ord) : states0;

  const now = nowIso();
  const fromLocked: Partial<StopStateRow> =
    state.status === "locked"
      ? { ...freshProgress, activated_at: now, activation_text: pickActivationText(stop, hiddenSet(states)) }
      : {};
  const patch: Partial<StopStateRow> = { ...fromLocked, status: "unlocked", unlocked_at: now };

  const ok = await transitionStop(stopId, ["locked", "active"], patch);
  if (!ok) throw new GameError("conflict", "No se pudo desbloquear");
  await notifyPlayer();
}

/** Interruptor 🟢 Activa / ⚪ Oculta (solo opcionales). */
export async function setHidden(stopId: string, hidden: boolean) {
  const [stop, states] = await Promise.all([getStop(stopId), getStopStates()]);
  if (stop.kind !== "optional") throw new GameError("not_allowed", "Las paradas fijas no se ocultan");
  const state = states.get(stopId)!;

  if (hidden) {
    if (state.status === "hidden") return;
    if (state.status === "completed") throw new GameError("not_allowed", "No se puede ocultar una parada superada");
    await hideOptional(stopId, state.status);
  } else {
    if (state.status !== "hidden") return;
    await transitionStop(stopId, ["hidden"], { status: "locked", hidden_at: null });
  }
  await notifyPlayer();
}

/** «Reiniciar parada»: vuelve a «active», borra respuestas y fotos de reto, resta sus puntos. */
export async function resetStop(stopId: string) {
  const [stop, states, photos] = await Promise.all([getStop(stopId), getStopStates(), getPhotos()]);
  const state = states.get(stopId)!;
  if (state.status === "hidden") throw new GameError("not_allowed", "La parada está oculta");
  await requireNoneInProgress(states, stopId);

  must(await db().from("answers").delete().eq("scope", stopId), "reset answers");
  await deletePhotos(photos.filter((p) => p.kind === "challenge" && p.stop_id === stopId));
  await revoke([`stop:${stopId}`, `bonus:${stopId}`]);
  // Con la Alhambra se cierra el cofre: los vales vuelven a la tienda y se devuelve lo gastado.
  if (stopId === STOP_IDS.last) {
    const vouchers = (await getVouchers()).filter((v) => v.redeemed_at);
    await revoke(vouchers.map((v) => `voucher:${v.id}`));
    must(await db().from("vouchers").update({ redeemed_at: null }).gte("id", 0), "reset vouchers");
  }

  const ok = await transitionStop(stopId, ["locked", "active", "unlocked", "completed"], {
    ...freshProgress,
    status: "active",
    activated_at: nowIso(),
    activation_text: pickActivationText(stop, hiddenSet(states)),
  });
  if (!ok) throw new GameError("conflict", "No se pudo reiniciar");
  await notifyPlayer();
}

/** «Abrir carta 💌» (cena): a ella le aparece «Ábrelo ahora 💌». */
export async function release(stopId: string) {
  const states = await getStopStates();
  if (stopId !== STOP_IDS.dinner)
    throw new GameError("not_allowed", "Esta parada no tiene nada que abrir");
  const state = states.get(stopId)!;
  if (state.status !== "unlocked")
    throw new GameError("not_allowed", "La parada tiene que estar desbloqueada");
  if (state.letter_released) return;
  await transitionStop(stopId, ["unlocked"], {
    letter_released: true,
    letter_released_at: nowIso(),
  });
  await notifyPlayer();
}

/** «Regalar +10 🍅». */
export async function giftTomatoes() {
  await award(`gift:${randomUUID()}`, 10);
  await notifyPlayer();
}

/** «Reiniciar todo» (la doble confirmación la pide el panel). */
export async function resetAll() {
  await deletePhotos(await getPhotos());
  must(await db().from("answers").delete().gte("id", 0), "reset answers");
  must(await db().from("points_log").delete().gte("id", 0), "reset points");
  must(await db().from("vouchers").update({ redeemed_at: null }).gte("id", 0), "reset vouchers");
  must(
    await db()
      .from("game")
      .update({
        lock_passed: false,
        lock_fails: 0,
        phase0_solved: [],
        phase0_fails: {},
        anagram_solved: false,
        destination_guessed: false,
        destination_fails: 0,
        revealed_at: null,
        suitcase_checked: [],
        suitcase_done_at: null,
        last_visit_at: null,
        updated_at: nowIso(),
      })
      .eq("id", true),
    "reset game",
  );
  must(
    await db()
      .from("stop_state")
      .update({
        ...freshProgress,
        status: "locked",
        activation_text: null,
        hidden_at: null,
        activated_at: null,
        updated_at: nowIso(),
      })
      .neq("stop_id", ""),
    "reset stops",
  );
  await notifyPlayer();
}
