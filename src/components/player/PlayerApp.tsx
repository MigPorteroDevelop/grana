"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { DecorGuard } from "@/components/ui/DecorGuard";
import { FloatingDecor, PRE_REVEAL_ICONS } from "@/components/ui/FloatingDecor";
import { TomatoCounter } from "@/components/ui/TomatoCounter";
import { PlayerProvider, usePlayer } from "@/lib/client/player-context";
import { LettersScreen } from "./letters/LettersScreen";
import { LockScreen } from "./lock/LockScreen";

// Lo de después de la revelación solo se descarga cuando toca (sección 2.8).
const TripApp = dynamic(() => import("./trip/TripApp"), {
  ssr: false,
  loading: () => <Loading />,
});

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="w-32 animate-pulse">
        <Tomatitos anim="bounce" className="w-full" />
      </div>
    </div>
  );
}

function Screens() {
  const { state } = usePlayer();
  // ¿Ha pasado la revelación en esta misma sesión? Entonces, entrada animada.
  const [firstStage] = useState(state.stage);

  // Si la partida vuelve a antes de la revelación («Reiniciar todo»), se olvida que ya vio el mapa.
  useEffect(() => {
    if (state.stage === "trip") return;
    try {
      localStorage.removeItem("tomatitos:map");
    } catch {}
  }, [state.stage]);

  return (
    <>
      {/* En el bloqueo, sin motos: que no parezca que nos vamos de ruta en moto. */}
      <FloatingDecor icons={state.stage === "lock" ? PRE_REVEAL_ICONS.filter((i) => i !== "🏍️") : undefined} />
      <DecorGuard />
      <TomatoCounter value={state.tomatoes} />
      {state.stage === "lock" && <LockScreen state={state} />}
      {state.stage === "letters" && <LettersScreen state={state} />}
      {state.stage === "trip" && <TripApp state={state} justRevealed={firstStage !== "trip"} />}
    </>
  );
}

/** App de ella. Sin token válido no se enseña nada: solo el fondo. */
export function PlayerApp() {
  return (
    <PlayerProvider fallback={(status) => (status === "loading" ? <Loading /> : <main className="min-h-dvh" />)}>
      <Screens />
    </PlayerProvider>
  );
}
