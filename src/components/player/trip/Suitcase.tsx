"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Button, HandTitle } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import type { TripState } from "./types";

// Lo que va cayendo dentro de la maleta, en el orden de la lista.
const ITEM_ICONS = ["👕", "👗", "👟", "🧥", "🔌", "🩲"];

// Pantalla 4 · Maleta (secciones 3.6 y 8.4).
export function Suitcase({ state, onNext }: { state: TripState; onNext: () => void }) {
  const { act } = usePlayer();
  const s = state.suitcase;
  // Optimista: se marca al instante y luego confirma el servidor.
  const [checked, setChecked] = useState<Set<number>>(() => new Set(s.checked));
  const [hearts, setHearts] = useState<{ id: number; i: number }[]>([]);
  const heartId = useRef(0);
  const allDone = checked.size === s.items.length;

  async function toggle(i: number) {
    const on = !checked.has(i);
    const next = new Set(checked);
    if (on) next.add(i);
    else next.delete(i);
    setChecked(next);
    if (on) {
      const id = ++heartId.current;
      setHearts((h) => [...h, { id, i }]);
      setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 900);
      if (next.size === s.items.length) setTimeout(() => popSmall({ x: 0.5, y: 0.3 }), 450);
    }
    try {
      await act({ action: "suitcase", index: i, checked: on });
    } catch {
      setChecked(checked); // vuelve atrás si falla
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col gap-5 px-4 pt-16 pb-10">
      {/* Etiqueta de equipaje (debajo del contador para que no la tape) */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-[7.5rem] right-5 flex items-center gap-2 rounded-lg border-2 border-ink/70 bg-amber-100 py-1 pr-3 pl-2 font-hand text-xl font-bold text-ink shadow-md"
        style={{ rotate: "9deg" }}
      >
        <span className="size-2.5 rounded-full border-2 border-ink/70 bg-cream" />
        GRX 🍅
      </span>
      <HandTitle className="self-start">Prepara la maleta</HandTitle>

      {/* Maleta abierta que se va llenando; con todo marcado, la tapa se cierra de golpe */}
      <div className="relative mx-auto mt-12 h-56 w-72">
        {/* Tapa: abierta hacia arriba (se ve el forro); al cerrar, gira sobre la bisagra */}
        <motion.div
          className={`absolute inset-x-0 top-0 h-28 rounded-t-3xl border-[3px] border-ink bg-terracotta ${allDone ? "z-20" : "z-0"}`}
          style={{ originY: 1 }}
          animate={{ scaleY: allDone ? -1 : 1 }}
          transition={{ type: "spring", stiffness: 300, damping: allDone ? 11 : 22 }}
        >
          <motion.div
            className="absolute inset-2 rounded-t-2xl bg-[repeating-linear-gradient(45deg,#f6dcc9,#f6dcc9_8px,#efcdb5_8px,#efcdb5_16px)]"
            animate={{ opacity: allDone ? 0 : 1 }}
          />
          <div className="absolute inset-x-0 bottom-3 mx-auto h-2 w-24 rounded-full bg-ink/20" />
        </motion.div>
        {/* Cuerpo */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-28 rounded-b-3xl border-[3px] border-ink bg-[#d98a5f]">
          <div className="absolute inset-y-0 left-10 w-3 bg-ink/15" />
          <div className="absolute inset-y-0 right-10 w-3 bg-ink/15" />
          <div className="relative flex h-full flex-wrap content-center items-center justify-center gap-x-2 px-3">
            {ITEM_ICONS.map((icon, i) =>
              checked.has(i) ? (
                <motion.span
                  key={i}
                  className="text-4xl drop-shadow"
                  initial={{ y: -120, rotate: -40, opacity: 0 }}
                  animate={{ y: 0, rotate: (i % 2 ? 8 : -8), opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 13 }}
                >
                  {icon}
                </motion.span>
              ) : null,
            )}
          </div>
        </div>
        {/* Los tomatitos se suben encima */}
        <AnimatePresence>
          {allDone && (
            <motion.div
              className="absolute bottom-[6.5rem] left-1/2 z-30 w-40 -translate-x-1/2"
              initial={{ y: -80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45, type: "spring", stiffness: 220, damping: 12 }}
            >
              <Tomatitos anim="dance" mood="love" className="w-full" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lista en hoja de libreta de rayas */}
      <ul className="relative rounded-md bg-paper px-4 py-1 shadow-md before:absolute before:inset-y-0 before:left-[3.4rem] before:w-0.5 before:bg-tomato/40">
        {s.items.map((item, i) => (
          <li key={item} className="relative border-b border-leaf/30 last:border-b-0">
            <button type="button" onClick={() => toggle(i)} className="flex min-h-12 w-full items-center gap-4 text-left">
              <span className="relative grid size-7 shrink-0 place-items-center rounded-md border-2 border-ink/60 bg-white">
                <AnimatePresence>
                  {checked.has(i) && (
                    <motion.svg viewBox="0 0 24 24" className="absolute -top-2 -right-1 size-9 text-leaf" aria-hidden>
                      <motion.path
                        d="M3 13 L9 19 L22 3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        exit={{ pathLength: 0 }}
                        transition={{ duration: 0.3 }}
                      />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </span>
              <span className={`font-hand text-2xl leading-tight ${checked.has(i) ? "text-ink/50 line-through decoration-leaf/60" : ""}`}>
                {item}
              </span>
            </button>
            <AnimatePresence>
              {hearts
                .filter((h) => h.i === i)
                .map((h) => (
                  <motion.span
                    key={h.id}
                    className="pointer-events-none absolute top-1 left-2 text-lg"
                    initial={{ y: 0, opacity: 1, scale: 0.6 }}
                    animate={{ y: -34, opacity: 0, scale: 1.3 }}
                    transition={{ duration: 0.8 }}
                  >
                    ❤️
                  </motion.span>
                ))}
            </AnimatePresence>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {allDone && (
          <motion.p
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center font-hand text-3xl font-bold text-tomato"
          >
            {s.doneText}
          </motion.p>
        )}
      </AnimatePresence>

      {/* «Seguir» solo con todo marcado */}
      <Button onClick={onNext} disabled={!allDone} className="self-center">
        {s.button}
      </Button>
    </main>
  );
}
