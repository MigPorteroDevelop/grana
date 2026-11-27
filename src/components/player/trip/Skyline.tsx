// Silueta de la fortaleza sobre la colina, con cipreses. Solo se carga tras la revelación.
export function Skyline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 120" className={className} aria-hidden preserveAspectRatio="xMidYMax meet">
      <path
        fill="currentColor"
        d="M0 120 L0 96 C 60 84, 110 80, 150 82 L150 70 L158 70 L158 64 L164 64 L164 70 L172 70 L172 58 L178 58 L178 52 L184 52 L184 58 L190 58
           L190 40 L196 40 L196 36 L200 36 L200 40 L206 40 L206 36 L210 36 L210 40 L216 40 L216 36 L220 36 L220 40 L226 40 L226 66
           L238 66 L238 60 L244 60 L244 66 L256 66 L256 54 L262 54 L262 50 L266 50 L266 54 L272 54 L272 68 L292 68 L292 62 L298 62 L298 68
           L310 68 L310 72 C 340 76, 370 84, 400 92 L400 120 Z"
      />
      {[
        [120, 84],
        [132, 82],
        [326, 74],
        [340, 78],
        [352, 80],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} fill="currentColor" d={`M${x} ${y} C ${x - 4} ${y - 10}, ${x - 2} ${y - 26}, ${x} ${y - 32} C ${x + 2} ${y - 26}, ${x + 4} ${y - 10}, ${x} ${y} Z`} />
      ))}
    </svg>
  );
}
