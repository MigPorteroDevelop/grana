"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { AnswerArea, AnswerInput, Button, Shake, type ShakeHandle } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { MIN_FREE_TEXT_WORDS, wordCount } from "@/lib/game/normalize";
import { usePlayer } from "@/lib/client/player-context";
import type { LetterChallenge } from "./types";
import { Tile } from "./Tile";

/** Tarjeta grande de una prueba con respuesta (pregunta, acertijo o reto final). */
export function ChallengeSheet({ challenge, onSolved }: { challenge: LetterChallenge; onSolved: (id: number) => void }) {
  const { act } = usePlayer();
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [won, setWon] = useState<string | null>(null);
  const shake = useRef<ShakeHandle>(null);
  const isFinal = challenge.kind === "final";
  // Reto final: mínimo 3 palabras, para que no pase sin escribir la frase.
  const ready = isFinal ? wordCount(answer) >= MIN_FREE_TEXT_WORDS : !!answer.trim();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || sending || won) return;
    setSending(true);
    try {
      const { result, apply } = await act<{ correct: boolean; letter?: string }>(
        { action: "letter", id: challenge.id, answer },
        { defer: true },
      );
      if (!result.correct) {
        apply(); // trae la pista si ya van 3 fallos
        shake.current?.shake();
        setAnswer(""); // campo libre para el siguiente intento
        return;
      }
      setWon(result.letter ?? null);
      popSmall({ x: 0.5, y: 0.45 });
      setTimeout(() => {
        apply();
        onSolved(challenge.id);
      }, 1100);
    } catch {
      shake.current?.shake();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 pt-2">
      <p className="text-sm font-bold text-ink/50">
        {challenge.icon} {challenge.id}
      </p>
      <Shake ref={shake}>
        <p className="font-hand text-[1.9rem] leading-tight font-bold">{challenge.prompt}</p>
      </Shake>

      <AnimatePresence mode="wait">
        {won ? (
          <motion.div
            key="won"
            initial={{ scale: 0.3, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 12 }}
            className="mx-auto my-4 w-24"
          >
            <Tile letter={won} glow />
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} className="flex flex-col gap-3" exit={{ opacity: 0 }}>
            {isFinal ? (
              <AnswerArea value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={2000} aria-label={challenge.prompt ?? ""} />
            ) : (
              <AnswerInput value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label={challenge.prompt ?? ""} />
            )}
            <Button type="submit" disabled={sending || !ready}>
              Comprobar
            </Button>
            {challenge.hint && (
              <div className="flex flex-col items-center gap-2">
                {!showHint ? (
                  <Button variant="secondary" onClick={() => setShowHint(true)}>
                    💡 Pista
                  </Button>
                ) : (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-amber-100 px-4 py-3 text-center font-hand text-2xl"
                  >
                    {challenge.hint}
                  </motion.p>
                )}
              </div>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
