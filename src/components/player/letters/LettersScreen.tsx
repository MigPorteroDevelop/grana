"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Button, HandTitle, Paper, Sheet, Sticker } from "@/components/ui/primitives";
import { Anagram } from "./Anagram";
import { CatchGame } from "./CatchGame";
import { ChallengeSheet } from "./ChallengeSheet";
import { DestinationSheet } from "./DestinationSheet";
import { MemoryGame } from "./MemoryGame";
import { Tile } from "./Tile";
import type { LetterChallenge, LettersState } from "./types";

// Pantalla 2 · Juego de las letras y anagrama (secciones 3.2–3.4 y 8.4).
export function LettersScreen({ state }: { state: LettersState }) {
  const { letters } = state;
  const [openId, setOpenId] = useState<number | null>(null);
  const [destOpen, setDestOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  // Letras que ya tenía al entrar; las nuevas entran «volando» a su casilla (se montan una vez).
  const [initiallySolved] = useState(() => new Set(letters.slots.flatMap((l, i) => (l ? [i] : []))));

  const open = letters.challenges.find((c) => c.id === openId) ?? null;

  function solved() {
    setOpenId(null);
    setCelebrate((n) => n + 1);
  }

  return (
    <main className="relative flex min-h-dvh flex-col gap-5 px-4 pt-16 pb-10">
      <Sticker className="top-14 right-3 text-2xl" tilt={14}>
        ✈️
      </Sticker>
      <HandTitle className="self-start">¿Adónde nos vamos?</HandTitle>

      {/* Las 8 casillas */}
      {!letters.anagram && (
        <div className="grid grid-cols-8 gap-1">
          {letters.slots.map((l, i) => (
            <Tile key={`${i}-${l ?? "x"}`} letter={l} glow={!!l} fly={!!l && !initiallySolved.has(i)} />
          ))}
        </div>
      )}

      {letters.anagram ? (
        <Anagram letters={letters.anagram.tiles} ready={letters.anagram.ready} />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {letters.challenges.map((c, i) => (
            <ChallengeCard key={c.id} c={c} tilt={i % 2 ? 1.2 : -1.2} onOpen={() => setOpenId(c.id)} />
          ))}
        </div>
      )}

      <div className="relative mx-auto w-44">
        <Tomatitos key={celebrate} anim={celebrate ? "clap" : "idle"} mood={celebrate ? "love" : "happy"} className="w-full" />
      </div>

      {letters.destinationButton && (
        <Button variant="link" className="self-center" onClick={() => setDestOpen(true)}>
          {letters.destinationButton}
        </Button>
      )}

      <Sheet open={!!open} onClose={() => setOpenId(null)}>
        {open &&
          (open.kind === "memory" ? (
            <MemoryGame id={open.id} symbols={letters.memorySymbols} onSolved={solved} />
          ) : open.kind === "catch" ? (
            <CatchGame id={open.id} prompt={open.prompt} config={letters.catchGame} onSolved={solved} />
          ) : (
            <ChallengeSheet challenge={open} onSolved={solved} />
          ))}
      </Sheet>

      {letters.destinationButton && (
        <Sheet open={destOpen} onClose={() => setDestOpen(false)}>
          <DestinationSheet title={letters.destinationButton} />
        </Sheet>
      )}
    </main>
  );
}

function ChallengeCard({ c, tilt, onOpen }: { c: LetterChallenge; tilt: number; onOpen: () => void }) {
  const isOpen = c.status === "open";
  return (
    <motion.button
      type="button"
      disabled={!isOpen}
      onClick={onOpen}
      whileTap={isOpen ? { scale: 0.96 } : undefined}
      animate={isOpen ? { scale: [1, 1.03, 1] } : undefined}
      transition={isOpen ? { duration: 1.6, repeat: Infinity } : undefined}
      className="text-left disabled:cursor-default"
    >
      <Paper tape={c.id} tilt={tilt} className={`flex h-28 flex-col justify-between !p-4 ${isOpen ? "ring-4 ring-tomato/40" : ""}`}>
        <div className="flex items-center justify-between">
          <span className="text-3xl">{c.icon}</span>
          <span className="font-hand text-3xl font-bold text-ink/40">{c.id}</span>
        </div>
        <div className="flex items-center justify-end">
          {c.status === "locked" && <span className="text-2xl opacity-60">🔒</span>}
          {isOpen && <span className="text-2xl">👉</span>}
          {c.status === "solved" && (
            <span className="flex items-center gap-2">
              <span className="text-2xl font-black text-leaf">✓</span>
              <span className="w-9">
                <Tile letter={c.letter} />
              </span>
            </span>
          )}
        </div>
      </Paper>
    </motion.button>
  );
}
