"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { AnswerArea, Button, HandTitle, Paper, Sticker } from "@/components/ui/primitives";
import { MIN_FREE_TEXT_WORDS, wordCount } from "@/lib/game/normalize";
import { bigCelebration, popHearts, popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { useFitScreen } from "@/lib/client/use-fit-screen";
import { Chest } from "../map/Chest";
import type { TripState } from "../types";
import { CollageStep } from "./CollageStep";
import { VoucherList } from "./VoucherList";

// Pantalla 7 · El cierre (sección 6.3). Cada paso es una pantalla:
// cofre → marcador → tienda → pregunta → sus respuestas → collage → mensaje final.

type Step = "chest" | "score" | "shop" | "question" | "answers" | "collage" | "message";
type ClosingData = NonNullable<TripState["closing"]>;

export function Closing({
  state,
  onBack,
  onShopDone,
}: {
  state: TripState;
  onBack: () => void;
  onShopDone: () => void;
}) {
  const [step, setStep] = useState<Step>(() =>
    // Si vuelve: sin marcador ni tienda (están en el icono 🎟️). Si ya lo vio entero, solo los collages.
    !state.closing ? "chest" : state.closing.seen ? "collage" : state.closing.question ? "question" : "answers",
  );
  const c = state.closing;
  // La tienda, sus respuestas, los collages y el mensaje son largos: esos sí se deslizan.
  useFitScreen(step === "chest" || step === "score" || step === "question", step);
  // Al contestar, el servidor deja de mandarla: se guarda para que no parpadee al salir.
  const [question, setQuestion] = useState(c?.question ?? "");
  if (c?.question && c.question !== question) setQuestion(c.question);

  function go(s: Step) {
    setStep(s);
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="relative flex min-h-dvh flex-col px-4 pt-[4.5rem] pb-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Volver al mapa"
        className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-30 flex min-h-11 items-center gap-1 rounded-full border-2 border-white bg-paper px-3 text-sm font-bold text-ink/70 shadow-md active:scale-95"
      >
        ← 🗺️
      </button>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          className="flex flex-1 flex-col items-center gap-[clamp(0.75rem,3svh,1.75rem)]"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
        >
          {step === "chest" && state.chestIntro && <ChestStep intro={state.chestIntro} onDone={() => go("score")} />}
          {c && step === "score" && <ScoreStep c={c} onNext={() => go("shop")} />}
          {c && step === "shop" && (
            <ShopStep c={c} onNext={() => {
                onShopDone();
                go(c.question ? "question" : "answers");
              }}
            />
          )}
          {step === "question" && <QuestionStep question={question} onDone={() => go("answers")} />}
          {c && step === "answers" && <AnswersStep c={c} onNext={() => go("collage")} />}
          {c && step === "collage" && <CollageStep c={c} onNext={c.seen ? null : () => go("message")} />}
          {c && step === "message" && <MessageStep text={c.finalMessage} onBack={onBack} />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

// ───────── 1. El cofre ─────────

function ChestStep({ intro, onDone }: { intro: { text: string; button: string }; onDone: () => void }) {
  const { act } = usePlayer();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    bigCelebration();
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al abrirse
  }, [open]);

  async function tap() {
    setBusy(true);
    try {
      await act({ action: "openChest" });
      setOpen(true);
    } catch {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="px-2 text-center font-hand text-[2.4rem] leading-tight font-bold text-tomato">{intro.text}</p>
      <motion.div
        animate={open ? { scale: [1, 1.15, 1.05] } : undefined}
        transition={{ duration: 0.6 }}
        className="w-[clamp(8rem,28svh,14rem)]"
      >
        <div className={open ? "" : "anim-shake-rest"}>
          <Chest open={open} glow={!open} className="w-full overflow-visible" />
        </div>
      </motion.div>
      {open ? (
        <motion.div initial={{ opacity: 0, y: -60, scale: 0.4 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 11 }} className="w-[clamp(7rem,24svh,13rem)]">
          <Tomatitos anim="dance" mood="love" extra="medal" className="w-full" />
        </motion.div>
      ) : (
        <Button onClick={tap} disabled={busy}>
          {intro.button}
        </Button>
      )}
    </>
  );
}

// ───────── 2. Marcador ─────────

function ScoreStep({ c, onNext }: { c: ClosingData; onNext: () => void }) {
  const mv = useMotionValue(0);
  const shown = useTransform(mv, (v) => Math.round(v));
  const [done, setDone] = useState(false);

  useEffect(() => {
    const controls = animate(mv, c.score, {
      duration: 2.4,
      delay: 0.5,
      ease: "easeOut",
      onComplete: () => {
        setDone(true);
        popSmall({ x: 0.5, y: 0.45 });
      },
    });
    return () => controls.stop();
  }, [mv, c.score]);

  return (
    <>
      <Sticker className="top-16 right-3" tilt={9}>
        Misión cumplida
      </Sticker>
      <div className="mt-[clamp(0px,3svh,1.5rem)] flex flex-col items-center gap-2 text-center">
        <HandTitle>{c.title}</HandTitle>
        <p className="font-hand text-2xl font-bold text-ink/70">{c.subtitle}</p>
      </div>
      <Paper tape={2} tilt={-1} className="flex w-full flex-col items-center gap-2 !py-[clamp(0.75rem,3svh,1.75rem)]">
        <p className="flex items-center gap-2 text-[clamp(3rem,10svh,4.5rem)] leading-none font-black text-tomato">
          <motion.span>{shown}</motion.span>
          <span className="text-[0.7em]">🍅</span>
        </p>
        <motion.p
          initial={false}
          animate={done ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 260, damping: 12 }}
          className="text-center font-hand text-[clamp(1.75rem,5svh,2.25rem)] font-bold"
        >
          {c.scoreLabel}
        </motion.p>
      </Paper>
      <div className="w-[clamp(5rem,15svh,12rem)]">
        <Tomatitos anim="bounce" extra="medal" className="w-full" />
      </div>
      <Button onClick={onNext}>{c.scoreButton}</Button>
    </>
  );
}

// ───────── 3. Tienda ─────────

function ShopStep({ c, onNext }: { c: ClosingData; onNext: () => void }) {
  return (
    <>
      <HandTitle className="text-center">{c.shopTitle}</HandTitle>
      <p className="px-2 text-center text-lg">{c.shopText}</p>
      <VoucherList vouchers={c.vouchers} />
      <Button onClick={onNext}>{c.nextButton}</Button>
    </>
  );
}

// ───────── 4. La pregunta (solo la primera vez) ─────────

function QuestionStep({ question, onDone }: { question: string; onDone: () => void }) {
  const { act } = usePlayer();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const enough = wordCount(value) >= MIN_FREE_TEXT_WORDS;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!enough || busy) return;
    setBusy(true);
    try {
      await act({ action: "closingAnswer", value });
      popSmall();
      onDone();
    } catch {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex w-full flex-col items-center gap-[clamp(0.75rem,3svh,1.75rem)]">
      <Paper tape={0} tilt={-1} className="flex w-full flex-col gap-4 pt-7">
        <p className="text-center font-hand text-3xl leading-snug font-bold">{question}</p>
        <AnswerArea value={value} onChange={(e) => setValue(e.target.value)} rows={4} className="font-hand !text-2xl" />
      </Paper>
      <div className="w-[clamp(5rem,18svh,11rem)]">
        <Tomatitos mood="love" extra="medal" className="w-full" />
      </div>
      <Button type="submit" disabled={!enough || busy}>
        Guardar
      </Button>
    </form>
  );
}

// ───────── 5. Sus respuestas ─────────

const POSTIT_COLORS = ["bg-[#fff1a8]", "bg-[#ffd3c9]", "bg-[#d8ecc4]"];

function AnswersStep({ c, onNext }: { c: ClosingData; onNext: () => void }) {
  return (
    <>
      <HandTitle className="text-center">{c.answersTitle}</HandTitle>
      <ul className="flex w-full flex-col gap-8 px-3 pt-3">
        {c.postits.map((p, i) => (
          <motion.li
            key={p.title}
            initial={{ opacity: 0, y: 40, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: i % 2 ? 2 : -2 }}
            transition={{ delay: 0.3 + i * 0.45, type: "spring", stiffness: 140, damping: 13 }}
            className={`relative px-5 pt-7 pb-6 shadow-[0_10px_24px_-12px_rgba(59,42,32,0.5)] ${POSTIT_COLORS[i % 3]}`}
          >
            <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-tomato/40 [clip-path:polygon(3%_0,97%_4%,100%_100%,0_94%)]" />
            <h2 className="text-sm font-extrabold text-ink/60">{p.title}</h2>
            <p className="mt-2 font-hand text-3xl leading-snug break-words whitespace-pre-line">{p.text}</p>
          </motion.li>
        ))}
      </ul>
      <Button onClick={onNext}>{c.nextButton}</Button>
    </>
  );
}

// ───────── 6. Mensaje final ─────────

const CHAR_MS = 45;

function MessageStep({ text, onBack }: { text: string; onBack: () => void }) {
  const chars = Array.from(text);
  const [n, setN] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? chars.length : 0,
  );
  const done = n >= chars.length;

  const { act } = usePlayer();
  useEffect(() => {
    if (done) {
      popHearts();
      act({ action: "closingSeen" }).catch(() => {}); // la próxima vez, solo los collages
      return;
    }
    const id = setInterval(() => setN((x) => x + 1), CHAR_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al terminar de escribirse
  }, [done]);

  return (
    <>
      <div className="w-full rounded-md bg-[#fffdf7] px-6 py-8 shadow-[0_14px_40px_-14px_rgba(59,42,32,0.55)]">
        {/* El texto entero ya ocupa su sitio; se va viendo letra a letra. */}
        <p aria-label={text} className="font-hand text-[1.9rem] leading-[1.3] whitespace-pre-line">
          <span aria-hidden>{chars.slice(0, n).join("")}</span>
          <span aria-hidden className="opacity-0">
            {chars.slice(n).join("")}
          </span>
        </p>
      </div>
      <motion.div
        initial={false}
        animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        className={`flex flex-col items-center gap-6 ${done ? "" : "pointer-events-none"}`}
      >
        <div className="w-52">
          <Tomatitos anim={done ? "hug" : "idle"} mood="love" className="w-full" />
        </div>
        <Button onClick={onBack} disabled={!done}>
          Volver al mapa
        </Button>
      </motion.div>
    </>
  );
}
