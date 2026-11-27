"use client";

import type { PlayAction } from "@/app/api/play/route";
import type { PlayerState } from "@/lib/game/player-state";

export type { PlayAction, PlayerState };

// El token viaja en el fragmento (#…): nunca llega al servidor ni a los logs.
// Se guarda en localStorage por si un día abre la web sin el #.
const KEY = "tomatitos:t";

export function readToken(): string | null {
  const fromHash = decodeURIComponent(window.location.hash.replace(/^#/, "")).trim();
  try {
    if (fromHash) {
      localStorage.setItem(KEY, fromHash);
      return fromHash;
    }
    return localStorage.getItem(KEY);
  } catch {
    return fromHash || null;
  }
}

export class NoAccessError extends Error {}

export async function fetchState(token: string): Promise<PlayerState> {
  const res = await fetch("/api/state", { headers: { "x-player-token": token }, cache: "no-store" });
  if (res.status === 404) throw new NoAccessError();
  if (!res.ok) throw new Error(`state ${res.status}`);
  return res.json();
}

export type ActionResponse<R = Record<string, unknown>> = { result: R; state: PlayerState };

export async function postAction<R = Record<string, unknown>>(
  token: string,
  action: PlayAction,
): Promise<ActionResponse<R>> {
  const res = await fetch("/api/play", {
    method: "POST",
    headers: { "x-player-token": token, "content-type": "application/json" },
    body: JSON.stringify(action),
  });
  if (res.status === 404) throw new NoAccessError();
  if (!res.ok) throw new Error(`play ${res.status}`);
  return res.json();
}
