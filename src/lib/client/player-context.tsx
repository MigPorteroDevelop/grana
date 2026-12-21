"use client";

import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { fetchState, NoAccessError, postAction, readToken, type PlayAction, type PlayerState } from "./api";

type Status = "loading" | "no-access" | "ready";

type Act = <R = Record<string, unknown>>(
  action: PlayAction,
  opts?: { defer?: boolean },
) => Promise<{ result: R; apply: () => void }>;

type Ctx = { state: PlayerState; act: Act; refresh: () => void };

const PlayerCtx = createContext<Ctx | null>(null);

export function usePlayer(): Ctx {
  const ctx = useContext(PlayerCtx);
  if (!ctx) throw new Error("usePlayer fuera de PlayerProvider");
  return ctx;
}

const POLL_MS = 10_000;

let realtime: SupabaseClient | null = null;
function realtimeClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  realtime ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return realtime;
}

/**
 * Estado de ella + acciones. Mientras una animación de transición está en marcha
 * (acción con `defer`), los refrescos de fondo no pisan la pantalla.
 */
export function PlayerProvider({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback: (status: Exclude<Status, "ready">) => React.ReactNode;
}) {
  const [status, setStatus] = useState<Status>("loading");
  const [state, setState] = useState<PlayerState | null>(null);
  const tokenRef = useRef<string | null>(null);
  const holdRef = useRef(0);

  const refresh = useCallback(async () => {
    const token = tokenRef.current;
    if (!token || holdRef.current > 0) return;
    try {
      const s = await fetchState(token);
      if (holdRef.current === 0) {
        setState(s);
        setStatus("ready");
      }
    } catch (e) {
      if (e instanceof NoAccessError) setStatus("no-access");
      // otros errores (sin red): se reintenta en el siguiente ciclo
    }
  }, []);

  // Arranque + respaldo cada 10 s y al volver a la pestaña.
  useEffect(() => {
    tokenRef.current = readToken();
    const first = setTimeout(() => {
      if (!tokenRef.current) setStatus("no-access");
      else refresh();
    }, 0);
    const id = setInterval(() => document.visibilityState === "visible" && refresh(), POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    // Pegar el enlace (#token) en una pestaña ya abierta no recarga la página: se lee aquí.
    const onHash = () => {
      tokenRef.current = readToken();
      refresh();
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("hashchange", onHash);
    };
  }, [refresh]);

  // Tiempo real: solo un aviso «changed»; el estado se vuelve a pedir a la API.
  const channelName = state?.channel;
  useEffect(() => {
    const client = channelName ? realtimeClient() : null;
    if (!client || !channelName) return;
    const channel: RealtimeChannel = client
      .channel(channelName)
      .on("broadcast", { event: "changed" }, () => refresh())
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  }, [channelName, refresh]);

  const act: Act = useCallback(async (action, opts) => {
    const token = tokenRef.current;
    if (!token) throw new NoAccessError();
    if (opts?.defer) holdRef.current++;
    try {
      const res = await postAction(token, action);
      let applied = false;
      const apply = () => {
        if (applied) return;
        applied = true;
        if (opts?.defer) holdRef.current = Math.max(0, holdRef.current - 1);
        setState(res.state);
      };
      if (!opts?.defer) apply();
      return { result: res.result as never, apply };
    } catch (e) {
      if (opts?.defer) holdRef.current = Math.max(0, holdRef.current - 1);
      if (e instanceof NoAccessError) setStatus("no-access");
      throw e;
    }
  }, []);

  if (status !== "ready" || !state) return <>{fallback(status === "ready" ? "loading" : status)}</>;
  return <PlayerCtx.Provider value={{ state, act, refresh }}>{children}</PlayerCtx.Provider>;
}
