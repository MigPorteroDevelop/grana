"use client";

import type { Act } from "./player-context";
import { supabasePublic } from "./supabase";

// Subida de una foto: original tal cual + versión media y miniatura hechas en el móvil.

const KEEP = ["image/jpeg", "image/png", "image/webp"];
const MEDIUM = 1200;
const THUMB = 400;
const MAX_PIXELS = 16_000_000; // tope de canvas en iPhone

export type PhotoTarget = { n: number; challengeId: string } | null; // null = foto libre
export type Prepared = { original: Blob; medium: Blob; thumb: Blob; width: number; height: number; takenAt: number };

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      ok(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      ko(new Error("La imagen no se puede leer"));
    };
    img.src = url;
  });
}

function toJpeg(img: HTMLImageElement, scale: number, quality: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, ko) =>
    canvas.toBlob(
      (b) => {
        canvas.width = 0; // libera memoria en iPhone
        if (b) ok(b);
        else ko(new Error("toBlob"));
      },
      "image/jpeg",
      quality,
    ),
  );
}

export async function preparePhoto(file: File): Promise<Prepared> {
  const img = await loadImage(file);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const fit = (max: number) => Math.min(1, max / Math.max(w, h));
  const medium = await toJpeg(img, fit(MEDIUM), 0.86);
  const thumb = await toJpeg(img, fit(THUMB), 0.82);
  // El original va sin tocar. Solo se convierte si es HEIC u otro formato que no se ve en todas partes.
  const original = KEEP.includes(file.type)
    ? file
    : await toJpeg(img, Math.min(1, Math.sqrt(MAX_PIXELS / (w * h))), 0.95);
  return { original, medium, thumb, width: w, height: h, takenAt: file.lastModified || Date.now() };
}

type Signed = { path: string; token: string };
type Start = { id: string; original: Signed; medium: Signed; thumb: Signed };

async function put(s: Signed, blob: Blob) {
  const storage = supabasePublic()?.storage.from("photos");
  if (!storage) throw new Error("Falta la configuración de Supabase");
  let last: unknown;
  // La cobertura en la calle falla: tres intentos.
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((r) => setTimeout(r, 1500 * i));
    try {
      const { error } = await storage.uploadToSignedUrl(s.path, s.token, blob, {
        contentType: blob.type || "image/jpeg",
        cacheControl: "31536000",
      });
      // «Ya existe»: el intento anterior sí llegó y se perdió la respuesta.
      if (!error || /exists/i.test(error.message)) return;
      last = error;
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

export async function uploadPhoto(act: Act, p: Prepared, target: PhotoTarget) {
  const mime = (KEEP.includes(p.original.type) ? p.original.type : "image/jpeg") as "image/jpeg";
  const { result } = await act<Start>({ action: "photoStart", mime });
  await Promise.all([put(result.original, p.original), put(result.medium, p.medium), put(result.thumb, p.thumb)]);
  await act({
    action: "photoDone",
    id: result.id,
    mime,
    width: p.width,
    height: p.height,
    takenAt: Math.round(p.takenAt),
    ...target,
  });
}
