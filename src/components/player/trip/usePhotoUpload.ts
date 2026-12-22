"use client";

import { useCallback, useEffect, useState } from "react";
import { popSmall } from "@/lib/client/confetti";
import { preparePhoto, uploadPhoto, type PhotoTarget } from "@/lib/client/photos";
import { usePlayer } from "@/lib/client/player-context";

/** Elegir y subir fotos, con vista previa mientras suben y reintento si falla. */
export function usePhotoUpload(target: PhotoTarget) {
  const { act } = usePlayer();
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<File[]>([]);
  const n = target?.n;
  const challengeId = target?.challengeId;

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const upload = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      setBusy(true);
      setFailed([]);
      const ko: File[] = [];
      for (const file of files) {
        try {
          const p = await preparePhoto(file);
          setPreview(URL.createObjectURL(p.thumb));
          await uploadPhoto(act, p, n !== undefined && challengeId ? { n, challengeId } : null);
          popSmall({ x: 0.5, y: 0.55 });
        } catch (e) {
          console.warn("Foto sin subir", e);
          ko.push(file);
        }
      }
      setFailed(ko);
      setBusy(false);
    },
    [act, n, challengeId],
  );

  return { upload, retry: () => upload(failed), preview, clearPreview: () => setPreview(null), busy, failed: failed.length > 0 };
}
