import { Skyline } from "../Skyline";

// Plano de Granada ilustrado y simplificado, de fondo del mapa: la Alhambra en su colina,
// el Darro serpenteando, las casitas blancas del Albaicín, cipreses y colinas.
// Solo existe después de la revelación (este archivo va en el trozo de JS del viaje).
export function MapBackdrop() {
  return (
    <div aria-hidden data-bg className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      {/* Papel del plano */}
      <div className="absolute inset-0 bg-[#f7ecd7]/70" />

      {/* Colinas y río: se estiran con el alto del mapa */}
      <svg viewBox="0 0 100 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 0 L0 90 C 14 80, 22 60, 18 40 C 15 22, 8 10, 0 0 Z" fill="#4f9a3a" opacity="0.12" />
        <path d="M100 30 L100 150 C 86 140, 78 110, 84 80 C 88 60, 95 42, 100 30 Z" fill="#c2693d" opacity="0.12" />
        <path d="M0 170 L0 270 C 12 255, 20 230, 14 205 C 10 188, 5 178, 0 170 Z" fill="#4f9a3a" opacity="0.1" />
        <path d="M100 200 L100 300 L70 300 C 78 280, 86 240, 100 200 Z" fill="#4f9a3a" opacity="0.1" />
        {/* El Darro */}
        <path
          data-line
          d="M108 18 C 80 40, 96 70, 66 92 S 22 120, 40 160 S 84 200, 58 240 S 10 270, -8 300"
          fill="none"
          stroke="#7fb7d8"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.35"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M108 18 C 80 40, 96 70, 66 92 S 22 120, 40 160 S 84 200, 58 240 S 10 270, -8 300"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeDasharray="3 6"
          opacity="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* La Alhambra arriba, en su colina */}
      <div data-solid className="absolute top-3 right-0 w-40">
        <Skyline className="block w-full text-terracotta opacity-25" />
      </div>

      {/* Casitas del Albaicín */}
      <div data-decor className="absolute top-[38%] left-2 flex flex-wrap gap-0.5 opacity-30" style={{ width: 44 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="block h-3 w-3.5 rounded-[2px] border border-ink/40 bg-white" style={{ marginTop: i % 3 }} />
        ))}
      </div>

      {/* Cipreses sueltos */}
      {[
        ["8%", "22%"],
        ["90%", "48%"],
        ["6%", "66%"],
        ["88%", "82%"],
      ].map(([left, top]) => (
        <span key={left + top} data-decor className="absolute block h-8 w-3 text-leaf opacity-30" style={{ left, top }}>
          <svg viewBox="0 0 10 30" className="h-full w-full">
            <path fill="currentColor" d="M5 30 C 1 20, 2 6, 5 0 C 8 6, 9 20, 5 30 Z" />
          </svg>
        </span>
      ))}

      {/* Rosa de los vientos */}
      <span data-decor className="absolute right-3 bottom-3 block h-12 w-12 text-ink opacity-25">
      <svg viewBox="0 0 40 40" className="h-full w-full">
        <path d="M20 2 L24 20 L20 38 L16 20 Z" fill="currentColor" />
        <path d="M2 20 L20 16 L38 20 L20 24 Z" fill="currentColor" opacity="0.5" />
        <text x="20" y="9" textAnchor="middle" fontSize="7" fill="#fffaf0" fontWeight="bold">
          N
        </text>
      </svg>
      </span>
    </div>
  );
}
