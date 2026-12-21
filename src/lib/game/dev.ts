import "server-only";
import { GameError } from "./errors";
import { db, getStops, getStopStates, must } from "./repo";

// SOLO EN DESARROLLO y solo hasta el paso 6 (subida real de fotos):
// marca un reto 📷 como hecho con una foto falsa, para poder probar la plantilla de parada.
export async function devFakePhoto(n: number, challengeId: string) {
  if (process.env.NODE_ENV === "production") throw new GameError("not_found", "No disponible");
  const [stops, states] = await Promise.all([getStops(), getStopStates()]);
  const stop = stops.find((s) => s.ord === n);
  if (!stop || states.get(stop.id)?.status !== "unlocked") throw new GameError("not_allowed", "Parada no abierta");
  const c = stop.challenges.find((x) => x.id === challengeId && x.type === "photo");
  if (!c) throw new GameError("bad_request", "No es un reto de foto");
  must(
    await db().from("photos").insert({
      kind: "challenge",
      stop_id: stop.id,
      challenge_id: c.id,
      original_path: `dev/${stop.id}-${c.id}-${Date.now()}.jpg`,
    }),
    "dev photo",
  );
  return { ok: true as const };
}
