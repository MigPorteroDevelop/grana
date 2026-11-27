"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Countdown } from "@/components/ui/Countdown";
import { Button, Paper, Sticker } from "@/components/ui/primitives";
import { bigCelebration, confetti } from "@/lib/client/confetti";
import { Ticket } from "./Ticket";
import type { TripState } from "./types";

// Granada (la fruta) para el confeti: solo existe en este trozo, que se carga tras la revelación.
let fruit: confetti.Shape | null = null;
const fruitShape = () =>
  (fruit ??= confetti.shapeFromPath({
    path: "M9 3 L10.5 0 L12 3 L14 0.5 L14 4 A9 9 0 1 1 6 4 L6 0.5 L8 3 Z",
  }));

// Pantalla 3 · Revelación (secciones 3.5 y 8.4).
export function Revelation({ state, entrance, onNext }: { state: TripState; entrance: boolean; onNext: () => void }) {
  const r = state.revelation;

  useEffect(() => {
    if (!entrance) return;
    const t = setTimeout(() => bigCelebration([fruitShape(), fruitShape()]), 500);
    return () => clearTimeout(t);
  }, [entrance]);

  return (
    <main className="relative flex min-h-dvh flex-col gap-6 px-4 pt-16 pb-10">
      <Sticker className="top-4 left-4 text-2xl" tilt={-12}>
        ✈️
      </Sticker>
      <Sticker className="top-[38%] right-1 text-xl" tilt={10}>
        ❤️
      </Sticker>

      <Ticket ticket={r.ticket} unfold={entrance} />

      <motion.h1
        initial={entrance ? { opacity: 0, y: 16 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: entrance ? 1.6 : 0 }}
        className="text-center font-hand text-4xl leading-tight font-bold text-tomato"
      >
        {r.title}
      </motion.h1>

      <motion.div
        initial={entrance ? { opacity: 0, y: 16 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: entrance ? 2 : 0 }}
      >
        <Paper tape={1} tilt={1}>
          <p className="font-hand text-[1.6rem] leading-snug">{r.message}</p>
        </Paper>
      </motion.div>

      <Countdown target={r.countdown.target} doneText={r.countdown.done} />

      <Button onClick={onNext} className="self-center">
        {r.button}
      </Button>

      <div className="pointer-events-none absolute right-0 bottom-0 w-36 opacity-95">
        <Tomatitos extra="sunglasses" anim="bounce" className="w-full" />
      </div>
    </main>
  );
}
