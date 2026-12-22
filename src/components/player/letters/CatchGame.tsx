"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { Tile } from "./Tile";
import type { LettersState } from "./types";

type Config = LettersState["letters"]["catchGame"];
type Item = { id: number; x: number; emoji: string; penalty: number; duration: number; rotate: number; fall: number };
type Phase = "intro" | "playing" | "lost" | "won";

const SPAWN_MS = 480;
const BAD_RATIO = 0.25; // zanahorias y manzanas
const GRACE_S = 2; // al empezar, lo que tardan en bajar los primeros

/** «Atrapa tomatitos»: tocar los tomatitos que caen antes de que se acabe el tiempo. */
export function CatchGame({ id, prompt, config, onSolved }: { id: number; prompt: string | null; config: Config; onSolved: () => void }) {
  const { act } = usePlayer();
  const [phase, setPhase] = useState<Phase>("intro");
  const [items, setItems] = useState<Item[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(config.seconds);
  const [pops, setPops] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [won, setWon] = useState<string | null>(null);
  const nextId = useRef(0);
  const scoreRef = useRef(0);
  const area = useRef<HTMLDivElement>(null);

  // Generar elementos y llevar el tiempo mientras se juega.
  useEffect(() => {
    if (phase !== "playing") return;
    const spawn = setInterval(() => {
      const bad = Math.random() < BAD_RATIO ? config.bad[Math.floor(Math.random() * config.bad.length)] : null;
      const id = ++nextId.current;
      setItems((list) => [
        ...list,
        {
          id,
          x: 6 + Math.random() * 78,
          emoji: bad?.emoji ?? config.good,
          penalty: bad?.penalty ?? 0,
          duration: 2.2 + Math.random() * 1.1,
          rotate: Math.random() * 360 - 180,
          fall: (area.current?.offsetHeight ?? 400) + 20,
        },
      ]);
    }, SPAWN_MS);
    const tick = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => {
      clearInterval(spawn);
      clearInterval(tick);
    };
  }, [phase, config]);

  // Mínimo un tomatito por segundo: si se queda por detrás (o se acaba el tiempo), a intentarlo otra vez.
  const elapsed = config.seconds - left;
  useEffect(() => {
    if (phase === "playing" && (left === 0 || (elapsed > GRACE_S && scoreRef.current < elapsed))) {
      const t = setTimeout(() => {
        setPhase("lost");
        setItems([]);
        act({ action: "minigameFail", id }).catch(() => {}); // a los 3, puede saltarlo
      }, 0);
      return () => clearTimeout(t);
    }
  }, [phase, left, elapsed, act, id]);

  function start() {
    scoreRef.current = 0;
    setScore(0);
    setLeft(config.seconds);
    setItems([]);
    setPhase("playing");
  }

  async function win() {
    setPhase("won");
    setItems([]);
    try {
      const { result, apply } = await act<{ letter: string }>({ action: "minigame", id }, { defer: true });
      setWon(result.letter);
      popSmall({ x: 0.5, y: 0.4 });
      setTimeout(() => {
        apply();
        onSolved();
      }, 1200);
    } catch {
      setPhase("lost"); // sin red: que lo intente otra vez
    }
  }

  function hit(item: Item, e: React.PointerEvent) {
    if (phase !== "playing") return;
    setItems((list) => list.filter((i) => i.id !== item.id));
    const delta = item.penalty ? -item.penalty : 1;
    scoreRef.current = Math.max(0, scoreRef.current + delta);
    setScore(scoreRef.current);
    const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const pop = { id: item.id, x: e.clientX - rect.left, y: e.clientY - rect.top, text: item.penalty ? `−${item.penalty}` : "+1" };
    setPops((p) => [...p, pop]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== pop.id)), 600);
    if (scoreRef.current >= config.target) win();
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
    <div className="flex flex-col gap-3 pt-2">
      <p className="pr-8 font-hand text-[1.9rem] leading-tight font-bold">{prompt}</p>

      <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-2 font-black tabular-nums">
        <span>⏱ {left}s</span>
        <span className={elapsed > GRACE_S && score <= elapsed ? "text-tomato-dark" : "text-tomato"}>
          {config.good} {score}/{config.target}
        </span>
      </div>

      <div ref={area} className="relative h-[52dvh] touch-none overflow-hidden rounded-2xl border-2 border-ink/10 bg-gradient-to-b from-sky-100 to-cream select-none">
        {items.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            aria-label={item.penalty ? "intruso" : "tomatito"}
            className="absolute top-0 grid size-14 -translate-x-1/2 place-items-center text-[2.6rem]"
            style={{ left: `${item.x}%` }}
            initial={{ y: -60, rotate: 0 }}
            animate={{ y: item.fall, rotate: item.rotate }}
            transition={{ duration: item.duration, ease: "linear" }}
            onAnimationComplete={() => setItems((list) => list.filter((i) => i.id !== item.id))}
            onPointerDown={(e) => hit(item, e)}
          >
            {item.emoji}
          </motion.button>
        ))}

        <AnimatePresence>
          {pops.map((p) => (
            <motion.span
              key={p.id}
              className={`pointer-events-none absolute text-2xl font-black ${p.text.startsWith("+") ? "text-leaf" : "text-tomato-dark"}`}
              style={{ left: p.x, top: p.y }}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -40, scale: 1.3 }}
              transition={{ duration: 0.55 }}
            >
              {p.text}
            </motion.span>
          ))}
        </AnimatePresence>

        {phase !== "playing" && (
          <div className="absolute inset-0 grid place-items-center bg-cream/70 p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              {phase === "lost" && <p className="font-hand text-3xl font-bold">{config.retry}</p>}
              {phase === "intro" && <p className="text-6xl">{config.good}</p>}
              {phase !== "won" && (
                <Button onClick={start}>{phase === "lost" ? config.retry_button : config.start}</Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
