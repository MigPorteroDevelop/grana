"use client";

import { motion } from "framer-motion";

/** Mensaje de acierto/fallo. En el acierto, titular grande arriba y el resto debajo. */
export function ResultMessage({ ok, title, text }: { ok: boolean; title?: string; text: string }) {
  if (!ok) {
    return (
      <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center font-hand text-2xl font-bold text-ink/80">
        {text}
      </motion.p>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 14 }}
      className="flex flex-col items-center gap-2 text-center font-hand font-bold"
    >
      {title && <p className="text-5xl leading-none text-tomato">{title}</p>}
      <p className={title ? "text-2xl leading-snug text-ink/80" : "text-3xl text-tomato"}>{text}</p>
    </motion.div>
  );
}
