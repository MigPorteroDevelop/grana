"use client";

import { motion } from "framer-motion";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Button } from "@/components/ui/primitives";
import type { StopView } from "../types";

// Estado 4: el sobre se abre y deja ver la frase de Miguel (o la carta, en la cena).

export function RewardStage({ stop, onBack }: { stop: StopView; onBack: () => void }) {
  const r = stop.reward;
  const isLetter = !!r?.letter;
  const text = r?.letter ?? r?.phrase ?? "";

  return (
    <div className="flex flex-col items-center gap-[clamp(0.6rem,2.4svh,1.5rem)]">
      <Envelope>
        {isLetter ? <LetterPaper text={text} /> : <PhraseCard text={text} />}
      </Envelope>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.9, duration: 0.5 }}
        className="w-[clamp(5rem,16svh,9rem)]"
      >
        <Tomatitos anim="dance" mood="love" className="w-full" />
      </motion.div>

      {stop.link && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 0.5 }}
          className="px-4 text-center text-lg leading-snug text-ink/50 italic"
        >
          {stop.link}
        </motion.p>
      )}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4, duration: 0.5 }}>
        <Button onClick={onBack}>Volver al mapa</Button>
      </motion.div>
    </div>
  );
}

/** Sobre: la solapa se abre, la tarjeta sale hacia arriba y el sobre se va. */
function Envelope({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full">
      {/* El sobre (desaparece cuando la tarjeta ha salido) */}
      <motion.div
        className="pointer-events-none absolute inset-x-6 top-10 z-20 h-44"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 0, y: 70 }}
        transition={{ delay: 0.95, duration: 0.45, ease: "easeIn" }}
        aria-hidden
      >
        <div className="absolute inset-0 rounded-lg border-[3px] border-ink/70 bg-[#f3d9b8]" />
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M0 60 L50 28 L100 60" fill="#ecc9a0" stroke="#3b2a20" strokeOpacity="0.6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* Solapa */}
        <motion.svg
          viewBox="0 0 100 50"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 h-24 w-full"
          style={{ originY: 0 }}
          initial={{ scaleY: 1 }}
          animate={{ scaleY: -1 }}
          transition={{ delay: 0.35, duration: 0.55, ease: "easeInOut" }}
        >
          <path d="M0 0 L50 46 L100 0 Z" fill="#e8bf90" stroke="#3b2a20" strokeOpacity="0.7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </motion.svg>
        {/* Sello de cera con tomatito */}
        <motion.span
          className="absolute top-14 left-1/2 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-tomato text-2xl shadow-md"
          animate={{ opacity: 0, scale: 0.4 }}
          transition={{ delay: 0.15, duration: 0.25 }}
        >
          🍅
        </motion.span>
      </motion.div>

      {/* La tarjeta sale del sobre: sube y se despliega de arriba abajo, sin rebotes ni saltos. */}
      <motion.div
        className="relative z-10 will-change-transform"
        initial={{ opacity: 0, y: 60, scale: 0.94, clipPath: "inset(-10% -10% 100% -10%)" }}
        animate={{ opacity: 1, y: 0, scale: 1, clipPath: "inset(-10% -10% -10% -10%)" }}
        transition={{
          delay: 1.3,
          duration: 1,
          ease: [0.22, 1, 0.36, 1],
          opacity: { delay: 1.3, duration: 0.4 },
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

function PhraseCard({ text }: { text: string }) {
  return (
    <div className="relative mx-auto mt-6 w-[92%] rotate-[-1.5deg] rounded-md bg-paper px-6 pt-8 pb-6 shadow-[0_10px_30px_-12px_rgba(59,42,32,0.5)]">
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-tomato/45 [clip-path:polygon(3%_0,97%_4%,100%_100%,0_94%)]" />
      <p className="font-hand text-[2rem] leading-snug text-ink">{text}</p>
      <p className="mt-3 text-right font-hand text-3xl">🍅</p>
    </div>
  );
}

/** Carta de la cena: papel de carta, más espacio, sin prisas. */
function LetterPaper({ text }: { text: string }) {
  return (
    <div className="relative mx-auto mt-6 w-full rounded-md bg-[#fffdf7] px-6 py-8 shadow-[0_14px_40px_-14px_rgba(59,42,32,0.55)] before:absolute before:inset-y-0 before:left-4 before:w-0.5 before:bg-tomato/30">
      <div className="bg-[repeating-linear-gradient(transparent,transparent_35px,rgba(127,183,216,0.35)_36px)] pl-3">
        {text.split(/\n{2,}/).map((para, i) => (
          <p key={i} className="mb-4 font-hand text-[1.75rem] leading-[36px] whitespace-pre-line text-ink last:mb-0">
            {para}
          </p>
        ))}
      </div>
    </div>
  );
}
