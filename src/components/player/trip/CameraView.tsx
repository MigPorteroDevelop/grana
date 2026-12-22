"use client";

import { useEffect, useRef, useState } from "react";

// Cámara dentro de la propia web. En Android, al abrir la cámara del móvil, el sistema suele cerrar
// la página para liberar memoria: al volver se carga de cero y la foto se pierde. Así no se sale nunca.

/** ¿Se puede (y conviene) usar la cámara dentro de la web? En iPhone va bien la suya, con más calidad. */
export const canUseCameraView = () =>
  typeof window !== "undefined" && "ImageCapture" in window && !!navigator.mediaDevices?.getUserMedia; // solo con https

async function takePhoto(video: HTMLVideoElement, track: MediaStreamTrack): Promise<Blob> {
  try {
    const cam = new ImageCapture(track);
    const caps = await cam.getPhotoCapabilities().catch(() => null);
    const width = caps?.imageWidth?.max;
    const height = caps?.imageHeight?.max;
    const blob = await cam.takePhoto(width && height ? { imageWidth: width, imageHeight: height } : undefined);
    if (blob.size) return blob;
  } catch {
    // Hay móviles que no dejan: se usa el fotograma que se está viendo.
  }
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d")!.drawImage(video, 0, 0);
  return new Promise((ok, ko) => canvas.toBlob((b) => (b ? ok(b) : ko(new Error("toBlob"))), "image/jpeg", 0.95));
}

export function CameraView({
  onPhoto,
  onClose,
  onError,
}: {
  onPhoto: (file: File) => void;
  onClose: () => void;
  onError: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const fail = useRef(onError);
  useEffect(() => {
    fail.current = onError;
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let gone = false;
    navigator.mediaDevices
      .getUserMedia({
        audio: false,
        video: { facingMode: facing, width: { ideal: 3840 }, height: { ideal: 2160 } },
      })
      .then((s) => {
        if (gone) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        track.current = s.getVideoTracks()[0];
        if (video.current) video.current.srcObject = s;
      })
      .catch(() => !gone && fail.current());
    return () => {
      gone = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing]);

  async function shoot() {
    if (!ready || busy || !video.current || !track.current) return;
    setBusy(true);
    try {
      const blob = await takePhoto(video.current, track.current);
      onPhoto(new File([blob], "foto.jpg", { type: blob.type || "image/jpeg", lastModified: Date.now() }));
    } catch {
      setBusy(false);
    }
  }

  const round = "grid size-14 place-items-center rounded-full bg-white/15 text-2xl text-white active:scale-95";
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black">
      <video
        ref={video}
        autoPlay
        playsInline
        muted
        onLoadedData={() => setReady(true)}
        className={`min-h-0 flex-1 object-contain transition-opacity ${facing === "user" ? "-scale-x-100" : ""} ${ready && !busy ? "" : "opacity-40"}`}
      />
      <div className="flex items-center justify-around px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={onClose} aria-label="Cerrar" className={round}>
          ✕
        </button>
        <button
          type="button"
          onClick={shoot}
          disabled={!ready || busy}
          aria-label="Hacer foto"
          className="size-20 rounded-full border-[6px] border-white/50 bg-white bg-clip-padding transition active:scale-90 disabled:opacity-50"
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setReady(false);
            setFacing((f) => (f === "user" ? "environment" : "user"));
          }}
          aria-label="Girar la cámara"
          className={round}
        >
          🔄
        </button>
      </div>
    </div>
  );
}
