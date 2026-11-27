import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";

// Acceso de ella: el token largo del QR viaja en la cabecera x-player-token.

export const PLAYER_TOKEN_HEADER = "x-player-token";

const digest = (s: string) => createHash("sha256").update(s).digest();

export function isValidPlayerToken(token: string | null | undefined): boolean {
  if (!token) return false;
  return timingSafeEqual(digest(token), digest(serverEnv().PLAYER_TOKEN));
}

export function isPlayerRequest(req: Request): boolean {
  return isValidPlayerToken(req.headers.get(PLAYER_TOKEN_HEADER));
}
