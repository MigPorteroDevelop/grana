"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { Tile } from "./Tile";
import type { LettersState } from "./types";

type Config = LettersState["letters"]["simonGame"];
type Phase = "intro" | "showing" | "input" | "oops" | "lost" | "won";

// Colores y notas de cada botón (do, mi, sol, do agudo).
const PADS = [
  { bg: "bg-tomato", on: "bg-[#ff8a75]", note: 523 },
  { bg: "bg-leaf", on: "bg-[#8fd477]", note: 659 },
  { bg: "bg-amber-400", on: "bg-amber-200", note: 784 },
  { bg: "bg-sky-500", on: "bg-sky-200", note: 1047 },
];
// Cada ronda va más rápida: de 480 ms por luz en la primera a 260 ms en la última.
const SHOW_MS = (round: number, total: number) => Math.round(480 - (220 * (round - 1)) / Math.max(1, total - 1));
const GAP_MS = (round: number, total: number) => Math.round(200 - (120 * (round - 1)) / Math.max(1, total - 1));
const BEFORE_MS = 1000; // pausa antes de enseñar cada secuencia
const AFTER_MS = 1000; // pausa tras acertar una, antes de la siguiente
const START = 2; // la primera secuencia ya trae dos luces
const OOPS_MS = 1400; // lo que se ve «¡Casi! Prueba otra vez» antes de repetir la secuencia

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * La secuencia entera, hecha de antemano y repartida: los cuatro colores salen casi las mismas veces
 * (al azar puro, a veces uno no salía nunca), todos aparecen en las 6 primeras luces y nunca hay
 * tres iguales seguidas. Cada ronda enseña un trozo más largo de ella.
 */
function makePlan(length: number) {
  const n = PADS.length;
  const pool = Array.from({ length }, (_, i) => i % n);
  for (;;) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const triple = pool.some((p, i) => i >= 2 && p === pool[i - 1] && p === pool[i - 2]);
    if (!triple && new Set(pool.slice(0, Math.min(6, length))).size === Math.min(n, length)) return pool;
  }
}

/** «Simón dice»: los botones se iluminan en orden y hay que repetirlo; cada ronda, uno más. */
export function SimonGame({
  id,
  prompt,
  config,
  onSolved,
  footer,
}: {
  id: number;
  prompt: string | null;
  config: Config;
  onSolved: () => void;
  footer?: React.ReactNode; // «Saltar este juego», si toca (no sale una vez ganado)
}) {
  const { act } = usePlayer();
  const [phase, setPhase] = useState<Phase>("intro");
  const [seq, setSeq] = useState<number[]>([]);
  const plan = useRef<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [won, setWon] = useState<string | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      audio.current?.close();
      audio.current = null;
    };
  }, []);

  function beep(note: number) {
    try {
      audio.current ??= new AudioContext();
      const ctx = audio.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = note;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {}
  }

  async function show(list: number[]) {
    setPhase("showing");
    setStep(0);
    await wait(BEFORE_MS);
    for (const pad of list) {
      if (!alive.current) return;
      setLit(pad);
      beep(PADS[pad].note);
      await wait(SHOW_MS(list.length, config.length));
      setLit(null);
      await wait(GAP_MS(list.length, config.length));
    }
    if (alive.current) setPhase("input");
  }

  function start() {
    // iPhone solo deja sonar el audio si se crea o reanuda en un toque.
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } catch {}
    plan.current = makePlan(config.length);
    const first = plan.current.slice(0, START);
    setSeq(first);
    show(first);
  }

  async function win() {
    setPhase("won");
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

  function press(pad: number) {
    if (phase !== "input") return;
    beep(PADS[pad].note);
    setLit(pad);
    setTimeout(() => setLit((l) => (l === pad ? null : l)), 180);
    if (seq[step] !== pad) {
      // Fallo: no se vuelve al principio. Se repite la misma secuencia y lo intenta otra vez.
      setPhase("oops");
      act({ action: "minigameFail", id }).catch(() => {}); // a los 3, puede saltarlo
      setTimeout(() => alive.current && show(seq), OOPS_MS);
      return;
    }
    if (step + 1 < seq.length) return setStep(step + 1);
    if (seq.length >= config.length) return win();
    const next = plan.current.slice(0, seq.length + 1);
    setSeq(next);
    setPhase("showing"); // que no pueda pulsar durante la pausa
    setTimeout(() => show(next), AFTER_MS);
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

  // Un tomatito por secuencia (de START luces a config.length); rellenos = las ya acertadas.
  const rounds = config.length - START + 1;
  const done = phase === "won" ? rounds : Math.max(0, seq.length - START);
  return (
    <div className="flex flex-col gap-3 pt-2">
      <p className="pr-8 font-hand text-[1.9rem] leading-tight font-bold">{prompt}</p>

      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-paper px-4 py-2" aria-label={`${done} de ${rounds}`}>
        {Array.from({ length: rounds }, (_, i) => (
          <span key={i} className={`text-xl transition ${i < done ? "" : "opacity-25 grayscale"}`}>
            🍅
          </span>
        ))}
      </div>

      <div className="relative mx-auto grid aspect-square w-full max-w-[min(20rem,46svh)] grid-cols-2 gap-3">
        {PADS.map((p, i) => (
          <motion.button
            key={i}
            type="button"
            aria-label={`Botón ${i + 1}`}
            disabled={phase !== "input"}
            onPointerDown={() => press(i)}
            animate={{ scale: lit === i ? 1.06 : 1 }}
            transition={{ duration: 0.12 }}
            className={`touch-none rounded-3xl border-4 border-white shadow-md transition-colors ${lit === i ? p.on : p.bg} ${
              phase === "input" || lit === i ? "" : "opacity-80"
            }`}
          />
        ))}

        {phase === "oops" && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-3xl bg-cream/75 p-6 text-center">
            <p className="font-hand text-3xl font-bold">{config.retry}</p>
          </div>
        )}
        {(phase === "intro" || phase === "lost") && (
          <div className="absolute inset-0 grid place-items-center rounded-3xl bg-cream/75 p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              {phase === "lost" && <p className="font-hand text-3xl font-bold">{config.retry}</p>}
              <Button onClick={start}>{phase === "lost" ? config.retry_button : config.start}</Button>
            </div>
          </div>
        )}
      </div>
      {phase !== "won" && footer}
    </div>
  );
}
