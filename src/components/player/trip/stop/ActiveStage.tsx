"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { AnswerInput, Button, Paper, Shake, type ShakeHandle } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import type { StopView, TripState } from "../types";

// Estados 1 y 2 de la parada: pista (con pregunta previa o adivina el sitio) y palabra clave.

export function ActiveStage({ stop, guess }: { stop: StopView; guess: TripState["guess"] }) {
  const pre = stop.pre;
  return (
    <div className="flex flex-col gap-[clamp(0.75rem,2.6svh,1.5rem)]">
      {stop.activationText && (
        <p className="px-2 text-center font-hand text-2xl leading-snug font-bold text-ink/80">{stop.activationText}</p>
      )}

      {stop.hint && (
        <Paper tape={1} tilt={-1.5}>
          <p className="font-hand text-[1.7rem] leading-snug">{stop.hint}</p>
        </Paper>
      )}

      {pre?.type === "question" && <PreQuestion n={stop.n} pre={pre} />}
      {pre?.type === "guess" && !pre.skipped && <PreGuess n={stop.n} pre={pre} guess={guess} />}

      {/* Con pregunta previa o adivina el sitio, el candado sale cuando la acierta
          (o, en el adivina el sitio, cuando pulsa «Ya lo veré al llegar»). */}
      <AnimatePresence>
        {(!pre || pre.solved || pre.skipped) && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: pre ? 0.8 : 0 }}>
            <KeywordLock stop={stop} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type Pre = NonNullable<StopView["pre"]>;

/** Pregunta previa (Mi México, churros). */
function PreQuestion({ n, pre }: { n: number; pre: Pre }) {
  return (
    <Paper tape={pre.solved ? 1 : 2} tilt={1}>
      <p className="mb-3 font-hand text-[1.7rem] leading-snug">{pre.prompt}</p>
      {pre.solved ? <Success text={pre.successText} /> : <PreForm n={n} />}
    </Paper>
  );
}

/** Adivina el sitio, opcional (tetería, Mártires): no bloquea nada. */
function PreGuess({ n, pre, guess }: { n: number; pre: Pre; guess: TripState["guess"] }) {
  const { act } = usePlayer();
  const [skipping, setSkipping] = useState(false);
  return (
    <div className="flex flex-col gap-3 px-1">
      <p className="font-hand text-2xl font-bold">{guess.prompt}</p>
      {pre.solved ? (
        <Success text={pre.successText} />
      ) : (
        <>
          <PreForm n={n} />
          <Button
            variant="link"
            className="self-center"
            disabled={skipping}
            onClick={async () => {
              setSkipping(true);
              try {
                await act({ action: "skipGuess", n });
              } finally {
                setSkipping(false);
              }
            }}
          >
            {guess.skip}
          </Button>
        </>
      )}
    </div>
  );
}

function Success({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <motion.p
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 14 }}
      className="text-center font-hand text-3xl leading-tight font-bold text-tomato"
    >
      {text}
    </motion.p>
  );
}

function PreForm({ n }: { n: number }) {
  const { act } = usePlayer();
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [fail, setFail] = useState<{ id: number; text: string } | null>(null);
  const shake = useRef<ShakeHandle>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim() || sending) return;
    setSending(true);
    try {
      const { result } = await act<{ correct: boolean; text: string | null }>({ action: "pre", n, answer });
      if (result.correct) popSmall({ x: 0.5, y: 0.4 });
      else {
        setFail({ id: Date.now(), text: result.text ?? "" });
        shake.current?.shake();
        setAnswer("");
      }
    } catch {
      shake.current?.shake();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Shake ref={shake}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <AnswerInput value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <Button type="submit" disabled={sending || !answer.trim()}>
            Comprobar
          </Button>
        </form>
      </Shake>
      <AnimatePresence mode="wait">
        {fail && (
          <motion.p
            key={fail.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center font-hand text-2xl font-bold text-ink/75"
          >
            {fail.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Estado 2: candado grande, texto (común o propio) y «Desbloquear». */
function KeywordLock({ stop }: { stop: StopView }) {
  const { act } = usePlayer();
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [open, setOpen] = useState(false);
  const shake = useRef<ShakeHandle>(null);
  const kw = stop.keyword!;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim() || sending || open) return;
    setSending(true);
    try {
      const { result, apply } = await act<{ correct: boolean }>({ action: "keyword", n: stop.n, answer }, { defer: true });
      if (!result.correct) {
        apply();
        shake.current?.shake();
        setAnswer("");
        return;
      }
      // El candado se abre con chispas y luego aparece la parada.
      setOpen(true);
      setTimeout(() => popSmall({ x: 0.5, y: 0.45 }), 250);
      setTimeout(apply, 1300);
    } catch {
      shake.current?.shake();
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex flex-col items-center gap-[clamp(0.5rem,2svh,1rem)]">
      <Shake ref={shake}>
        <Padlock open={open} />
      </Shake>
      <p className="px-3 text-center font-hand text-[1.7rem] leading-snug font-bold">{kw.prompt}</p>
      <form onSubmit={submit} className="flex w-full flex-col gap-3">
        <AnswerInput value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={open} aria-label={kw.prompt} />
        <Button type="submit" disabled={sending || open || !answer.trim()} className="self-center px-10">
          Desbloquear
        </Button>
      </form>
      {kw.hint && (
        <Paper tape={false} className="w-full !p-4">
          <p className="text-center font-hand text-2xl">💡 {kw.hint}</p>
        </Paper>
      )}
    </section>
  );
}

/** Candado dibujado; el arco salta al abrirse. */
function Padlock({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 100 110" className="h-[clamp(3rem,11svh,8rem)] w-auto" aria-hidden>
      <motion.path
        d="M28 52 V34 a22 22 0 0 1 44 0 V52"
        fill="none"
        stroke="#3b2a20"
        strokeWidth="9"
        strokeLinecap="round"
        animate={open ? { y: -14, rotate: -18, x: -8 } : { y: 0, rotate: 0, x: 0 }}
        style={{ originX: "28px", originY: "52px" }}
        transition={{ type: "spring", stiffness: 260, damping: 10 }}
      />
      <rect x="14" y="48" width="72" height="56" rx="12" fill="#f6c445" stroke="#3b2a20" strokeWidth="5" />
      <path d="M50 68 a7 7 0 1 1 0.1 0 M50 75 V88" stroke="#3b2a20" strokeWidth="6" strokeLinecap="round" fill="#3b2a20" />
      <circle cx="28" cy="62" r="4" fill="#fff" opacity="0.6" />
    </svg>
  );
}
