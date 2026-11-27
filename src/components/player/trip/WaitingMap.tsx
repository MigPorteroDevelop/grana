"use client";

import { motion } from "framer-motion";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Countdown } from "@/components/ui/Countdown";
import { HandTitle, Paper, Sticker } from "@/components/ui/primitives";
import type { StopView, TripState } from "./types";

// Mapa de progreso, versión «espera hasta el viernes» (sección 3.7).
// El mapa ilustrado completo y las paradas abiertas llegan en el paso 5.
export function WaitingMap({
  state,
  onTicket,
  onSuitcase,
}: {
  state: TripState;
  onTicket: () => void;
  onSuitcase: () => void;
}) {
  const days = groupByDay(state.stops);
  const waiting = state.stops.every((s) => s.status === "locked");

  return (
    <main className="relative flex min-h-dvh flex-col gap-5 px-4 pt-16 pb-10">
      <HandTitle className="self-start">Nuestra ruta</HandTitle>

      {waiting && (
        <Paper tape={2} tilt={-1} className="flex flex-col gap-3">
          <p className="text-center font-hand text-2xl font-bold">{state.waitingText}</p>
          <Countdown target={state.revelation.countdown.target} doneText={state.revelation.countdown.done} size="small" />
          <div className="mt-1 flex justify-center gap-4">
            <IconButton icon="🎫" label="Billete" onClick={onTicket} />
            <IconButton icon="🧳" label="Maleta" onClick={onSuitcase} />
          </div>
        </Paper>
      )}

      <div className="relative flex flex-col gap-6 pl-2">
        {/* Camino a rotulador */}
        <svg aria-hidden className="absolute top-4 bottom-4 left-[2.15rem] w-3" preserveAspectRatio="none" viewBox="0 0 10 100">
          <path d="M5 0 C 9 15, 1 30, 5 45 S 9 75, 5 100" fill="none" stroke="#e5432f" strokeWidth="2" strokeDasharray="4 5" opacity="0.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {days.map(([label, stops]) => (
          <section key={label} className="flex flex-col gap-3">
            <span className="relative z-10 ml-10 w-fit -rotate-2 rounded-lg bg-paper px-3 py-1 font-hand text-xl font-bold text-tomato shadow">
              {label}
            </span>
            {stops.map((s, i) => (
              <StopNode key={s.n} stop={s} isLast={s === state.stops[state.stops.length - 1]} tilt={i % 2 ? 2 : -2} />
            ))}
          </section>
        ))}
      </div>

      <Sticker className="top-14 right-4 text-2xl" tilt={10}>
        🏍️
      </Sticker>
      <div className="pointer-events-none mx-auto w-32">
        <Tomatitos anim="idle" extra="suitcase" className="w-full" />
      </div>
    </main>
  );
}

function groupByDay(stops: StopView[]): [string, StopView[]][] {
  const out: [string, StopView[]][] = [];
  for (const s of stops) {
    const last = out[out.length - 1];
    if (last && last[0] === s.dayLabel) last[1].push(s);
    else out.push([s.dayLabel, [s]]);
  }
  return out;
}

function StopNode({ stop, isLast, tilt }: { stop: StopView; isLast: boolean; tilt: number }) {
  const active = stop.status === "active" || stop.status === "unlocked";
  const done = stop.status === "completed";
  return (
    <div className="relative z-10 flex items-center gap-3" style={{ rotate: `${tilt * 0.3}deg` }}>
      <motion.span
        animate={active ? { scale: [1, 1.12, 1] } : undefined}
        transition={active ? { duration: 1.4, repeat: Infinity } : undefined}
        className={`grid size-14 shrink-0 place-items-center rounded-full border-[3px] text-2xl shadow ${
          done ? "border-leaf bg-white" : active ? "border-white bg-tomato" : "border-white bg-ink/15"
        }`}
      >
        {isLast && !active && !done ? "🧰" : done ? stop.icon : active ? stop.icon : "🔒"}
      </motion.span>
      <span className="font-hand text-2xl font-bold text-ink/70">
        {done ? `✓ ${stop.name}` : active ? "¡Aquí!" : isLast ? "Epílogo" : "???"}
      </span>
    </div>
  );
}

function IconButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-14 flex-col items-center rounded-2xl px-4 py-1 active:scale-95">
      <span className="text-3xl">{icon}</span>
      <span className="text-xs font-bold text-ink/60">{label}</span>
    </button>
  );
}
