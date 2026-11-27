import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { serverEnv } from "@/lib/env";
import { db, must } from "@/lib/game/repo";

// Panel de Miguel: PIN validado en el servidor + cookie httpOnly de larga duración.
// La cookie depende del PIN: si cambias ADMIN_PIN o ADMIN_SESSION_SECRET, se cierran las sesiones.

export const ADMIN_COOKIE = "tomatitos_admin";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

function sessionValue(): string {
  const env = serverEnv();
  return createHmac("sha256", env.ADMIN_SESSION_SECRET).update(`admin:v1:${env.ADMIN_PIN}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function isAdminRequest(req: NextRequest): boolean {
  const c = req.cookies.get(ADMIN_COOKIE)?.value;
  return !!c && safeEqual(c, sessionValue());
}

export function newSessionCookie() {
  return {
    name: ADMIN_COOKIE,
    value: sessionValue(),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  };
}

type AuthRow = { fails: number; locked_until: string | null };

export async function checkPin(
  pin: string,
): Promise<{ ok: true } | { ok: false; lockedUntil: string | null }> {
  const row = must(await db().from("admin_auth").select("fails, locked_until").single(), "admin_auth") as AuthRow;
  if (row.locked_until && new Date(row.locked_until) > new Date()) {
    return { ok: false, lockedUntil: row.locked_until };
  }

  if (safeEqual(pin, serverEnv().ADMIN_PIN)) {
    must(await db().from("admin_auth").update({ fails: 0, locked_until: null }).eq("id", true), "admin_auth ok");
    return { ok: true };
  }

  const fails = row.fails + 1;
  const lockedUntil =
    fails >= MAX_FAILS ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null;
  must(
    await db()
      .from("admin_auth")
      .update({ fails: lockedUntil ? 0 : fails, locked_until: lockedUntil })
      .eq("id", true),
    "admin_auth fail",
  );
  return { ok: false, lockedUntil };
}
