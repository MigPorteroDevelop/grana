"use client";

/* eslint-disable @next/next/no-img-element -- URLs firmadas de un bucket privado */

import { useState } from "react";
import { Sheet } from "@/components/ui/primitives";
import { usePlayer } from "@/lib/client/player-context";

export type FreePhoto = { id: string; url: string };

/** «Mis fotos 🗂️»: sus fotos libres, para borrar las que no le gusten y hacer otras. */
export function MyPhotos({ open, onClose, photos }: { open: boolean; onClose: () => void; photos: FreePhoto[] }) {
  const { act } = usePlayer();
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(id: string) {
    if (!confirm("¿Borrar esta foto?")) return;
    setBusy(id);
    try {
      await act({ action: "photoDelete", id });
    } catch {
    } finally {
      setBusy(null);
    }
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <div className="flex flex-col gap-4 pt-8">
        <p className="text-center font-hand text-3xl font-bold text-tomato">Mis fotos 🗂️</p>
        <div className="grid max-h-[60svh] grid-cols-3 gap-2 overflow-y-auto">
          {photos.map((p) => (
            <div key={p.id} className={`flex flex-col gap-1 ${busy === p.id ? "opacity-40" : ""}`}>
              <img src={p.url} alt="" className="aspect-square w-full rounded-md object-cover shadow" />
              <button
                type="button"
                disabled={!!busy}
                onClick={() => remove(p.id)}
                className="min-h-11 rounded-lg bg-tomato/10 text-sm font-bold text-tomato-dark active:scale-95"
              >
                Borrar
              </button>
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
