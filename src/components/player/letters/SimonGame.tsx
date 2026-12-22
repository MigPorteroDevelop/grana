"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { Tile } from "./Tile";
import type { LettersState } from "./types";

type Config = LettersState["letters"]["simonGame"];
type Phase = "intro" | "showing" | "input" | "lost" | "won";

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

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const randomPad = () => Math.floor(Math.random() * PADS.length);

/** «Simón dice»: los botones se iluminan en orden y hay que repetirlo; cada ronda, uno más. */
export function SimonGame({ id, prompt, config, onSolved }: { id: number; prompt: string | null; config: Config; onSolved: () => void }) {
  const { act } = usePlayer();
  const [phase, setPhase] = useState<Phase>("intro");
  const [seq, setSeq] = useState<number[]>([]);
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
    const first = [randomPad()];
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
      setPhase("lost");
      act({ action: "minigameFail", id }).catch(() => {}); // a los 3, puede saltarlo
      return;
    }
    if (step + 1 < seq.length) return setStep(step + 1);
    if (seq.length >= config.length) return win();
    const next = [...seq, randomPad()];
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

  // Tomatitos rellenos = secuencias ya acertadas.
  const done = phase === "won" ? config.length : Math.max(0, seq.length - 1);
  return (
    <div className="flex flex-col gap-3 pt-2">
      <p className="pr-8 font-hand text-[1.9rem] leading-tight font-bold">{prompt}</p>

      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-paper px-4 py-2" aria-label={`${done} de ${config.length}`}>
        {Array.from({ length: config.length }, (_, i) => (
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

        {(phase === "intro" || phase === "lost") && (
          <div className="absolute inset-0 grid place-items-center rounded-3xl bg-cream/75 p-6 text-center">
            <div className="flex flex-col items-center gap-4">
              {phase === "lost" && <p className="font-hand text-3xl font-bold">{config.retry}</p>}
              <Button onClick={start}>{phase === "lost" ? config.retry_button : config.start}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
