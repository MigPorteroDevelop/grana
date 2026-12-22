"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { bigCelebration, popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { useFitScreen } from "@/lib/client/use-fit-screen";
import type { StopView, TripState } from "../types";
import { ActiveStage } from "./ActiveStage";
import { RewardStage } from "./RewardStage";
import { UnlockedStage } from "./UnlockedStage";

// Pantalla 5 · Parada tipo (sección 8.4): pista → palabra clave → retos → premio,
// todo en la misma pantalla.

export function StopScreen({ state, n, onBack }: { state: TripState; n: number; onBack: () => void }) {
  const { act } = usePlayer();
  const [claiming, setClaiming] = useState(false);
  const stop = state.stops.find((s) => s.n === n);
  // Todo se ajusta si cabe encogido; si no (varios retos), se desliza. La carta de la cena, siempre larga.
  const short = !!stop && !(stop.variant === "dinner" && stop.status === "completed");
  useFitScreen(short, `${n}:${stop?.status}`);

  if (!stop || stop.status === "locked") {
    // Miguel la ha ocultado o reiniciado mientras la miraba.
    return null;
  }

  const sameDay = state.stops.filter((s) => s.dayLabel === stop.dayLabel);
  const number = sameDay.indexOf(stop) + 1;

  async function claim() {
    if (!stop || claiming) return;
    setClaiming(true);
    try {
      const { apply } = await act({ action: "claim", n: stop.n }, { defer: true });
      apply();
      setTimeout(() => (stop.variant === "dinner" ? bigCelebration() : popSmall({ x: 0.5, y: 0.35 })), 900);
    } catch {
    } finally {
      setClaiming(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col gap-[clamp(0.6rem,2.4svh,1.5rem)] px-4 pt-[clamp(1rem,6svh,4rem)] pb-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Volver al mapa"
        className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-30 flex min-h-11 items-center gap-1 rounded-full border-2 border-white bg-paper px-3 text-sm font-bold text-ink/70 shadow-md active:scale-95"
      >
        ← 🗺️
      </button>

      <StopHeader stop={stop} label={`Parada ${number} · ${stop.dayLabel}`} />

      <AnimatePresence mode="wait">
        <motion.div
          key={stop.status}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
        >
          {stop.status === "active" && <ActiveStage stop={stop} guess={state.guess} />}
          {stop.status === "unlocked" && <UnlockedStage stop={stop} onClaim={claim} claiming={claiming} />}
          {stop.status === "completed" && <RewardStage stop={stop} onBack={onBack} />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

/** Cabecera con la ilustración de la parada y su número. */
function StopHeader({ stop, label }: { stop: StopView; label: string }) {
  return (
    <header className="flex flex-col items-center gap-2">
      <motion.div
        initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 13 }}
        className="relative grid size-[clamp(4rem,13svh,8rem)] place-items-center rounded-full border-4 border-white bg-paper shadow-[0_8px_24px_-10px_rgba(59,42,32,0.45)]"
      >
        <span aria-hidden className="absolute inset-2 rounded-full border-2 border-dashed border-tomato/35" />
        <span className="text-[clamp(2.1rem,6.4svh,3.75rem)] leading-none drop-shadow">{stop.icon ?? "❓"}</span>
        <span aria-hidden data-decor className="absolute top-0 -right-9 rotate-12 text-xl">✨</span>
        <span aria-hidden data-decor className="absolute bottom-0 -left-9 -rotate-12 text-lg">❤️</span>
      </motion.div>
      <span className="-rotate-2 rounded-lg bg-tomato px-3 py-0.5 font-hand text-2xl font-bold text-white shadow">{label}</span>
    </header>
  );
}
