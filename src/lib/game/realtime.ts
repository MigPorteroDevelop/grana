import "server-only";
import { createHash } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Canal broadcast identificado por el token (hasheado, para no pasear el token).
// Solo lleva un aviso «changed»: ella vuelve a pedir su estado a la API (sección 11.4).

export function playerChannel(): string {
  const hash = createHash("sha256").update(serverEnv().PLAYER_TOKEN).digest("hex");
  return `ruta-${hash.slice(0, 32)}`;
}

export async function notifyPlayer(): Promise<void> {
  const client = supabaseAdmin();
  const channel = client.channel(playerChannel());
  try {
    await channel.httpSend("changed", { at: Date.now() });
  } catch (err) {
    // No es grave: ella tiene el refresco cada 10 s y al volver a la pestaña.
    console.error("notifyPlayer", err);
  } finally {
    await client.removeChannel(channel);
  }
}
