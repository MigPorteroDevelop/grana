"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Polaroid } from "@/components/ui/Polaroid";
import { MyPhotos, type FreePhoto } from "./MyPhotos";
import { usePhotoSource } from "./usePhotoSource";
import { usePhotoUpload } from "./usePhotoUpload";

/** Botón 📷 de fotos libres (sección 2.8 bis): pequeño, abajo a la derecha, sin reto. */
export function FreePhotoButton({ photos }: { photos: FreePhoto[] }) {
  const { upload, retry, preview, clearPreview, busy, failed } = usePhotoUpload(null);
  const [mine, setMine] = useState(false);
  // «Mis fotos 🗂️» solo si ya tiene alguna.
  const source = usePhotoSource(upload, true, photos.length ? { label: "Mis fotos 🗂️", onClick: () => setMine(true) } : undefined);

  // Al terminar, la foto se queda un momento a la vista y se va.
  useEffect(() => {
    if (busy || failed || !preview) return;
    const t = setTimeout(clearPreview, 1800);
    return () => clearTimeout(t);
  }, [busy, failed, preview, clearPreview]);

  return (
    <div className="fixed right-[max(0.75rem,calc(50vw-240px+0.75rem))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-2">
      <AnimatePresence>
        {(preview || failed) && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.3 }}
            className="flex flex-col items-end gap-2"
          >
            {preview && <Polaroid preview={preview} dim={busy || failed} tilt={4} className="w-24" />}
            {failed && (
              <button
                type="button"
                onClick={retry}
                className="min-h-11 rounded-2xl border-2 border-white bg-tomato-dark px-3 text-sm font-bold text-white shadow-md"
              >
                No se ha subido. Reintentar
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileTap={{ scale: 0.9 }}
        disabled={busy}
        onClick={source.open}
        aria-label="Hacer una foto"
        className={`grid size-12 place-items-center rounded-full border-2 border-white bg-paper text-2xl shadow-md ${busy ? "anim-pulse-fast" : ""}`}
      >
        📷
      </motion.button>
      {source.ui}
      <MyPhotos open={mine && photos.length > 0} onClose={() => setMine(false)} photos={photos} />
    </div>
  );
}
