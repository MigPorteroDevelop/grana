"use client";

import { AnimatePresence, motion } from "framer-motion";

/** Vale con borde troquelado. `children` es el botón de canjear, si toca. */
export function VoucherTicket({
  cost,
  text,
  redeemed,
  tilt,
  children,
}: {
  cost: number;
  text: string;
  redeemed: boolean;
  tilt: number;
  children?: React.ReactNode;
}) {
  return (
    <li
      style={{ rotate: `${tilt}deg` }}
      className="relative flex items-stretch rounded-xl bg-paper shadow-[0_8px_24px_-12px_rgba(59,42,32,0.45)]"
    >
      <div className="flex w-24 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ink/25 py-5">
        <span className="text-3xl font-black text-tomato">{cost}</span>
        <span className="text-2xl">🍅</span>
      </div>
      <span aria-hidden className="absolute -top-2 left-24 size-4 -translate-x-1/2 rounded-full bg-cream" />
      <span aria-hidden className="absolute -bottom-2 left-24 size-4 -translate-x-1/2 rounded-full bg-cream" />
      <div className={`flex flex-1 flex-col items-center gap-3 px-4 pt-5 ${redeemed ? "pb-16" : "justify-center pb-5"}`}>
        <p className="text-center font-hand text-2xl leading-tight font-bold first-letter:uppercase">{text}</p>
        {children}
      </div>
      <AnimatePresence>
        {redeemed && (
          <motion.span
            initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 0.9, rotate: -12 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="pointer-events-none absolute right-5 bottom-3 rounded-lg border-4 border-tomato-dark bg-paper/80 px-3 text-xl font-black text-tomato-dark uppercase"
          >
            Canjeado
          </motion.span>
        )}
      </AnimatePresence>
    </li>
  );
}
