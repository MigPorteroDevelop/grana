"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Closing } from "./closing/Closing";
import { MyVouchers } from "./closing/MyVouchers";
import { COUNTER_SLOT } from "@/components/ui/TomatoCounter";
import { FreePhotoButton } from "./FreePhotoButton";
import { inProgress, TripMap } from "./map/TripMap";
import { Revelation } from "./Revelation";
import { StopScreen } from "./stop/StopScreen";
import { Suitcase } from "./Suitcase";
import type { TripState } from "./types";

// Todo lo de después de la revelación. Este archivo (y lo que importa) va en un trozo
// de JS aparte que solo se descarga cuando el servidor dice que ya hay revelación.

type View = { name: "revelation" } | { name: "suitcase" } | { name: "map" } | { name: "stop"; n: number } | { name: "closing" } | { name: "vouchers"; back: "map" | "closing" };
const SEEN_MAP = "tomatitos:map";

const liveStop = (state: TripState) => state.stops.find(inProgress)?.n ?? null;

function initialView(state: TripState): View {
  let seenMap = false;
  try {
    seenMap = !!localStorage.getItem(SEEN_MAP);
  } catch {}
  if (!seenMap && !state.suitcase.done) return { name: "revelation" };
  // Al abrir la web, directa a la parada activa (sección 2.2).
  const live = liveStop(state);
  if (live) return { name: "stop", n: live };
  // El cofre está esperándola: directa a él.
  return state.chest === "ready" ? { name: "closing" } : { name: "map" };
}

const viewKey = (v: View) => (v.name === "stop" ? `stop-${v.n}` : v.name);

export default function TripApp({ state, justRevealed }: { state: TripState; justRevealed: boolean }) {
  const [rawView, setView] = useState<View>(() => (justRevealed ? { name: "revelation" } : initialView(state)));
  const [entrance, setEntrance] = useState(justRevealed);

  // Desde la revelación, la pestaña ya se llama así (antes: «Un regalo para ti 🎁»).
  useEffect(() => {
    document.title = "La ruta de los tomatitos";
  }, []);

  function go(v: View) {
    setEntrance(false);
    if (v.name === "map" || v.name === "stop") {
      try {
        localStorage.setItem(SEEN_MAP, "1");
      } catch {}
    }
    setView(v);
    window.scrollTo({ top: 0 });
  }

  // Si la parada que mira desaparece (oculta o reiniciada a bloqueada), se ve el mapa.
  const view: View =
    rawView.name === "stop" && !state.stops.some((s) => s.n === rawView.n && s.status !== "locked")
      ? { name: "map" }
      : (rawView.name === "closing" && state.chest === "locked") || (rawView.name === "vouchers" && !state.closing)
        ? { name: "map" }
        : rawView;

  // Si Miguel activa una parada mientras ella mira el mapa, se abre sola.
  const live = liveStop(state);
  const prevLive = useRef(live);
  useEffect(() => {
    const before = prevLive.current;
    prevLive.current = live;
    if (live && live !== before && view.name === "map") {
      const t = setTimeout(() => go({ name: "stop", n: live }), 4500); // que dé tiempo a ver a los tomatitos caminar
      return () => clearTimeout(t);
    }
  }, [live, view.name]);

  // Miguel abre el cofre: le llega esté en el mapa o todavía en el premio de la Alhambra.
  const prevChest = useRef(state.chest);
  useEffect(() => {
    const before = prevChest.current;
    prevChest.current = state.chest;
    if (before !== "locked" || state.chest !== "ready" || (view.name !== "map" && view.name !== "stop")) return;
    const t = setTimeout(() => go({ name: "closing" }), view.name === "map" ? 2500 : 600);
    return () => clearTimeout(t);
  }, [state.chest, view.name]);

  // La tienda 🎟️, junto al contador, desde que la ha visto por primera vez en el cierre.
  const [shopSeen, setShopSeen] = useState(state.chest === "open");
  if (shopSeen && state.chest !== "open") setShopSeen(false); // Miguel ha reiniciado la Alhambra
  if (!shopSeen && state.chest === "open" && view.name !== "closing") setShopSeen(true);
  const slot = document.getElementById(COUNTER_SLOT);
  const showVouchers = shopSeen && !!state.closing && view.name !== "vouchers";

  return (
    <>
    {slot &&
      showVouchers &&
      createPortal(
        <motion.button
          type="button"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => go({ name: "vouchers", back: view.name === "closing" ? "closing" : "map" })}
          aria-label="La tienda de los tomatitos"
          className="grid size-11 place-items-center rounded-full border-2 border-white bg-paper text-2xl shadow-md"
        >
          🎟️
        </motion.button>,
        slot,
      )}
    <AnimatePresence mode="wait">
      <motion.div
        key={viewKey(view)}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -30 }}
        transition={{ duration: 0.25 }}
      >
        {view.name === "revelation" && (
          <Revelation state={state} entrance={entrance} onNext={() => go({ name: "suitcase" })} />
        )}
        {view.name === "suitcase" && <Suitcase state={state} onNext={() => go({ name: "map" })} />}
        {view.name === "map" && (
          <TripMap
            state={state}
            onOpen={(n) => go({ name: "stop", n })}
            onChest={() => go({ name: "closing" })}
            onTicket={() => go({ name: "revelation" })}
            onSuitcase={() => go({ name: "suitcase" })}
          />
        )}
        {view.name === "vouchers" && <MyVouchers state={state} onBack={() => go({ name: view.back })} />}
        {view.name === "closing" && (
          <Closing state={state} onBack={() => go({ name: "map" })} onShopDone={() => setShopSeen(true)} />
        )}
        {view.name === "stop" && <StopScreen state={state} n={view.n} onBack={() => go({ name: "map" })} />}
      </motion.div>
    </AnimatePresence>
    {state.freePhoto && <FreePhotoButton photos={state.freePhotos ?? []} />}
    </>
  );
}
