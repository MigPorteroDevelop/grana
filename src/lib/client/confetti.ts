"use client";

import confetti from "canvas-confetti";

// Explosiones de confeti. Respeta prefers-reduced-motion (menos partículas).

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Un lienzo propio y sin worker: en iPhone, el lienzo por defecto (que dibuja desde un worker)
// a veces se queda tapando toda la pantalla. Además se dibuja a la densidad de la pantalla (retina),
// para que no salga pixelado.
let fireInstance: confetti.CreateTypes | null = null;
let dpr = 1;
function instance() {
  if (fireInstance) return fireInstance;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };
  size();
  window.addEventListener("resize", size);
  fireInstance = confetti.create(canvas, { resize: false, useWorker: false });
  return fireInstance;
}

// Formas de vector, cada una con sus colores. Nada de emojis: la librería los pinta como imagen y,
// en iPhone (Safari y Chrome, el mismo motor), esas imágenes salen estiradas en rayas y bloques blancos.
type Group = { shapes: confetti.Shape[]; colors: string[]; share: number };

const TOMATO = ["#e5432f", "#d63a27", "#ff5a3c"];
let paths: { heart: confetti.Shape; leaf: confetti.Shape } | null = null;
function getPaths() {
  paths ??= {
    heart: confetti.shapeFromPath({ path: "M12 21 C12 21 2 14 2 8 A5 5 0 0 1 12 6 A5 5 0 0 1 22 8 C22 14 12 21 12 21 Z" }),
    leaf: confetti.shapeFromPath({ path: "M2 12 C6 3 18 3 22 12 C18 21 6 21 2 12 Z" }),
  };
  return paths;
}
const tomatoes = (share: number): Group => ({ shapes: ["circle"], colors: TOMATO, share });
const hearts = (share: number): Group => ({ shapes: [getPaths().heart], colors: ["#e5432f", "#ff6f91", "#ff9eb5"], share });
const leaves = (share: number): Group => ({ shapes: [getPaths().leaf], colors: ["#4f9a3a", "#6cbf4f"], share });
const stars = (share: number): Group => ({ shapes: ["star"], colors: ["#f6c445", "#ffd96a"], share });

function fire(opts: confetti.Options, groups: Group[]) {
  const scale = reduced() ? 0.25 : 1;
  const run = instance();
  const total = groups.reduce((n, g) => n + g.share, 0);
  for (const g of groups) {
    // El lienzo va a la densidad de la pantalla: tamaño, velocidad y gravedad, en la misma proporción.
    run({
      disableForReducedMotion: false,
      ...opts,
      shapes: g.shapes,
      colors: g.colors,
      scalar: (opts.scalar ?? 1) * dpr,
      startVelocity: (opts.startVelocity ?? 45) * dpr,
      gravity: (opts.gravity ?? 1) * dpr,
      particleCount: Math.max(2, Math.round(((opts.particleCount ?? 60) * g.share * scale) / total)),
    });
  }
}

/** Acierto pequeño (una letra, un reto). */
export function popSmall(origin = { x: 0.5, y: 0.5 }) {
  fire({ particleCount: 30, spread: 70, startVelocity: 30, origin, scalar: 1.2 }, [tomatoes(2), hearts(1)]);
}

/** Corazones (bloqueo superado). */
export function popHearts() {
  fire({ particleCount: 70, spread: 100, origin: { x: 0.5, y: 0.45 }, scalar: 1.6 }, [hearts(1)]);
}

/** Gran celebración (anagrama, revelación). Los extras (granadas) se pasan desde fuera. */
export function bigCelebration(extra: confetti.Shape[] = []) {
  const groups = [tomatoes(3), hearts(2), leaves(1), stars(1), ...(extra.length ? [{ shapes: extra, colors: ["#c0263a", "#a51d32"], share: 2 }] : [])];
  fire({ particleCount: 90, spread: 120, origin: { x: 0.5, y: 0.4 }, scalar: 1.5 }, groups);
  if (reduced()) return;
  setTimeout(() => fire({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, scalar: 1.4 }, groups), 250);
  setTimeout(() => fire({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, scalar: 1.4 }, groups), 400);
}

export { confetti };
