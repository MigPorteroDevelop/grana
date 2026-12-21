"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { AnswerArea, AnswerInput, Button, Paper } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import type { StopView } from "../types";

// Estado 3: texto de bienvenida y retos como tarjetas de misión.

type Challenge = NonNullable<StopView["challenges"]>[number];

export function UnlockedStage({ stop, onClaim, claiming }: { stop: StopView; onClaim: () => void; claiming: boolean }) {
  const challenges = stop.challenges ?? [];
  const dinner = stop.variant === "dinner";

  return (
    <div className="flex flex-col gap-6">
      <ScreenText stop={stop} />

      {challenges.map((c, i) => (
        <MissionCard
          key={c.id}
          n={stop.n}
          c={c}
          tilt={i % 2 ? 1.2 : -1.2}
          locked={!!c.requires && !challenges.find((x) => x.id === c.requires)?.done}
          plain={dinner}
        />
      ))}

      {/* Cena: tras la foto, el aviso; cuando Miguel abre la carta, el botón */}
      <AnimatePresence>
        {dinner && stop.afterPhotoText && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-2 text-center font-hand text-3xl leading-snug font-bold text-ink/85"
          >
            {stop.afterPhotoText}
          </motion.p>
        )}
      </AnimatePresence>

      {dinner ? (
        <AnimatePresence>
          {stop.canClaim && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: [1, 1.06, 1] }}
              transition={{ scale: { duration: 1.4, repeat: Infinity }, opacity: { duration: 0.3 } }}
              className="self-center"
            >
              <Button onClick={onClaim} disabled={claiming} className="min-h-16 px-10 text-2xl">
                Ábrelo ahora 💌
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        <Button onClick={onClaim} disabled={!stop.canClaim || claiming} className="min-h-14 self-center px-8 text-xl">
          Reclamar premio 🎁
        </Button>
      )}
    </div>
  );
}

export function ScreenText({ stop }: { stop: StopView }) {
  const s = stop.screen;
  if (!s?.title && !s?.text) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-2 px-2 text-center font-hand"
    >
      {s.title && <h2 className="text-[2.2rem] leading-tight font-bold text-tomato">{s.title}</h2>}
      {s.text && <p className="text-[1.75rem] leading-snug font-bold text-ink/85">{s.text}</p>}
    </motion.div>
  );
}

const ICONS: Record<Challenge["type"], string> = { photo: "📷", text: "✍️", choice: "🎮", check: "🎮" };

function MissionCard({ n, c, tilt, locked, plain }: { n: number; c: Challenge; tilt: number; locked: boolean; plain: boolean }) {
  return (
    <Paper tape={c.type === "photo" ? 3 : 0} tilt={tilt} className={`flex flex-col gap-3 transition ${locked ? "opacity-45" : ""}`}>
      <div className="flex items-start gap-3">
        {!plain && (
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-2xl shadow-inner">{ICONS[c.type]}</span>
        )}
        <p className="flex-1 pt-1 font-hand text-[1.6rem] leading-snug">{c.label}</p>
        {c.done && c.required && <DoneMark />}
      </div>
      {!locked && (
        <>
          {c.type === "photo" && <PhotoMission n={n} c={c} />}
          {c.type === "text" && <TextMission n={n} c={c} />}
          {c.type === "choice" && <ChoiceMission n={n} c={c} />}
          {c.type === "check" && <CheckMission n={n} c={c} />}
        </>
      )}
    </Paper>
  );
}

function DoneMark() {
  return (
    <motion.span
      initial={{ scale: 0, rotate: -30 }}
      animate={{ scale: 1, rotate: 0 }}
      className="grid size-8 shrink-0 place-items-center rounded-full bg-leaf text-lg font-black text-white"
    >
      ✓
    </motion.span>
  );
}

function useSend(n: number, id: string) {
  const { act } = usePlayer();
  const [sending, setSending] = useState(false);
  async function send(value: string) {
    setSending(true);
    try {
      await act({ action: "answer", n, challengeId: id, value });
      popSmall({ x: 0.5, y: 0.55 });
      return true;
    } catch {
      return false;
    } finally {
      setSending(false);
    }
  }
  return { send, sending };
}

/** 📷 La subida real llega en el paso 6; de momento, en desarrollo, marca el reto con una foto falsa. */
function PhotoMission({ n, c }: { n: number; c: Challenge }) {
  const { act } = usePlayer();
  const [sending, setSending] = useState(false);
  if (c.done)
    return (
      <div className="mx-auto w-44 rotate-[-3deg] bg-white p-2 pb-7 shadow-md">
        <div className="grid aspect-square place-items-center bg-cream text-4xl">📷</div>
      </div>
    );
  return (
    <Button
      variant="secondary"
      className="min-h-12 text-base"
      disabled={sending}
      onClick={async () => {
        setSending(true);
        try {
          await act({ action: "devPhoto", n, challengeId: c.id });
          popSmall({ x: 0.5, y: 0.55 });
        } catch {
        } finally {
          setSending(false);
        }
      }}
    >
      Subir foto
    </Button>
  );
}

function TextMission({ n, c }: { n: number; c: Challenge }) {
  const { send, sending } = useSend(n, c.id);
  const [value, setValue] = useState(c.value ?? "");
  const changed = value.trim() !== (c.value ?? "").trim();
  const numeric = c.inputMode === "numeric";

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim() && changed && !sending) send(value);
      }}
    >
      {numeric ? (
        <AnswerInput value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" placeholder="0" />
      ) : (
        <AnswerArea value={value} onChange={(e) => setValue(e.target.value)} className="font-hand !text-2xl" />
      )}
      {(changed || !c.done) && (
        <Button type="submit" variant="secondary" disabled={!value.trim() || !changed || sending}>
          Guardar
        </Button>
      )}
    </form>
  );
}

function ChoiceMission({ n, c }: { n: number; c: Challenge }) {
  const { send, sending } = useSend(n, c.id);
  return (
    <div className="grid grid-cols-2 gap-3">
      {c.options?.map((o) => {
        const on = c.value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            disabled={sending}
            onClick={() => !on && send(o.value)}
            className={`min-h-16 rounded-2xl border-[3px] px-2 text-lg font-extrabold transition active:scale-95 ${
              on ? "border-tomato bg-tomato text-white shadow-[0_4px_0_var(--color-tomato-dark)]" : "border-ink/15 bg-white text-ink/80"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Check opcional (pavo real con la cola abierta): un botón grande que se marca y desmarca. */
function CheckMission({ n, c }: { n: number; c: Challenge }) {
  const { send, sending } = useSend(n, c.id);
  const on = c.value === "true";
  return (
    <button
      type="button"
      disabled={sending}
      onClick={() => send(on ? "false" : "true")}
      className={`flex min-h-16 items-center justify-center gap-3 rounded-2xl border-[3px] px-4 text-xl font-extrabold transition active:scale-95 ${
        on ? "border-leaf bg-leaf text-white" : "border-ink/15 bg-white text-ink/70"
      }`}
      aria-pressed={on}
    >
      <span className={`grid size-8 place-items-center rounded-lg border-2 ${on ? "border-white" : "border-ink/40"}`}>{on ? "✓" : ""}</span>
      🦚
    </button>
  );
}
