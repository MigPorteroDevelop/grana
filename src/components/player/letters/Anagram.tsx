"use client";

import {
  DndContext,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { Shake, type ShakeHandle } from "@/components/ui/primitives";
import { bigCelebration } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { ResultMessage } from "./ResultMessage";
import { Tile } from "./Tile";

type TileDef = { id: string; letter: string };
type Pos = Record<string, number | null>; // id → casilla (null = en el montón)

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function DraggableTile({ tile, onTap, lit }: { tile: TileDef; onTap: () => void; lit: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: tile.id });
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onTap}
      style={{ transform: CSS.Translate.toString(transform), zIndex: isDragging ? 20 : undefined }}
      className={`w-full touch-none ${isDragging ? "scale-110 drop-shadow-xl" : ""}`}
      {...listeners}
      {...attributes}
    >
      <Tile letter={tile.letter} className={lit ? "!bg-amber-200 ring-4 ring-amber-300" : ""} />
    </button>
  );
}

function Slot({ index, children }: { index: number; children?: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot-${index}` });
  return (
    <div
      ref={setNodeRef}
      className={`grid aspect-square w-full place-items-center rounded-lg border-2 border-dashed ${
        isOver ? "border-tomato bg-tomato/10" : "border-ink/25 bg-white/50"
      }`}
    >
      {children}
    </div>
  );
}

function Pool({ children }: { children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: "pool" });
  return (
    <div
      ref={setNodeRef}
      className={`grid min-h-24 grid-cols-4 gap-2 rounded-2xl p-3 ${isOver ? "bg-tomato/10" : "bg-paper/70"}`}
    >
      {children}
    </div>
  );
}

/** Anagrama: arrastrar las 8 fichas a las 8 casillas (sección 3.3). */
export function Anagram({ letters, ready }: { letters: string[]; ready: string }) {
  const { act } = usePlayer();
  // Se sueltan y se mezclan en el montón; el cliente no conoce la palabra.
  const [tiles] = useState<TileDef[]>(() => shuffle(letters.map((letter, i) => ({ id: `t${i}`, letter }))));
  const [pos, setPos] = useState<Pos>(() => Object.fromEntries(tiles.map((t) => [t.id, null])));
  const [msg, setMsg] = useState<{ ok: boolean; title?: string; text: string } | null>(null);
  const [lit, setLit] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const lastTried = useRef("");
  const solved = useRef(false);
  const shake = useRef<ShakeHandle>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 60, tolerance: 8 } }),
  );

  const slots: (TileDef | null)[] = Array.from({ length: letters.length }, (_, i) =>
    tiles.find((t) => pos[t.id] === i) ?? null,
  );
  const pool = tiles.filter((t) => pos[t.id] === null);

  function place(next: Pos) {
    setPos(next);
    const arranged = Array.from({ length: letters.length }, (_, i) => tiles.find((t) => next[t.id] === i));
    if (arranged.some((t) => !t)) return;
    const word = arranged.map((t) => t!.letter);
    const key = word.join("");
    if (key === lastTried.current) return;
    lastTried.current = key;
    check(word);
  }

  async function check(word: string[]) {
    if (solved.current) return;
    try {
      const { result, apply } = await act<{ correct: boolean; title?: string; text: string }>(
        { action: "anagram", letters: word },
        { defer: true },
      );
      setAttempt((a) => a + 1);
      if (!result.correct) {
        apply();
        setMsg({ ok: false, text: result.text });
        shake.current?.shake(); // tiemblan y se quedan donde estaban
        return;
      }
      solved.current = true;
      // Se iluminan una a una, confeti y texto; luego la revelación.
      for (let i = 1; i <= word.length; i++) setTimeout(() => setLit(i), i * 140);
      setTimeout(() => {
        bigCelebration();
        setMsg({ ok: true, title: result.title, text: result.text });
      }, word.length * 140 + 150);
      setTimeout(apply, word.length * 140 + 4200);
    } catch {
      lastTried.current = "";
      shake.current?.shake();
    }
  }

  function onDragEnd(e: DragEndEvent) {
    if (solved.current || !e.over) return;
    const id = String(e.active.id);
    const from = pos[id];
    const target = String(e.over.id);
    const next = { ...pos };
    if (target === "pool") next[id] = null;
    else {
      const to = Number(target.replace("slot-", ""));
      if (to === from) return;
      const occupant = tiles.find((t) => pos[t.id] === to);
      next[id] = to;
      if (occupant) next[occupant.id] = from; // intercambio
    }
    place(next);
  }

  function tap(id: string) {
    if (solved.current) return;
    const next = { ...pos };
    if (pos[id] === null) {
      const free = slots.findIndex((s) => !s);
      if (free === -1) return;
      next[id] = free;
    } else next[id] = null;
    place(next);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center font-hand text-2xl font-bold">{ready}</p>
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <Shake ref={shake}>
          <div className="grid grid-cols-8 gap-1">
            {slots.map((t, i) => (
              <Slot key={i} index={i}>
                {t && <DraggableTile tile={t} onTap={() => tap(t.id)} lit={i < lit} />}
              </Slot>
            ))}
          </div>
        </Shake>
        <Pool>
          {pool.map((t) => (
            <motion.div key={t.id} layout initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>
              <DraggableTile tile={t} onTap={() => tap(t.id)} lit={false} />
            </motion.div>
          ))}
        </Pool>
      </DndContext>
      <AnimatePresence mode="wait">
        {msg && (
          <ResultMessage key={attempt} ok={msg.ok} title={msg.title} text={msg.text} />
        )}
      </AnimatePresence>
    </div>
  );
}
