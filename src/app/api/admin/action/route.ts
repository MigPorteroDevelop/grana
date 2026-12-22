import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleError, json } from "@/lib/api";
import { isAdminRequest } from "@/lib/auth/admin";
import { deleteFreePhoto } from "@/lib/game/photos";
import {
  activateNext,
  activateStop,
  giftTomatoes,
  phase0Back,
  phase0Pass,
  release,
  resetAll,
  resetStop,
  setHidden,
  unlockNow,
} from "@/lib/game/admin";
import { buildAdminState } from "@/lib/game/admin-state";
import { releaseChest } from "@/lib/game/closing";

const stopId = z.string().max(40);

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("activateNext") }),
  z.object({ action: z.literal("activateStop"), stopId }),
  z.object({ action: z.literal("unlockNow"), stopId }),
  z.object({ action: z.literal("setHidden"), stopId, hidden: z.boolean() }),
  z.object({ action: z.literal("resetStop"), stopId }),
  z.object({ action: z.literal("release"), stopId }),
  z.object({ action: z.literal("releaseChest") }),
  z.object({ action: z.literal("gift") }),
  z.object({ action: z.literal("photoDelete"), id: z.string().uuid() }),
  z.object({ action: z.literal("phase0Pass") }),
  z.object({ action: z.literal("phase0Back") }),
  // Doble confirmación en el panel + palabra de seguridad aquí.
  z.object({ action: z.literal("resetAll"), confirm: z.literal("REINICIAR") }),
]);

export type AdminAction = z.infer<typeof Action>;

async function run(a: AdminAction) {
  switch (a.action) {
    case "activateNext":
      return activateNext();
    case "activateStop":
      return activateStop(a.stopId);
    case "unlockNow":
      return unlockNow(a.stopId);
    case "setHidden":
      return setHidden(a.stopId, a.hidden);
    case "resetStop":
      return resetStop(a.stopId);
    case "release":
      return release(a.stopId);
    case "releaseChest":
      return releaseChest();
    case "gift":
      return giftTomatoes();
    case "photoDelete":
      return deleteFreePhoto(a.id, true);
    case "phase0Pass":
      return phase0Pass();
    case "phase0Back":
      return phase0Back();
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
