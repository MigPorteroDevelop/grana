"use client";

import { useEffect, useRef, useState } from "react";
import { Tomatitos } from "@/components/mascot/Tomatitos";
import { Button } from "@/components/ui/primitives";
import {
  type Art,
  type CollageInput,
  drawBase,
  drawPiece,
  drawSticker,
  H,
  loadFonts,
  loadImg,
  makePlan,
  renderPiece,
  svgImage,
  W,
} from "@/lib/client/collage";
import { saveAllPhotos, saveImage } from "@/lib/client/share";
import { Skyline } from "../Skyline";
import type { TripState } from "../types";

type ClosingData = NonNullable<TripState["closing"]>;

// Paso 6 del cierre: el collage (sección 10.2) y las descargas (10.3).
// Salen dos collages, uno debajo de otro: solo fotos, y fotos con sus frases.
const VERSIONS = [
  { key: "fotos", notes: false },
  { key: "frases", notes: true },
] as const;

/** onNext = null: ya lo ha visto entero y solo vuelve a por los collages (sin «Una última cosa…»). */
export function CollageStep({ c, onNext }: { c: ClosingData; onNext: (() => void) | null }) {
  const artRef = useRef<HTMLDivElement>(null);
  const [art, setArt] = useState<Art | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = artRef.current;
    if (!el) return;
    const [tom, sky] = Array.from(el.querySelectorAll("svg"));
    Promise.all([svgImage(tom), svgImage(sky)]).then(([tomatitos, skyline]) => setArt({ tomatitos, skyline }));
  }, []);

  async function all() {
    setBusy(true);
    try {
      await saveAllPhotos(c.collage.photos);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Dibujos que se pasan al canvas */}
      <div ref={artRef} aria-hidden className="pointer-events-none fixed -left-[9999px] w-60">
        <Tomatitos className="w-60" />
        <Skyline className="w-60" />
      </div>

      {VERSIONS.map((v) => (
        <div key={v.key} className="flex w-full flex-col items-center gap-3">
          {art && (
            <CollageView
              art={art}
              button={c.collage.button}
              fileName={`collage_tomatitos${v.notes ? "_frases" : ""}.png`}
              input={{
                title: c.collage.title,
                subtitle: c.collage.subtitle,
                signature: c.collage.signature,
                score: c.score,
                photos: c.collage.photos,
                notes: v.notes ? c.postits : [],
              }}
            />
          )}
        </div>
      ))}

      {c.collage.photos.length > 0 && (
        <Button variant="secondary" onClick={all} disabled={busy}>
          {c.collage.photosButton}
        </Button>
      )}
      {onNext && <Button onClick={onNext}>{c.collage.next}</Button>}
    </>
  );
}

const DROP_MS = 450;
const EVERY_MS = 220;

function CollageView({ input, art, button, fileName }: { input: CollageInput; art: Art; button: string; fileName: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  // Solo se vuelve a montar si cambian las fotos o los textos (el estado se refresca cada poco).
  const key = JSON.stringify(input);
  useEffect(() => {
    let raf = 0;
    let alive = true;
    (async () => {
      const [, imgs] = await Promise.all([
        loadFonts(),
        Promise.all(input.photos.map(async (p) => [p.id, await loadImg(p.medium)] as const)),
      ]);
      if (!alive || !ref.current) return;
      const plan = makePlan(input, new Map(imgs));
      const pieces = plan.pieces.map((p) => ({ p, cv: renderPiece(p) }));
      const g = ref.current.getContext("2d")!;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Primero la central, luego el resto en orden; los adornos, al final.
      const total = pieces.length * EVERY_MS + DROP_MS;
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = still ? Infinity : now - t0;
        drawBase(g, input, art);
        const stick = Math.min(1, Math.max(0, (t - total) / 400));
        for (const s of plan.doodles) drawSticker(g, s, art, stick);
        pieces.forEach(({ p, cv }, i) => {
          const k = (t - i * EVERY_MS) / DROP_MS;
          if (k > 0) drawPiece(g, p, cv, Math.min(1, k));
        });
        for (const s of plan.stickers) drawSticker(g, s, art, stick);
        if (stick < 1 && alive) raf = requestAnimationFrame(frame);
        else setReady(true);
      };
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key resume input
  }, [key, art]);

  async function save() {
    const cv = ref.current;
    if (!cv) return;
    setSaving(true);
    try {
      const blob = await new Promise<Blob>((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error("toBlob"))), "image/png"));
      await saveImage(new File([blob], fileName, { type: "image/png" }));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <canvas
        ref={ref}
        width={W}
        height={H}
        className="w-full max-w-sm rounded-md bg-[#fbf3e4] shadow-[0_14px_40px_-14px_rgba(59,42,32,0.55)]"
        style={{ aspectRatio: `${W} / ${H}` }}
      />
      <Button onClick={save} disabled={!ready || saving}>
        {button}
      </Button>
    </>
  );
}
