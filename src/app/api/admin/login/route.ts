import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE, checkPin, newSessionCookie } from "@/lib/auth/admin";
import { handleError, json } from "@/lib/api";

const Body = z.object({ pin: z.string().regex(/^\d{4,8}$/) });

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "bad_request" }, 400);
  try {
    const res = await checkPin(parsed.data.pin);
    if (!res.ok) return json({ error: "wrong_pin", lockedUntil: res.lockedUntil }, 401);
    const out = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    out.cookies.set(newSessionCookie());
    return out;
  } catch (err) {
    return handleError(err);
  }
}

/** Cerrar sesión. */
export async function DELETE() {
  const out = NextResponse.json({ ok: true });
  out.cookies.delete(ADMIN_COOKIE);
  return out;
}
