"use client";

import { useEffect, useRef, useState } from "react";
import { saveAllPhotos } from "@/lib/client/share";
import type { AdminState, AdminStop } from "@/lib/game/admin-state";
import type { AdminAction } from "@/app/api/admin/action/route";

type Act = (a: AdminAction) => Promise<void>;

const STATUS_LABEL: Record<AdminStop["status"], string> = {
  hidden: "Oculta",
  locked: "Pendiente",
  active: "En curso · esperando palabra clave",
  unlocked: "En curso · haciendo retos",
  completed: "Superada ✅",
};

const PHASES = [
  { phase: 1, title: "Fase 1 · Viernes" },
  { phase: 2, title: "Fase 2 · Sábado" },
  { phase: 3, title: "Fase 3 · Domingo" },
];

// ───────── Utilidades ─────────

function ago(iso: string | null): string {
  if (!iso) return "nunca";
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
  const abs = Math.abs(diff);
  if (abs < 60) return "ahora mismo";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

function clock(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  });
}

function Btn({
  children,
  onClick,
  disabled,
  tone = "primary",
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: "primary" | "light" | "ghost" | "danger";
  className?: string;
}) {
  const tones = {
    primary: "bg-tomato text-white",
    light: "bg-white text-tomato-dark",
    ghost: "border-2 border-ink/15 bg-paper text-ink",
    danger: "bg-ink/80 text-white",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 rounded-xl px-4 py-2 text-sm font-bold transition active:scale-[0.97] disabled:opacity-40 ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  );
}

function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-ink/10 bg-paper p-4 shadow-sm ${className}`}>
      {title && <h2 className="mb-3 font-hand text-2xl text-tomato">{title}</h2>}
      {children}
    </section>
  );
}

function Answers({ label, values }: { label: string; values: string[] }) {
  return (
    <p className="text-sm">
      <span className="text-ink/60">{label}, </span>
      <span className="font-semibold">{values.join(" · ")}</span>
    </p>
  );
}

// ───────── Panel ─────────

export function Panel({
  state,
  act,
  busy,
  error,
  onDismissError,
}: {
  state: AdminState;
  act: Act;
  busy: boolean;
  error: string | null;
  onDismissError: () => void;
}) {
  // Al abrir el panel, baja solo hasta donde va ella: la parada en curso; si no hay, la Fase 0 mientras
  // no la haya terminado, o la siguiente pendiente. Solo la primera vez, para no moverle la pantalla luego.
  const scrolled = useRef(false);
  useEffect(() => {
    if (scrolled.current) return;
    scrolled.current = true;
    const next = state.stops.find((s) => s.status === "locked");
    const target = state.current
      ? `stop-${state.current.id}`
      : !state.phase0.revealedAt
        ? "fase0"
        : next
          ? `stop-${next.id}`
          : null;
    const el = target && document.getElementById(target);
    if (!el) return;
    const sticky = document.getElementById("en-curso")?.offsetHeight ?? 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - sticky - 16 });
  }, [state]);

  return (
    <main className="flex flex-col gap-4 p-3 pb-16">
      <CurrentCard state={state} act={act} busy={busy} />

      {error && (
        <button
          onClick={onDismissError}
          className="rounded-xl bg-tomato-dark/10 p-3 text-left text-sm text-tomato-dark"
        >
          ⚠️ {error} <span className="opacity-60">(tocar para cerrar)</span>
        </button>
      )}

      <Card title="Estado general">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-2xl font-black">{state.tomatoes}</p>
            <p className="text-xs text-ink/60">🍅 tomatitos</p>
          </div>
          <div>
            <p className="text-2xl font-black">{state.photoCount}</p>
            <p className="text-xs text-ink/60">📷 fotos</p>
          </div>
          <div>
            <p className="pt-1 text-sm font-bold">{ago(state.lastVisitAt)}</p>
            <p className="text-xs text-ink/60">👀 última visita</p>
          </div>
        </div>
        <Btn onClick={() => act({ action: "gift" })} disabled={busy} className="mt-3 w-full">
          Regalar +10 🍅
        </Btn>
      </Card>

      <div id="fase0">
        <Phase0Card p={state.phase0} act={act} busy={busy} />
      </div>

      {PHASES.map(({ phase, title }) => (
        <div key={phase} className="flex flex-col gap-3">
          <h2 className="px-1 pt-2 font-hand text-3xl text-tomato">{title}</h2>
          {state.stops
            .filter((s) => s.phase === phase)
            .map((s) => (
              <div key={s.id} id={`stop-${s.id}`}>
                <StopCard stop={s} state={state} act={act} busy={busy} />
              </div>
            ))}
        </div>
      ))}

      <Card title="Sus respuestas">
        {state.answers.length === 0 ? (
          <p className="text-sm text-ink/60">Todavía nada.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {state.answers.map((a, i) => (
              <li key={i} className="border-l-4 border-leaf/60 pl-3">
                <p className="text-xs text-ink/60">
                  {a.where} · {clock(a.at)}
                </p>
                <p className="text-xs text-ink/70">{a.label}</p>
                <p className="font-hand text-xl leading-tight">{a.value}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Vales canjeados">
        {state.vouchers.length === 0 ? (
          <p className="text-sm text-ink/60">Ninguno todavía.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {state.vouchers.map((v) => (
              <li key={v.id} className="text-sm">
                🎟️ <b>{v.text}</b> <span className="text-ink/60">({v.cost} 🍅 · {clock(v.redeemed_at!)})</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Fotos">
        <PhotosBtn photos={state.photos} />
        <FreePhotos photos={state.freePhotos} act={act} busy={busy} />
      </Card>

      <DangerZone act={act} busy={busy} />

      <button
        className="mx-auto text-xs text-ink/40 underline"
        onClick={async () => {
          await fetch("/api/admin/login", { method: "DELETE" });
          location.reload();
        }}
      >
        Cerrar sesión
      </button>
    </main>
  );
}

// ───────── 1. Parada en curso ─────────

function CurrentCard({ state, act, busy }: { state: AdminState; act: Act; busy: boolean }) {
  const { current, next } = state;
  const target = current ?? next;

  return (
    <section id="en-curso" className="sticky top-2 z-10 rounded-2xl bg-tomato px-3 py-2.5 text-white shadow-lg">
      {!target ? (
        <>
          <p className="py-4 text-center font-hand text-3xl">Ruta terminada 🏆</p>
          <ChestBtn state={state} act={act} busy={busy} tone="light" />
        </>
      ) : (
        <>
          <p className="truncate text-sm font-bold">
            <span className="text-[0.65rem] tracking-wide uppercase opacity-80">
              {current ? STATUS_LABEL[current.status] : "Siguiente (sin activar)"} ·{" "}
            </span>
            {target.icon} {target.name}
          </p>
          <p className="mt-0.5 text-2xl leading-tight font-black tracking-wide break-words uppercase">
            🔑 {target.keywords[0]}
          </p>
          {target.keywords.length > 1 && (
            <p className="text-xs opacity-90">también, {target.keywords.slice(1).join(" · ")}</p>
          )}
          {target.pre && (
            <p className="mt-1 text-xs">
              <span className="opacity-80">{target.pre.type === "guess" ? "Adivina el sitio" : "Pregunta previa"}, </span>
              <b>{target.pre.answers.join(" · ")}</b>
              {current && <span className="opacity-80">{target.pre.solved ? " ✅ acertada" : ` (${target.pre.fails} fallos)`}</span>}
            </p>
          )}
          {current && current.keywordFails > 0 && current.status === "active" && (
            <p className="text-xs opacity-80">Fallos con la palabra clave, {current.keywordFails}</p>
          )}

          <div className="mt-2 grid grid-cols-2 gap-2">
            <Btn tone="light" onClick={() => act({ action: "activateNext" })} disabled={busy || !!current || !next}>
              Activar siguiente
            </Btn>
            <Btn
              tone="light"
              onClick={() => act({ action: "unlockNow", stopId: target.id })}
              disabled={busy || target.status === "unlocked"}
            >
              Desbloquear ahora
            </Btn>
          </div>
          {current?.releaseLabel && current.status === "unlocked" && (
            <Btn
              tone="light"
              onClick={() => act({ action: "release", stopId: current.id })}
              disabled={busy || current.letterReleased}
              className="mt-2 w-full"
            >
              {current.letterReleased ? "Abierto ✅" : current.releaseLabel}
            </Btn>
          )}
          <p className="mt-1.5 text-[0.7rem] leading-snug opacity-80">{state.reminder}</p>
        </>
      )}
    </section>
  );
}

/** «Abrir el cofre 🎁»: solo con la Alhambra superada. */
function ChestBtn({ state, act, busy, tone }: { state: AdminState; act: Act; busy: boolean; tone?: "light" }) {
  if (!state.chest.available) return null;
  return (
    <Btn
      tone={tone}
      onClick={() => act({ action: "releaseChest" })}
      disabled={busy || state.chest.state !== "locked"}
      className="mt-2 w-full"
    >
      {state.chest.state === "locked"
        ? "Abrir el cofre 🎁"
        : state.chest.state === "ready"
          ? "Cofre listo · falta que lo abra ella"
          : "Cofre abierto ✅"}
    </Btn>
  );
}

// ───────── 3. Fase 0 ─────────

function Phase0Card({ p, act, busy }: { p: AdminState["phase0"]; act: Act; busy: boolean }) {
  const solved = p.challenges.filter((c) => c.solved).length;
  const where = !p.lockPassed
    ? "En el bloqueo"
    : p.revealedAt
      ? `Revelado por ${p.revealedBy} · ${clock(p.revealedAt)}`
      : `Letras, ${solved}/8`;

  // Plegable: desplegada mientras dura la Fase 0; tras la revelación, plegada (no hay nada que controlar).
  return (
    <details open={!p.revealedAt} className="group rounded-2xl border border-ink/10 bg-paper p-4 shadow-sm">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-hand text-2xl text-tomato">Fase 0 · Reyes</span>
          <span className="text-sm font-bold">{where}</span>
        </span>
        <span className="text-xl text-ink/50 transition group-open:rotate-180">▾</span>
      </summary>
      {/* Por si se atasca: dar por superado lo que toca, o deshacer la última letra. */}
      {!p.revealedAt && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Btn
            disabled={busy}
            onClick={() => confirm(`¿${p.passLabel}?`) && act({ action: "phase0Pass" })}
          >
            ✅ {p.passLabel}
          </Btn>
          <Btn
            tone="ghost"
            disabled={busy || !p.canGoBack}
            onClick={() => confirm("¿Volver atrás? Se quita la última letra y sus 5 🍅.") && act({ action: "phase0Back" })}
          >
            ↩️ Volver atrás
          </Btn>
        </div>
      )}
      <div className="mt-3 flex flex-col gap-1">
        <Answers label={`Bloqueo (${p.lockFails} fallos)`} values={p.lockAnswers} />
        <Answers label={`Adivina el destino (${p.destinationFails} fallos)`} values={p.destinationAnswers} />
        <Answers label="Anagrama" values={[p.anagramWord]} />
        <Answers label="Maleta" values={[`${p.suitcase.checked}/${p.suitcase.total}`]} />
      </div>
      <ol className="mt-3 flex flex-col gap-2">
        {p.challenges.map((c) => (
          <li
            key={c.id}
            className={`rounded-xl border p-2 text-sm ${c.open ? "border-tomato bg-tomato/5" : "border-ink/10"}`}
          >
            <p className="font-bold">
              {c.solved ? "✅" : c.open ? "👉" : "🔒"} {c.id} · {c.letter}
              {c.fails > 0 && <span className="font-normal text-ink/60"> · {c.fails} fallos</span>}
            </p>
            {c.prompt && <p className="text-ink/70">{c.prompt}</p>}
            {c.answers.length > 0 && <Answers label="Vale" values={c.answers} />}
          </li>
        ))}
      </ol>
    </details>
  );
}

// ───────── 3. Cada parada ─────────

function StopCard({ stop, state, act, busy }: { stop: AdminStop; state: AdminState; act: Act; busy: boolean }) {
  const other = state.current && state.current.id !== stop.id;
  const canToggle = stop.kind === "optional" && stop.status !== "completed";
  // Si la que está en curso es opcional, se puede saltar: se oculta sola al activar otra.
  const skippable = !!other && state.current!.kind === "optional";
  const canActivate = stop.status === "locked" && (!state.current || skippable);
  const canUnlock =
    (stop.status === "locked" && (!other || skippable)) || (stop.status === "active" && !other);
  const skipOk = () =>
    !other || stop.status !== "locked" || confirm(`Se ocultará «${state.current!.name}», que está en curso. ¿Seguir?`);
  const canReset = stop.status !== "hidden" && stop.status !== "locked" && !other;
  const isCurrent = state.current?.id === stop.id;

  return (
    <section
      className={`rounded-2xl border p-4 shadow-sm ${
        isCurrent ? "border-tomato ring-2 ring-tomato/30" : "border-ink/10"
      } ${
        // Sin activar (pendiente u oculta): en gris.
        stop.status === "locked" || stop.status === "hidden" ? "bg-[#e9e5df] text-ink/55 grayscale" : "bg-paper"
      } ${stop.status === "hidden" ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold">
            {stop.icon} {stop.name}
          </p>
          <p className="text-xs text-ink/60">
            Parada {stop.dayOrd} · {stop.kind === "fixed" ? "Fija" : "Opcional"} · {STATUS_LABEL[stop.status]}
          </p>
        </div>
        {stop.kind === "optional" && (
          <button
            type="button"
            disabled={busy || !canToggle}
            onClick={() => {
              if (
                stop.status === "unlocked" &&
                !confirm(`¿Ocultar «${stop.name}» a medias? Se borran sus respuestas y puntos; sus fotos pasan a libres.`)
              )
                return;
              act({ action: "setHidden", stopId: stop.id, hidden: stop.status !== "hidden" });
            }}
            className="min-h-11 shrink-0 rounded-full border-2 border-ink/15 px-3 text-sm font-bold disabled:opacity-40"
          >
            {stop.status === "hidden" ? "⚪ Oculta" : "🟢 Activa"}
          </button>
        )}
      </div>

      <div className="mt-2 flex flex-col gap-1">
        <Answers label="🔑 Palabra clave" values={stop.keywords} />
        {stop.pre && (
          <Answers
            label={stop.pre.type === "guess" ? "Adivina el sitio" : "Pregunta previa"}
            values={stop.pre.answers}
          />
        )}
      </div>

      {(stop.secret || stop.note || stop.releaseLabel) && (
        <div className="mt-3 rounded-xl bg-tomato/10 p-3 text-sm">
          {stop.secret && <p className="font-bold">🤫 {stop.secret}</p>}
          {stop.note && <p className={stop.secret ? "mt-1" : "font-bold"}>📝 {stop.note}</p>}
          {stop.releaseLabel && (
            <Btn
              onClick={() => act({ action: "release", stopId: stop.id })}
              disabled={busy || stop.status !== "unlocked" || stop.letterReleased}
              className="mt-2 w-full"
            >
              {stop.letterReleased ? "Abierto ✅" : stop.releaseLabel}
            </Btn>
          )}
          {stop.isLast && (
            <>
              <ChestBtn state={state} act={act} busy={busy} />
              <details className="mt-3">
                <summary className="min-h-8 cursor-pointer font-bold">Mensaje final</summary>
                <p className="mt-1 whitespace-pre-line">{state.finalMessage}</p>
              </details>
            </>
          )}
        </div>
      )}

      {canActivate && (
        <Btn
          onClick={() => skipOk() && act({ action: "activateStop", stopId: stop.id })}
          disabled={busy}
          className="mt-3 w-full"
        >
          Activar esta
        </Btn>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Btn
          tone="ghost"
          onClick={() => skipOk() && act({ action: "unlockNow", stopId: stop.id })}
          disabled={busy || !canUnlock}
        >
          Desbloquear ahora
        </Btn>
        <Btn
          tone="ghost"
          onClick={() => {
            if (confirm(`¿Reiniciar «${stop.name}»? Se borran sus respuestas, sus fotos de reto y sus puntos.`))
              act({ action: "resetStop", stopId: stop.id });
          }}
          disabled={busy || !canReset}
        >
          Reiniciar parada
        </Btn>
      </div>
    </section>
  );
}

// ───────── 6. Fotos ─────────

function PhotosBtn({ photos }: { photos: AdminState["photos"] }) {
  const [busy, setBusy] = useState(false);
  if (!photos.length) return <p className="text-sm text-ink/60">Ninguna todavía.</p>;
  return (
    <Btn
      onClick={async () => {
        setBusy(true);
        try {
          await saveAllPhotos(photos);
        } finally {
          setBusy(false);
        }
      }}
      disabled={busy}
      className="w-full"
    >
      {busy ? "Preparando las fotos…" : `Descargar todas las fotos (${photos.length})`}
    </Btn>
  );
}

// ───────── 7. Zona peligrosa ─────────

/** Sus fotos libres, por si hay que borrar alguna (las de los retos se cambian en su parada). */
function FreePhotos({ photos, act, busy }: { photos: AdminState["freePhotos"]; act: Act; busy: boolean }) {
  if (!photos.length) return null;
  return (
    <div className="mt-4">
      <p className="mb-2 text-sm text-ink/60">Fotos libres, {photos.length}</p>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((p) => (
          <div key={p.id} className="flex flex-col gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- URL firmada de un bucket privado */}
            <img src={p.url} alt="" className="aspect-square w-full rounded-md object-cover" />
            <p className="text-center text-xs text-ink/50">{clock(p.at)}</p>
            <Btn
              tone="danger"
              disabled={busy}
              onClick={() => void (confirm("¿Borrar esta foto?") && act({ action: "photoDelete", id: p.id }))}
            >
              Borrar
            </Btn>
          </div>
        ))}
      </div>
    </div>
  );
}

function DangerZone({ act, busy }: { act: Act; busy: boolean }) {
  const [armed, setArmed] = useState(false);
  return (
    <section className="mt-6 rounded-2xl border border-dashed border-ink/20 p-4 text-ink/60">
      <h2 className="mb-2 text-sm font-bold uppercase">Zona peligrosa</h2>
      {!armed ? (
        <Btn tone="ghost" onClick={() => setArmed(true)} disabled={busy} className="w-full">
          Reiniciar todo
        </Btn>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm">
            Borra <b>todo</b>, progreso, respuestas, fotos, puntos y vales. No se puede deshacer.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Btn tone="ghost" onClick={() => setArmed(false)}>
              Cancelar
            </Btn>
            <Btn
              tone="danger"
              disabled={busy}
              onClick={() => {
                if (confirm("¿Seguro del todo? Se borra la partida entera.")) {
                  setArmed(false);
                  act({ action: "resetAll", confirm: "REINICIAR" });
                }
              }}
            >
              Sí, borrar todo
            </Btn>
          </div>
        </div>
      )}
    </section>
  );
}
