"use client";

import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { Tile } from "./Tile";

type Card = { key: number; symbol: string };

function shuffled(symbols: string[]): Card[] {
  const cards = [...symbols, ...symbols].map((symbol, key) => ({ key, symbol }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** 12 cartas boca abajo con dorso de tomatito (6 parejas). */
export function MemoryGame({ id, symbols, onSolved }: { id: number; symbols: string[]; onSolved: () => void }) {
  const { act } = usePlayer();
  const [cards] = useState(() => shuffled(symbols));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [won, setWon] = useState<string | null>(null);
  const locked = useRef(false);

  async function finish() {
    try {
      const { result, apply } = await act<{ letter: string }>({ action: "minigame", id }, { defer: true });
      setWon(result.letter);
      popSmall({ x: 0.5, y: 0.4 });
      setTimeout(() => {
        apply();
        onSolved();
      }, 1200);
    } catch {
      // sin red: deja el tablero resuelto; se puede reintentar tocando cualquier carta
      locked.current = false;
    }
  }

  function flip(i: number) {
    if (locked.current) return;
    if (matched.size === cards.length) {
      locked.current = true;
      return void finish(); // reintento si antes falló la red
    }
    if (flipped.includes(i) || matched.has(i)) return;
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length < 2) return;

    locked.current = true;
    const [a, b] = next;
    if (cards[a].symbol === cards[b].symbol) {
      const m = new Set(matched).add(a).add(b);
      setTimeout(() => {
        setMatched(m);
        setFlipped([]);
        if (m.size === cards.length) finish();
        else locked.current = false;
      }, 350);
    } else {
      setTimeout(() => {
        setFlipped([]);
        locked.current = false;
      }, 850);
    }
  }

  if (won) {
    return (
      <motion.div
        initial={{ scale: 0.3, rotate: -30, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 12 }}
        className="mx-auto my-10 w-24"
      >
        <Tile letter={won} glow />
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2 py-2">
      {cards.map((c, i) => {
        const up = flipped.includes(i) || matched.has(i);
        return (
          <button
            key={c.key}
            type="button"
            onClick={() => flip(i)}
            className="aspect-[3/4] [perspective:600px]"
            aria-label={up ? c.symbol : "Carta boca abajo"}
          >
            <motion.div
              className="relative h-full w-full [transform-style:preserve-3d]"
              animate={{ rotateY: up ? 180 : 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="absolute inset-0 grid place-items-center rounded-xl border-2 border-white bg-tomato text-3xl shadow-md [backface-visibility:hidden]">
                <span className="rounded-full bg-white/90 p-1 text-2xl">🍅</span>
              </div>
              <div
                className={`absolute inset-0 grid place-items-center rounded-xl border-2 bg-paper text-4xl shadow-md [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                  matched.has(i) ? "border-leaf" : "border-white"
                }`}
              >
                {c.symbol}
              </div>
            </motion.div>
          </button>
        );
      })}
    </div>
  );
}
