"use client";

import { animate, motion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Countdown } from "@/components/ui/Countdown";
import { Polaroid } from "@/components/ui/Polaroid";
import { HandTitle, Paper } from "@/components/ui/primitives";
import type { StopView, TripState } from "../types";
import { Chest } from "./Chest";
import { MapBackdrop } from "./MapBackdrop";

// Pantalla 6 · Mapa de progreso (sección 8.4).
// Camino a rotulador que serpentea de arriba abajo sobre el plano; paradas en tres tramos
// (Viernes, Sábado, Domingo); los tomatitos caminan hasta la parada activa.

type Row = { kind: "start" } | { kind: "day"; label: string } | { kind: "stop"; stop: StopView; wiggle: number } | { kind: "chest" };

const rowKey = (r: Exclude<Row, { kind: "day" }>) => (r.kind === "stop" ? `s${r.stop.n}` : r.kind);

// Dónde estaban los tomatitos la última vez que se pintó el mapa (para que caminen).
let lastSpot: string | null = null;

export const inProgress = (s: StopView) => s.status === "active" || s.status === "unlocked";

function buildRows(stops: StopView[]): Row[] {
  const rows: Row[] = [{ kind: "start" }];
  let day = "";
  stops.forEach((s, i) => {
    if (s.dayLabel !== day) {
      day = s.dayLabel;
      rows.push({ kind: "day", label: day });
    }
    rows.push({ kind: "stop", stop: s, wiggle: i % 2 ? 18 : -18 });
  });
  rows.push({ kind: "chest" });
  return rows;
}

/** Dónde se colocan los tomatitos: en la parada en curso, si no en el cofre (si ya está
 *  listo), si no en la última superada, si no en la salida. */
function currentSpot({ stops, chest }: TripState): string {
  const live = stops.find(inProgress);
  if (live) return `s${live.n}`;
  if (chest !== "locked") return "chest";
  const done = stops.filter((s) => s.status === "completed");
  return done.length ? `s${done[done.length - 1].n}` : "start";
}

export function TripMap({
  state,
  onOpen,
  onChest,
  onTicket,
  onSuitcase,
}: {
  state: TripState;
  onOpen: (n: number) => void;
  onChest: () => void;
  onTicket: () => void;
  onSuitcase: () => void;
}) {
  const stops = state.stops;
  const rows = buildRows(stops);
  const waiting = stops.every((s) => s.status === "locked");
  const target = currentSpot(state);
  const anyLive = stops.some(inProgress) || state.chest === "ready";

  // Los tomatitos aparecen donde estaban y caminan hasta su sitio nuevo.
  const [spot, setSpot] = useState(() => lastSpot ?? target);
  useEffect(() => {
    lastSpot = target;
    if (spot === target) return;
    const t = setTimeout(() => setSpot(target), 500);
    return () => clearTimeout(t);
  }, [spot, target]);

  // ── Camino: se mide dónde han quedado los círculos y se traza por ellos ──
  const box = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const [path, setPath] = useState<{ w: number; h: number; done: string; rest: string } | null>(null);
  // Al entrar, el camino se va dibujando y la pantalla baja despacio con él hasta donde estamos.
  const [drawSecs, setDrawSecs] = useState(0.9);
  const intro = useRef(false);

  const nodeRef = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) nodes.current.set(key, el);
      else nodes.current.delete(key);
    },
    [],
  );

  const keys = rows.flatMap((r) => (r.kind === "day" ? [] : [rowKey(r)]));
  const keysSig = keys.join(",");

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const pts = keysSig.split(",").map((k) => {
        const r = nodes.current.get(k)?.getBoundingClientRect();
        return r ? { k, x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top } : null;
      });
      if (pts.some((p) => !p)) return;
      const ps = pts as { k: string; x: number; y: number }[];
      const seg = (from: number, to: number) => {
        if (to <= from) return "";
        let d = `M ${ps[from].x} ${ps[from].y}`;
        for (let i = from + 1; i <= to; i++) {
          const a = ps[i - 1];
          const c = ps[i];
          const dy = (c.y - a.y) / 2;
          d += ` C ${a.x} ${a.y + dy}, ${c.x} ${c.y - dy}, ${c.x} ${c.y}`;
        }
        return d;
      };
      const at = Math.max(0, ps.findIndex((p) => p.k === target));
      setPath({ w: b.width, h: b.height, done: seg(0, at), rest: seg(at, ps.length - 1) });

      if (!intro.current) {
        intro.current = true;
        // El destino se recalcula en cada fotograma: las fotos de las polaroids cargan
        // después y alargan el mapa, y si no se quedaría a mitad. El cofre, hasta el final.
        const dest = () => {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          if (target === "chest") return Math.max(0, max);
          const r = nodes.current.get(target)?.getBoundingClientRect();
          if (!r) return 0;
          return Math.max(0, Math.min(max, r.top + r.height / 2 + window.scrollY - window.innerHeight * 0.55));
        };
        const to = Math.max(0, ps[at].y + b.top + window.scrollY - window.innerHeight * 0.55);
        if (to > 40) {
          const secs = Math.min(4, Math.max(1.5, to / 220));
          setDrawSecs(secs);
          window.scrollTo({ top: 0 });
          let took = false;
          const anim = animate(0, 1, {
            duration: secs,
            ease: "easeInOut",
            onUpdate: (p) => window.scrollTo({ top: dest() * p }),
          });
          // Si algo crece justo después de llegar (una foto que tarda), se recoloca.
          const settle = new ResizeObserver(() => {
            if (!took && anim.time >= secs) window.scrollTo({ top: dest(), behavior: "smooth" });
          });
          settle.observe(document.body);
          setTimeout(() => settle.disconnect(), secs * 1000 + 4000);
          // Si ella toca o desliza, se para y manda ella.
          const stop = () => {
            took = true;
            anim.stop();
            settle.disconnect();
          };
          window.addEventListener("touchstart", stop, { once: true, passive: true });
          window.addEventListener("wheel", stop, { once: true, passive: true });
        }
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [keysSig, target]);

  return (
    <main className="relative flex min-h-dvh flex-col gap-5 px-4 pt-16 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <HandTitle className="self-start">Nuestra ruta</HandTitle>

      {/* Hasta el viernes (sección 3.7) */}
      {waiting && (
        <Paper tape={2} tilt={-1} className="flex flex-col gap-3">
          <p className="text-center font-hand text-2xl font-bold">{state.waitingText}</p>
          <Countdown target={state.revelation.countdown.target} doneText={state.revelation.countdown.done} size="small" />
          <div className="mt-1 flex justify-center gap-4">
            <IconButton icon="🎫" label="Billete" onClick={onTicket} />
            <IconButton icon="🧳" label="Maleta" onClick={onSuitcase} />
          </div>
        </Paper>
      )}

      <div ref={box} className="relative px-1 pt-4 pb-1">
        <MapBackdrop />
        <MarginDoodles />

        {path && (
          <svg aria-hidden data-bg className="pointer-events-none absolute inset-0" width={path.w} height={path.h}>
            <path data-line d={path.rest} fill="none" stroke="#e5432f" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" opacity="0.45" />
            <path
              d={path.done}
              pathLength={1}
              fill="none"
              stroke="#e5432f"
              strokeWidth="4"
              strokeLinecap="round"
              className="anim-draw"
              style={{ "--draw": `${drawSecs}s` } as React.CSSProperties}
            />
          </svg>
        )}

        <div className="relative flex flex-col">
          {rows.map((row) => {
            if (row.kind === "day")
              return (
                <div key={`d-${row.label}`} className="relative z-10 my-1 flex justify-center">
                  <span className="-rotate-3 rounded-lg border-2 border-white bg-paper px-3 py-0.5 font-hand text-2xl font-bold text-tomato shadow-md">
                    {row.label}
                  </span>
                </div>
              );

            const key = rowKey(row);
            const here = spot === key;
            return (
              <div key={key} className="relative grid min-h-28 grid-cols-[1fr_4.5rem_1fr] items-center gap-1">
                {/* Izquierda: los tomatitos (y, entre paradas, el último texto de enlace) */}
                <div
                  className="flex min-h-full flex-col items-center justify-center gap-1"
                  style={{ paddingRight: row.kind === "stop" ? Math.max(0, -row.wiggle) : 0 }}
                >
                  {here && (
                    <Walkers anim={anyLive ? "bounce" : "idle"} />
                  )}
                  {here && !anyLive && state.lastLink && spot === target && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="relative z-10 rounded-lg bg-paper/90 px-2 py-1 text-center text-sm leading-snug text-ink/55 italic shadow-sm"
                    >
                      {state.lastLink}
                    </motion.p>
                  )}
                </div>

                {/* Centro: el círculo de la parada sobre el camino */}
                {row.kind === "start" ? (
                  <span ref={nodeRef("start")} className="z-10 mx-auto size-4 rounded-full border-[3px] border-white bg-tomato shadow" />
                ) : row.kind === "chest" ? (
                  <ChestNode chest={state.chest} nodeRef={nodeRef("chest")} onOpen={onChest} />
                ) : (
                  <div className="z-10 flex justify-center" style={{ transform: `translateX(${row.wiggle}px)` }}>
                    <StopNode
                      stop={row.stop}
                      nodeRef={nodeRef(key)}
                      onOpen={() => onOpen(row.stop.n)}
                    />
                  </div>
                )}

                {/* Derecha: nombre o «???» */}
                <div className="z-10 flex flex-col items-start pl-4">
                  {/* Del color del plano, para que el río no pase por detrás de las letras */}
                  {row.kind === "stop" && (
                    <div className="rounded-lg bg-[#f8eedb]">
                      <StopLabel stop={row.stop} />
                    </div>
                  )}
                  {row.kind === "chest" && state.chest === "ready" && <HereLabel />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

/** El cofre del final: cerrado con candado, brillando cuando Miguel lo abre, y abierto para siempre. */
function ChestNode({
  chest,
  nodeRef,
  onOpen,
}: {
  chest: TripState["chest"];
  nodeRef: (el: HTMLElement | null) => void;
  onOpen: () => void;
}) {
  return (
    <button
      ref={nodeRef}
      type="button"
      disabled={chest === "locked"}
      onClick={onOpen}
      aria-label="Cofre"
      className="relative z-10 mx-auto grid size-18 place-items-center disabled:cursor-default"
    >
      <Chest open={chest === "open"} glow={chest === "ready"} className="w-16 overflow-visible" />
      {chest === "locked" && <span className="absolute right-0 bottom-0 text-2xl drop-shadow">🔒</span>}
    </button>
  );
}

function StopNode({
  stop,
  nodeRef,
  onOpen,
}: {
  stop: StopView;
  nodeRef: (el: HTMLElement | null) => void;
  onOpen: () => void;
}) {
  const live = inProgress(stop);
  const done = stop.status === "completed";
  const tappable = live || done;

  return (
    <motion.button
      ref={nodeRef}
      type="button"
      disabled={!tappable}
      onClick={onOpen}
      whileTap={tappable ? { scale: 0.92 } : undefined}
      aria-label={live ? "¡Aquí!" : done ? stop.name : "???"}
      className={`relative grid size-16 place-items-center rounded-full border-[3px] text-3xl shadow-md disabled:cursor-default ${live ? "anim-pulse" : ""} ${
        done ? "border-leaf bg-white" : live ? "border-white bg-tomato shadow-tomato/40" : "border-white bg-[#cfc6b8]"
      }`}
    >
      <span className={live || done ? "" : "text-2xl grayscale"}>{live || done ? (stop.icon ?? "❓") : "🔒"}</span>
      {done && (
        <span className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full border-2 border-white bg-leaf text-sm font-black text-white">
          ✓
        </span>
      )}
    </motion.button>
  );
}

// Dónde estaban dibujados los tomatitos (en la página), para que caminen desde ahí.
let lastWalkers: { x: number; y: number } | null = null;

/** Los tomatitos sobre el camino. Al cambiar de parada se pintan en la nueva y se deslizan desde
 *  la vieja con una animación del navegador (Web Animations, en la tarjeta gráfica): no se para
 *  aunque la página esté ocupada midiendo o bajando. */
function Walkers({ anim }: { anim: "bounce" | "idle" }) {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const where = () => {
      const r = node.getBoundingClientRect();
      return { x: r.left + window.scrollX, y: r.top + window.scrollY };
    };
    const now = where();
    const from = lastWalkers;
    lastWalkers = now;
    // Al irse se apunta dónde estaban justo entonces (el mapa puede haberse movido mientras tanto).
    const leave = () => {
      if (node.isConnected) lastWalkers = where();
    };
    if (!from) return leave;
    const dx = from.x - now.x;
    const dy = from.y - now.y;
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return leave;
    const secs = Math.min(1.6, Math.max(0.8, Math.hypot(dx, dy) / 260));
    // Sin cancelarla al desmontar: si el nodo desaparece, se va con él.
    node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], {
      duration: secs * 1000,
      easing: "cubic-bezier(0.45, 0, 0.25, 1)",
    });
    return leave;
  }, []);
  return (
    <div ref={el} className="w-24 will-change-transform">
      <Tomatitos anim={anim} className="w-full" />
    </div>
  );
}

function HereLabel() {
  return (
    <span className="anim-wobble font-hand text-3xl font-bold text-tomato">¡Aquí!</span>
  );
}

function StopLabel({ stop }: { stop: StopView }) {
  const done = stop.status === "completed";
  if (inProgress(stop)) return <HereLabel />;
  if (done)
    return (
      <span className="flex flex-col items-start gap-1">
        <span className="font-hand text-2xl leading-none font-bold text-ink/80">{stop.name}</span>
        {stop.photo && <Polaroid photo={stop.photo} tilt={stop.n % 2 ? 4 : -4} className="w-16" />}
      </span>
    );
  return <span className="font-hand text-2xl font-bold text-ink/35">???</span>;
}

function MarginDoodles() {
  const items: [string, string, string, number][] = [
    ["☁️", "2%", "4%", -6],
    ["⭐", "92%", "14%", 12],
    ["🏍️", "86%", "36%", -8],
    ["❤️", "4%", "52%", 10],
    ["☁️", "88%", "62%", 4],
    ["⭐", "6%", "78%", -10],
    ["❤️", "90%", "92%", 8],
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {items.map(([icon, left, top, rot], i) => (
        <span key={i} data-decor className="absolute text-xl opacity-40" style={{ left, top, rotate: `${rot}deg` }}>
          {icon}
        </span>
      ))}
    </div>
  );
}

function IconButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-14 flex-col items-center rounded-2xl px-4 py-1 active:scale-95">
      <span className="text-3xl">{icon}</span>
      <span className="text-xs font-bold text-ink/60">{label}</span>
    </button>
  );
}
