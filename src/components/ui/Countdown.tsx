"use client";

import { useEffect, useState } from "react";

function parts(targetMs: number, now: number) {
  const s = Math.max(0, Math.floor((targetMs - now) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, done: s === 0 };
}

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return now;
}

const LABELS = ["días", "horas", "minutos", "segundos"];

/** Cuenta atrás en directo. `target` lleva su zona horaria (Europe/Madrid, +01:00 en enero). */
export function Countdown({ target, doneText, size = "big" }: { target: string; doneText: string; size?: "big" | "small" }) {
  const now = useNow();
  if (now === null) return <div className={size === "big" ? "h-24" : "h-10"} />;
  const p = parts(new Date(target).getTime(), now);

  if (p.done) {
    return (
      <p className={`text-center font-hand font-bold text-tomato ${size === "big" ? "text-3xl" : "text-xl"}`}>{doneText}</p>
    );
  }

  const values = [p.d, p.h, p.m, p.s];
  if (size === "small") {
    return (
      <p className="text-center font-bold text-ink/80 tabular-nums">
        ⏳ {p.d} d · {String(p.h).padStart(2, "0")} h · {String(p.m).padStart(2, "0")} min · {String(p.s).padStart(2, "0")} s
      </p>
    );
  }
  return (
    <div className="flex justify-center gap-2">
      {values.map((v, i) => (
        <div key={LABELS[i]} className="flex w-[4.6rem] flex-col items-center">
          <div className="relative w-full overflow-hidden rounded-lg bg-white shadow-md">
            <div className="h-3 bg-tomato" />
            <p className="py-2 text-center text-3xl font-black text-ink tabular-nums">
              {i === 0 ? v : String(v).padStart(2, "0")}
            </p>
          </div>
          <p className="mt-1 text-xs font-bold text-ink/60">{LABELS[i]}</p>
        </div>
      ))}
    </div>
  );
}
