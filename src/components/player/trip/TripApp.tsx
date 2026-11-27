"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Revelation } from "./Revelation";
import { Suitcase } from "./Suitcase";
import type { TripState } from "./types";
import { WaitingMap } from "./WaitingMap";

// Todo lo de después de la revelación. Este archivo (y lo que importa) va en un trozo
// de JS aparte que solo se descarga cuando el servidor dice que ya hay revelación.

type View = "revelation" | "suitcase" | "map";
const SEEN_MAP = "tomatitos:map";

function initialView(state: TripState): View {
  try {
    if (localStorage.getItem(SEEN_MAP) || state.suitcase.done) return "map";
  } catch {}
  return "revelation";
}

export default function TripApp({ state, justRevealed }: { state: TripState; justRevealed: boolean }) {
  const [view, setView] = useState<View>(() => (justRevealed ? "revelation" : initialView(state)));
  const [entrance, setEntrance] = useState(justRevealed);

  // Desde la revelación, la pestaña ya se llama así (antes: «Un regalo para ti 🎁»).
  useEffect(() => {
    document.title = "La ruta de los tomatitos";
  }, []);

  function go(v: View) {
    setEntrance(false);
    if (v === "map") {
      try {
        localStorage.setItem(SEEN_MAP, "1");
      } catch {}
    }
    setView(v);
    window.scrollTo({ top: 0 });
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={view}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -30 }}
        transition={{ duration: 0.25 }}
      >
        {view === "revelation" && <Revelation state={state} entrance={entrance} onNext={() => go("suitcase")} />}
        {view === "suitcase" && <Suitcase state={state} onNext={() => go("map")} />}
        {view === "map" && <WaitingMap state={state} onTicket={() => go("revelation")} onSuitcase={() => go("suitcase")} />}
      </motion.div>
    </AnimatePresence>
  );
}
