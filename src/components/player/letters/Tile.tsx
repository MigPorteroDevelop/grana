"use client";

import { motion } from "framer-motion";

/** Ficha tipo Scrabble con borde de madera. */
export function Tile({
  letter,
  glow = false,
  dim = false,
  className = "",
  fly = false,
}: {
  letter: string | null;
  glow?: boolean;
  dim?: boolean;
  className?: string;
  fly?: boolean;
}) {
  return (
    <motion.div
      initial={fly ? { y: -220, scale: 2.2, rotate: -20, opacity: 0 } : false}
      animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 14 }}
      className={`relative grid aspect-square w-full place-items-center rounded-lg border-[3px] border-[#b07a45] bg-[#f6e3bd] font-hand text-[clamp(1.4rem,7vw,2.1rem)] leading-none font-bold text-ink shadow-[inset_0_-3px_0_rgba(0,0,0,0.12),0_2px_0_#8a5a2b] select-none ${
        dim ? "opacity-60" : ""
      } ${className}`}
    >
      {letter ?? <span className="text-ink/30">?</span>}
      {glow && letter && (
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-md bg-amber-200"
          initial={{ opacity: 0.9 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        />
      )}
    </motion.div>
  );
}
