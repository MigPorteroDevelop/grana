"use client";

/**
 * Guarda una imagen. En el móvil abre el menú de compartir (galería, correo, WhatsApp…);
 * en el ordenador, o si no se puede compartir, la descarga.
 */
export async function saveImage(file: File) {
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  if (mobile && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // ha cerrado el menú
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
