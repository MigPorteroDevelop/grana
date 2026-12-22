"use client";

import { useEffect, useState } from "react";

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
  // Van pegados a la página (no a la pantalla): se repite el grupo por cada pantalla de alto.
  const [pages, setPages] = useState(1);
  useEffect(() => {
    const measure = () => {
      const doc = document.documentElement;
      setPages(Math.min(4, Math.max(1, Math.round(doc.scrollHeight / doc.clientHeight))));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    return () => watch.disconnect();
  }, []);
  const spots = Array.from({ length: pages }, (_, p) =>
    SPOTS.map((s) => ({ left: s.left, top: `${(p * 100 + parseFloat(s.top)) / pages}%` })),
  ).flat();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto max-w-[480px]">
      {spots.map((pos, i) => (
        <span
          key={i}
          data-decor="float"
          className="absolute text-2xl opacity-40 select-none"
          style={pos}
        >
          {/* El vaivén va en un hijo: el padre lo mueve el vigilante de adornos (translate y scale). */}
          <span
            className="anim-float inline-block"
            style={{ animationDuration: `${6 + (i % 6)}s`, animationDelay: `${(i % 6) * 0.7}s` }}
          >
            {icons[i % icons.length]}
          </span>
        </span>
      ))}
    </div>
  );
}
