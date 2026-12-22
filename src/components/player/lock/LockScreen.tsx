"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Button, Paper, Shake, Sticker, type ShakeHandle } from "@/components/ui/primitives";
import { popHearts } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { useFitScreen } from "@/lib/client/use-fit-screen";
import { GiftLock } from "./GiftLock";

type LockState = Extract<ReturnType<typeof usePlayer>["state"], { stage: "lock" }>;

// Pantalla 1 · Bloqueo (secciones 3.1 y 8.4).
export function LockScreen({ state }: { state: LockState }) {
  const { act } = usePlayer();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [sad, setSad] = useState(false); // tras pulsar «NO», los tomatitos se quedan tristes
  const [shakeKey, setShakeKey] = useState(0);
  const [sending, setSending] = useState(false);
  useFitScreen(true, "lock");
  const card = useRef<ShakeHandle>(null);
  // Avisos a pantalla completa con el fondo oscurecido: el del «NO» se va solo a los 3 s;
  // el del «SÍ» se queda hasta que pasa a las letras.
  const [noText, setNoText] = useState<{ id: number; text: string; ok?: boolean } | null>(null);
  const noTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // SÍ abre el regalo. NO parece desactivado (broma), pero si lo pulsa: «Pues es lo que hay».
  async function answer(value: string) {
    if (sending || open) return;
    setSending(true);
    try {
      const { result, apply } = await act<{ correct: boolean; text: string }>(
        { action: "lock", answer: value },
        { defer: true },
      );
      if (!result.correct) {
        apply();
        setMsg(null);
        setSad(true);
        setNoText({ id: shakeKey + 1, text: result.text });
        if (noTimer.current) clearTimeout(noTimer.current);
        noTimer.current = setTimeout(() => setNoText(null), 3000);
        setShakeKey((k) => k + 1);
        card.current?.shake();
        return;
      }
      setOpen(true);
      setNoText({ id: -1, text: result.text, ok: true });
      popHearts();
      setTimeout(apply, 3000); // pasa sola al juego de las letras
    } catch {
      setMsg({ ok: false, text: "📶❌" }); // sin conexión (sin texto inventado)
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-4 px-5 pt-14 pb-6">
      <Sticker className="top-4 left-4" tilt={-10}>
        Reyes 2027 👑
      </Sticker>
      <Sticker className="top-[42%] right-2 text-2xl" tilt={12}>
        🎁
      </Sticker>
      <Sticker className="bottom-2 left-3 text-2xl" tilt={-6}>
        🎀
      </Sticker>

      {/* Regalo con los tomatitos asomando por detrás. Su ancho sale del alto que queda libre
          (svh: con la barra del navegador a la vista), para que quepa todo sin deslizar. */}
      <div className="relative w-[clamp(7rem,calc((100svh-24rem)*0.86),16rem)]">
        <motion.div
          className="absolute -top-2 left-1/2 w-[87%] -translate-x-1/2"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: open ? -26 : 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 14, delay: open ? 0 : 0.3 }}
        >
          <Tomatitos
            mood={open ? "love" : sad ? "sad" : "cheeky"}
            anim={open ? "hug" : shakeKey ? "no" : "idle"}
            key={shakeKey}
            className="w-full"
          />
        </motion.div>
        <div className="relative pt-[25%]">
          <GiftLock open={open} shakeKey={shakeKey} />
        </div>
        {["-left-9 top-[28%]", "-right-9 top-[24%]", "-left-8 bottom-[8%]", "-right-8 bottom-[14%]"].map((pos, i) => (
          <motion.span
            key={pos}
            aria-hidden
            data-decor="float"
            className={`absolute ${pos} text-xl`}
            animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.5 }}
          >
            {i % 2 ? "⭐" : "❤️"}
          </motion.span>
        ))}
      </div>

      <p className="text-center text-lg font-semibold">{state.lock.intro}</p>

      <Shake ref={card} className="w-full">
        <Paper tape={0} tilt={-1} className="w-full">
          <div className="flex flex-col gap-4">
            <p className="text-center font-hand text-3xl font-bold">{state.lock.question}</p>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => answer(state.lock.yes)} disabled={sending || open}>
                {state.lock.yes}
              </Button>
              <button
                type="button"
                aria-disabled="true"
                onClick={() => answer(state.lock.no)}
                className="min-h-12 rounded-2xl bg-ink/10 text-lg font-extrabold text-ink/30"
              >
                {state.lock.no}
              </button>
            </div>
          </div>
        </Paper>
      </Shake>

      <AnimatePresence mode="wait">
        {msg && (
          <motion.p
            key={msg.text + shakeKey}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`text-center font-hand text-2xl font-bold ${msg.ok ? "text-tomato" : "text-ink/80"}`}
          >
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {noText && (
          <motion.div
            key="no"
            className="fixed inset-0 z-50 grid place-items-center bg-ink/70 px-8 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !noText.ok && setNoText(null)}
          >
            <motion.p
              key={noText.id}
              initial={{ scale: 0.4, rotate: -8 }}
              animate={{ scale: 1, rotate: -3 }}
              transition={{ type: "spring", stiffness: 300, damping: 12 }}
              className="text-center font-hand text-6xl leading-tight font-bold text-white drop-shadow-lg"
            >
              {noText.text}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

