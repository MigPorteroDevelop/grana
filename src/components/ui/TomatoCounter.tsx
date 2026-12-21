"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** Hueco a la izquierda del contador (ahí va «Mis vales»). */
export const COUNTER_SLOT = "counter-slot";

/** Contador 🍅 fijo arriba a la derecha. Sube (o baja) con animación. */
export function TomatoCounter({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const shown = useTransform(mv, (v) => Math.round(v));
  const prev = useRef(value);
  const [delta, setDelta] = useState<{ id: number; n: number } | null>(null);

  useEffect(() => {
    const diff = value - prev.current;
    prev.current = value;
    if (!diff) return;
    const controls = animate(mv, value, { duration: Math.min(1.4, 0.4 + Math.abs(diff) * 0.03), ease: "easeOut" });
    const t = setTimeout(() => setDelta({ id: Date.now(), n: diff }), 0);
    return () => {
      controls.stop();
      clearTimeout(t);
    };
  }, [value, mv]);

  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,calc(50vw-240px+0.75rem))] z-30 flex items-center gap-2">
      <div id={COUNTER_SLOT} />
      <motion.div
        key={delta?.id ?? 0}
        initial={delta ? { scale: 1.25 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 12 }}
        className="flex items-center gap-1 rounded-full border-2 border-white bg-paper px-3 py-1 text-lg font-black text-tomato shadow-md"
      >
        <span aria-hidden>🍅</span>
        <motion.span>{shown}</motion.span>
      </motion.div>
      <AnimatePresence>
        {delta && (
          <motion.span
            key={delta.id}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: 24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            onAnimationComplete={() => setDelta(null)}
            className={`absolute right-2 font-black ${delta.n > 0 ? "text-leaf" : "text-tomato-dark"}`}
          >
            {delta.n > 0 ? `+${delta.n}` : delta.n}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
