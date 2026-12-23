"use client";

import { AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { AnswerInput, Button, Shake, type ShakeHandle } from "@/components/ui/primitives";
import { bigCelebration } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { ResultMessage } from "./ResultMessage";

type Result =
  | { correct: false; text: string }
  | { correct: true; kind: "alhambra" | "granada"; title: string | null; text: string | null };

/** «¿Ya lo sabes? Adivina el destino» (sección 3.4). */
export function DestinationSheet({ title }: { title: string }) {
  const { act } = usePlayer();
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; title?: string; text: string } | null>(null);
  const [n, setN] = useState(0);
  const shake = useRef<ShakeHandle>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim() || sending || msg?.ok) return;
    setSending(true);
    try {
      const { result, apply } = await act<Result>({ action: "destination", answer }, { defer: true });
      setN((x) => x + 1);
      if (!result.correct) {
        apply();
        setMsg({ ok: false, text: result.text });
        shake.current?.shake();
        setAnswer("");
        return;
      }
      if (result.text) {
        // «Alhambra»: sale el texto de acierto del anagrama y luego la revelación.
        setMsg({ ok: true, title: result.title ?? undefined, text: result.text });
        bigCelebration();
        setTimeout(apply, 3800);
      } else {
        // «Granada»: directa a la revelación.
        apply();
      }
    } catch {
      shake.current?.shake();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 pt-2">
      <p className="pr-8 font-hand text-3xl font-bold">{title}</p>
      <Shake ref={shake}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <AnswerInput value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={msg?.ok} aria-label={title} />
          <Button type="submit" disabled={sending || !answer.trim() || msg?.ok}>
            Comprobar
          </Button>
        </form>
      </Shake>
      <AnimatePresence mode="wait">
        {msg && (
          <ResultMessage key={n} ok={msg.ok} title={msg.title} text={msg.text} />
        )}
      </AnimatePresence>
    </div>
  );
}
