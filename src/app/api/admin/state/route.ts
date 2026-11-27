import type { NextRequest } from "next/server";
import { handleError, json } from "@/lib/api";
import { isAdminRequest } from "@/lib/auth/admin";
import { buildAdminState } from "@/lib/game/admin-state";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) return json({ error: "unauthorized" }, 401);
  try {
    return json(await buildAdminState());
  } catch (err) {
    return handleError(err);
  }
}
