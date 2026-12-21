"use client";

import { motion } from "framer-motion";

/** Cofre del final del camino (el cierre). Brilla cuando Miguel lo abre desde el panel. */
export function Chest({ open = false, glow = false, className = "" }: { open?: boolean; glow?: boolean; className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 64 56"
      className={className}
      aria-hidden
      animate={glow ? { filter: ["drop-shadow(0 0 0px #f6c445)", "drop-shadow(0 0 10px #f6c445)", "drop-shadow(0 0 0px #f6c445)"] } : undefined}
      transition={glow ? { duration: 1.6, repeat: Infinity } : undefined}
    >
      {/* Cuerpo */}
      <rect x="6" y="24" width="52" height="28" rx="4" fill="#a8643a" stroke="#3b2a20" strokeWidth="3" />
      <rect x="6" y="34" width="52" height="5" fill="#f6c445" stroke="#3b2a20" strokeWidth="2" />
      {/* Tapa */}
      <motion.g
        style={{ originX: "6px", originY: "24px" }}
        animate={{ rotate: open ? -35 : 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
      >
        <path d="M6 24 C 6 8, 58 8, 58 24 Z" fill="#c2793f" stroke="#3b2a20" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 22 C 15 13, 49 13, 50 22" fill="none" stroke="#f6c445" strokeWidth="3" />
      </motion.g>
      {/* Cerradura */}
      <rect x="27" y="30" width="10" height="12" rx="2" fill="#f6c445" stroke="#3b2a20" strokeWidth="2" />
      <circle cx="32" cy="35" r="1.8" fill="#3b2a20" />
    </motion.svg>
  );
}
