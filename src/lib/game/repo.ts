import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type {
  AnswerRow,
  Content,
  GameRow,
  Phase0Row,
  PhotoRow,
  StopRow,
  StopStateRow,
  VoucherRow,
} from "./types";

type Res<T> = { data: T | null; error: { message: string } | null };

export function must<T>(res: Res<T>, what: string): T {
  if (res.error) throw new Error(`DB (${what}): ${res.error.message}`);
  return res.data as T;
}

export const db = () => supabaseAdmin();
export const nowIso = () => new Date().toISOString();

// ───────── Contenido (estático; caché corta en memoria) ─────────

const TTL_MS = 30_000;
let contentCache: { at: number; content: Content; stops: StopRow[]; phase0: Phase0Row[] } | null =
  null;

async function loadStatic() {
  if (contentCache && Date.now() - contentCache.at < TTL_MS) return contentCache;
  const [c, s, p] = await Promise.all([
    db().from("content").select("key, value"),
    db().from("stops").select("*").order("ord"),
    db().from("phase0_challenges").select("*").order("id"),
  ]);
  const rows = must(c, "content") as { key: string; value: unknown }[];
  const content = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Content;
  contentCache = {
    at: Date.now(),
    content,
    stops: must(s, "stops") as StopRow[],
    phase0: must(p, "phase0") as Phase0Row[],
  };
  return contentCache;
}

export const getContent = async () => (await loadStatic()).content;
export const getStops = async () => (await loadStatic()).stops;
export const getPhase0 = async () => (await loadStatic()).phase0;

export async function getStop(id: string): Promise<StopRow> {
  const stop = (await getStops()).find((s) => s.id === id);
  if (!stop) throw new Error(`Parada desconocida: ${id}`);
  return stop;
}

// ───────── Estado ─────────

export async function getGame(): Promise<GameRow> {
  return must(await db().from("game").select("*").single(), "game") as GameRow;
}

export async function updateGame(patch: Partial<GameRow>): Promise<void> {
  must(
    await db().from("game").update({ ...patch, updated_at: nowIso() }).eq("id", true),
    "game update",
  );
}

export async function getStopStates(): Promise<Map<string, StopStateRow>> {
  const rows = must(await db().from("stop_state").select("*"), "stop_state") as StopStateRow[];
  return new Map(rows.map((r) => [r.stop_id, r]));
}

/**
 * Actualiza el estado de una parada solo si está en alguno de los estados esperados.
 * Devuelve false si no se tocó nada (doble toque, carrera…).
 */
export async function transitionStop(
  stopId: string,
  from: StopStateRow["status"][],
  patch: Partial<StopStateRow>,
): Promise<boolean> {
  const res = await db()
    .from("stop_state")
    .update({ ...patch, updated_at: nowIso() })
    .eq("stop_id", stopId)
    .in("status", from)
    .select("stop_id");
  if (res.error?.code === "23505") return false; // índice «una en curso»
  return (must(res, "stop_state transition") as unknown[]).length > 0;
}

export async function getAnswers(scope?: string): Promise<AnswerRow[]> {
  let q = db().from("answers").select("*").order("created_at");
  if (scope) q = q.eq("scope", scope);
  return must(await q, "answers") as AnswerRow[];
}

export async function saveAnswer(scope: string, challengeId: string, value: string) {
  must(
    await db()
      .from("answers")
      .upsert(
        { scope, challenge_id: challengeId, value, created_at: nowIso() },
        { onConflict: "scope,challenge_id" },
      ),
    "answers upsert",
  );
}

export async function getPhotos(): Promise<PhotoRow[]> {
  return must(
    await db().from("photos").select("*").order("created_at"),
    "photos",
  ) as PhotoRow[];
}

export async function getVouchers(): Promise<VoucherRow[]> {
  return must(await db().from("vouchers").select("*").order("id"), "vouchers") as VoucherRow[];
}

/** Borra fotos (filas y archivos en Storage). */
export async function deletePhotos(photos: PhotoRow[]) {
  if (!photos.length) return;
  const paths = photos.flatMap((p) =>
    [p.original_path, p.medium_path, p.thumb_path].filter((x): x is string => !!x),
  );
  for (let i = 0; i < paths.length; i += 100) {
    const { error } = await db().storage.from("photos").remove(paths.slice(i, i + 100));
    if (error) throw new Error(`Storage remove: ${error.message}`);
  }
  must(
    await db()
      .from("photos")
      .delete()
      .in(
        "id",
        photos.map((p) => p.id),
      ),
    "photos delete",
  );
}
