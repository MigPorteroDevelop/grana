import { handleError, json, notFound } from "@/lib/api";
import { isPlayerRequest } from "@/lib/auth/player";
import { buildPlayerState } from "@/lib/game/player-state";
import { touchVisit } from "@/lib/game/stops";

// Estado de ella. Se pide al abrir, tras cada aviso de Realtime y cada 10 s de respaldo.
export async function GET(req: Request) {
  if (!isPlayerRequest(req)) return notFound();
  try {
    await touchVisit();
    return json(await buildPlayerState());
  } catch (err) {
    return handleError(err);
  }
}
