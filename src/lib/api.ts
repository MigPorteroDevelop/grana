import "server-only";
import { GameError } from "@/lib/game/errors";

const NO_STORE = { "Cache-Control": "no-store" };

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: NO_STORE });
}

/** Sin token válido no se enseña nada: 404 genérico, sin pistas. */
export const notFound = () => json({ error: "not_found" }, 404);

export function handleError(err: unknown) {
  if (err instanceof GameError) return json({ error: err.code, message: err.message }, err.status);
  console.error(err);
  return json({ error: "server_error" }, 500);
}
