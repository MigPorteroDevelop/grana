"use client";

import { useState } from "react";

/* eslint-disable @next/next/no-img-element -- URLs firmadas de un bucket privado: next/image no aporta nada */

// La URL firmada puede cambiar entre refrescos: se conserva la primera de cada foto para no parpadear.
const seen = new Map<string, string>();
function stable(id: string, url: string) {
  if (!seen.has(id)) seen.set(id, url);
  return seen.get(id)!;
}

/** Foto en marco polaroid ladeado. El hueco toma la forma de la foto (vertical o apaisada), sin recortarla. */
export function Polaroid({
  photo,
  preview,
  tilt = -3,
  dim = false,
  className = "",
}: {
  photo?: { id: string; url: string } | null;
  preview?: string | null; // la foto recién elegida, mientras sube
  tilt?: number;
  dim?: boolean;
  className?: string;
}) {
  const src = preview ?? (photo ? stable(photo.id, photo.url) : null);
  const [ratio, setRatio] = useState(1);
  return (
    <div className={`bg-white p-[5%] pb-[16%] shadow-md ${className}`} style={{ rotate: `${tilt}deg` }}>
      <div className="grid place-items-center overflow-hidden bg-cream text-4xl" style={{ aspectRatio: src ? ratio : 1 }}>
        {src ? (
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              if (w && h) setRatio(w / h);
            }}
            onError={() => photo && seen.delete(photo.id)}
            className={`size-full object-cover transition ${dim ? "opacity-50" : ""}`}
          />
        ) : (
          "📷"
        )}
      </div>
    </div>
  );
}
