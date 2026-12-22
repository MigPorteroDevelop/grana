import { createHash, timingSafeEqual } from "node:crypto";
import { handleError, json, notFound } from "@/lib/api";
import { db, must } from "@/lib/game/repo";

// Cron diario de Vercel (vercel.json): una consulta mínima para que Supabase (plan gratuito)
// no pause el proyecto tras una semana sin actividad. Vercel manda «Authorization: Bearer CRON_SECRET».
const hash = (s: string) => createHash("sha256").update(s).digest();

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(hash(got), hash(`Bearer ${secret}`))) return notFound();
  try {
    must(await db().from("game").select("id").limit(1), "keepalive");
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
