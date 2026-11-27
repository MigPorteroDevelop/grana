import "server-only";
import { db, must } from "./repo";

// Libro de puntos: cada fuente suma una sola vez (índice único en points_log.source).
//   phase0:<n>      letra n de la Fase 0
//   stop:<id>       completar parada
//   bonus:<id>      bonus de la parada
//   gift:<uuid>     «Regalar +10 🍅»
//   voucher:<id>    canje de vale (negativo)

export async function award(source: string, amount: number): Promise<void> {
  if (!amount) return;
  must(
    await db()
      .from("points_log")
      .upsert({ source, amount }, { onConflict: "source", ignoreDuplicates: true }),
    "points award",
  );
}

export async function revoke(sources: string[]): Promise<void> {
  if (!sources.length) return;
  must(await db().from("points_log").delete().in("source", sources), "points revoke");
}

export async function totalTomatoes(): Promise<number> {
  const rows = must(await db().from("points_log").select("amount"), "points total") as {
    amount: number;
  }[];
  return rows.reduce((sum, r) => sum + r.amount, 0);
}
