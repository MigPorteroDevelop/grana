"use client";

import { motion, useReducedMotion } from "framer-motion";

// Iconos que flotan despacio por los bordes. Antes de la revelación SOLO adornos permitidos
// (sección 2.8): tomatitos, corazones, estrellas, motos, avioncitos, regalos y lazos.
export const PRE_REVEAL_ICONS = ["🍅", "❤️", "⭐", "🏍️", "✈️", "🎁", "🎀"];

const SPOTS = [
  { left: "4%", top: "14%" },
  { left: "88%", top: "22%" },
  { left: "6%", top: "48%" },
  { left: "90%", top: "58%" },
  { left: "8%", top: "82%" },
  { left: "86%", top: "88%" },
];

export function FloatingDecor({ icons = PRE_REVEAL_ICONS }: { icons?: string[] }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 mx-auto max-w-[480px] overflow-hidden">
      {SPOTS.map((pos, i) => (
        <motion.span
          key={i}
          className="absolute text-2xl opacity-40 select-none"
          style={pos}
          animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.7 }}
        >
          {icons[i % icons.length]}
        </motion.span>
      ))}
    </div>
  );
}
