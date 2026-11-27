"use client";

import { motion } from "framer-motion";

// Regalo grande con lazo rojo y candado dorado. `open` abre el candado y desata el lazo.
export function GiftLock({ open, shakeKey }: { open: boolean; shakeKey: number }) {
  const INK = "#3b2a20";
  return (
    <svg viewBox="0 0 220 200" className="w-full" aria-hidden>
      {/* Caja */}
      <rect x="35" y="88" width="150" height="100" rx="8" fill="#fffaf0" stroke={INK} strokeWidth="3" />
      <rect x="27" y="70" width="166" height="26" rx="6" fill="#fffaf0" stroke={INK} strokeWidth="3" />
      {/* Cinta */}
      <rect x="100" y="70" width="20" height="118" fill="#e5432f" stroke={INK} strokeWidth="2.5" />
      {/* Lazo */}
      <motion.g
        style={{ originX: "110px", originY: "70px" }}
        animate={open ? { scaleX: [1, 1.6, 0], opacity: [1, 1, 0], y: [0, -8, -20] } : { scaleX: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        fill="#e5432f"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      >
        <path d="M110 70 C 80 30, 55 50, 70 66 C 80 76, 100 72, 110 70 Z" />
        <path d="M110 70 C 140 30, 165 50, 150 66 C 140 76, 120 72, 110 70 Z" />
        <path d="M104 72 L 92 100 L 102 96 L 106 106 Z" />
        <path d="M116 72 L 128 100 L 118 96 L 114 106 Z" />
        <circle cx="110" cy="70" r="8" />
      </motion.g>
      {/* Candado */}
      <motion.g
        key={shakeKey}
        style={{ originX: "110px", originY: "128px" }}
        animate={shakeKey ? { rotate: [0, -14, 12, -9, 6, 0] } : undefined}
        transition={{ duration: 0.5 }}
      >
        <motion.path
          d="M96 128 V116 a14 14 0 0 1 28 0 V128"
          fill="none"
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
          animate={open ? { y: -14, rotate: 25, x: 8 } : { y: 0, rotate: 0, x: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 12 }}
        />
        <path
          d="M96 128 V116 a14 14 0 0 1 28 0 V128"
          fill="none"
          stroke="#f6c445"
          strokeWidth="3"
          strokeLinecap="round"
          opacity={open ? 0 : 1}
        />
        <rect x="88" y="126" width="44" height="34" rx="6" fill="#f6c445" stroke={INK} strokeWidth="3" />
        <circle cx="110" cy="140" r="4" fill={INK} />
        <path d="M110 142 V150" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}
