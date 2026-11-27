"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminState } from "@/lib/game/admin-state";
import type { AdminAction } from "@/app/api/admin/action/route";
import { Panel } from "./Panel";

type View = { kind: "loading" } | { kind: "login" } | { kind: "panel"; state: AdminState };

const POLL_MS = 10_000;

export function AdminApp() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/state", { cache: "no-store" }).catch(() => null);
    if (!res) return; // sin red: se reintenta en el siguiente ciclo
    if (res.status === 401) return setView({ kind: "login" });
    if (res.ok) setView({ kind: "panel", state: await res.json() });
  }, []);

  useEffect(() => {
    // Primera carga + refresco cada 10 s (para ver sus respuestas y su última visita) y al volver.
    const first = setTimeout(load, 0);
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && !busyRef.current) load();
    }, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const act = useCallback(async (action: AdminAction) => {
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(action),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) return setView({ kind: "login" });
      if (!res.ok) return setError(body.message ?? "Algo ha fallado. Prueba otra vez.");
      setView({ kind: "panel", state: body.state });
    } catch {
      setError("Sin conexión. Prueba otra vez.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  if (view.kind === "loading") {
    return <p className="p-6 text-center text-ink/60">Cargando…</p>;
  }
  if (view.kind === "login") return <PinForm onOk={load} />;
  return <Panel state={view.state} act={act} busy={busy} error={error} onDismissError={() => setError(null)} />;
}

function PinForm({ onOk }: { onOk: () => void }) {
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{4,8}$/.test(pin)) return setMsg("Mete tu PIN.");
    setSending(true);
    setMsg(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pin }),
    }).catch(() => null);
    setSending(false);
    if (res?.ok) return onOk();
    const body = await res?.json().catch(() => ({}));
    setPin("");
    if (body?.lockedUntil) {
      const t = new Date(body.lockedUntil).toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Madrid",
      });
      setMsg(`Demasiados intentos. Bloqueado hasta las ${t}.`);
    } else {
      setMsg(res ? "PIN incorrecto." : "Sin conexión.");
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <h1 className="font-hand text-4xl text-tomato">Panel 🍅</h1>
      <form onSubmit={submit} action="/admin" method="post" className="flex w-full max-w-xs flex-col gap-3">
        {/* Usuario oculto: así el gestor de contraseñas del móvil ofrece guardar y autorrellenar el PIN. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          value="tomatito-panel"
          readOnly
          hidden
        />
        <input
          type="password"
          name="password"
          inputMode="numeric"
          autoComplete="current-password"
          maxLength={8}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className="h-14 rounded-2xl border-2 border-ink/15 bg-paper text-center text-3xl tracking-[0.5em] outline-none focus:border-tomato"
          aria-label="PIN"
          autoFocus
        />
        <button
          disabled={sending}
          className="h-12 rounded-2xl bg-tomato font-bold text-white active:scale-[0.98] disabled:opacity-50"
        >
          Entrar
        </button>
        {msg && <p className="text-center text-sm text-tomato-dark">{msg}</p>}
      </form>
    </main>
  );
}
