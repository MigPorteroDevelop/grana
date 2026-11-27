import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleError, json } from "@/lib/api";
import { isAdminRequest } from "@/lib/auth/admin";
import {
  activateNext,
  giftTomatoes,
  releaseLetter,
  resetAll,
  resetStop,
  setHidden,
  unlockNow,
} from "@/lib/game/admin";
import { buildAdminState } from "@/lib/game/admin-state";

const stopId = z.string().max(40);

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("activateNext") }),
  z.object({ action: z.literal("unlockNow"), stopId }),
  z.object({ action: z.literal("setHidden"), stopId, hidden: z.boolean() }),
  z.object({ action: z.literal("resetStop"), stopId }),
  z.object({ action: z.literal("releaseLetter") }),
  z.object({ action: z.literal("gift") }),
  // Doble confirmación en el panel + palabra de seguridad aquí.
  z.object({ action: z.literal("resetAll"), confirm: z.literal("REINICIAR") }),
]);

export type AdminAction = z.infer<typeof Action>;

async function run(a: AdminAction) {
  switch (a.action) {
    case "activateNext":
      return activateNext();
    case "unlockNow":
      return unlockNow(a.stopId);
    case "setHidden":
      return setHidden(a.stopId, a.hidden);
    case "resetStop":
      return resetStop(a.stopId);
    case "releaseLetter":
      return releaseLetter();
    case "gift":
      return giftTomatoes();
    case "resetAll":
      return resetAll();
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return json({ error: "unauthorized" }, 401);
  const parsed = Action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "bad_request" }, 400);
  try {
    await run(parsed.data);
    return json({ ok: true, state: await buildAdminState() });
  } catch (err) {
    return handleError(err);
  }
}
