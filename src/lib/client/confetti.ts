"use client";

import confetti from "canvas-confetti";

// Explosiones de confeti. Respeta prefers-reduced-motion (menos partículas).

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLORS = ["#e5432f", "#ff7a5c", "#4f9a3a", "#f6c445", "#ffffff"];

let shapes: { tomato: confetti.Shape; heart: confetti.Shape; leaf: confetti.Shape; star: confetti.Shape } | null =
  null;
function getShapes() {
  shapes ??= {
    tomato: confetti.shapeFromText({ text: "🍅", scalar: 2 }),
    heart: confetti.shapeFromText({ text: "❤️", scalar: 2 }),
    leaf: confetti.shapeFromText({ text: "🌿", scalar: 2 }),
    star: confetti.shapeFromText({ text: "⭐", scalar: 2 }),
  };
  return shapes;
}

function fire(opts: confetti.Options) {
  const scale = reduced() ? 0.25 : 1;
  confetti({
    disableForReducedMotion: false,
    colors: COLORS,
    ...opts,
    particleCount: Math.max(4, Math.round((opts.particleCount ?? 60) * scale)),
  });
}

/** Acierto pequeño (una letra, un reto). */
export function popSmall(origin = { x: 0.5, y: 0.5 }) {
  const s = getShapes();
  fire({ particleCount: 30, spread: 70, startVelocity: 30, origin, scalar: 1.2, shapes: [s.tomato, s.heart, "circle"] });
}

/** Corazones (bloqueo superado). */
export function popHearts() {
  const s = getShapes();
  fire({ particleCount: 70, spread: 100, origin: { x: 0.5, y: 0.45 }, scalar: 1.6, shapes: [s.heart] });
}

/** Gran celebración (anagrama, revelación). Los extras se pasan desde fuera. */
export function bigCelebration(extra: confetti.Shape[] = []) {
  const s = getShapes();
  const shapesList = [s.tomato, s.heart, s.leaf, s.star, ...extra];
  fire({ particleCount: 90, spread: 120, origin: { x: 0.5, y: 0.4 }, scalar: 1.5, shapes: shapesList });
  if (reduced()) return;
  setTimeout(() => fire({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, scalar: 1.4, shapes: shapesList }), 250);
  setTimeout(() => fire({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, scalar: 1.4, shapes: shapesList }), 400);
}

export { confetti };
