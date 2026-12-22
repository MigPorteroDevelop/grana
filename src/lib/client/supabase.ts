"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente público: solo para el aviso de Realtime y las subidas con URL firmada.
// No tiene acceso a ninguna tabla.
let client: SupabaseClient | null = null;

export function supabasePublic(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
