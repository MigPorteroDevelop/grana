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

export type DownloadPhoto = { original: string; fileName: string };

/**
 * «Descargar todas las fotos» (sección 10.3), en resolución original.
 * Móvil: el menú de compartir con todas a la vez («Guardar imágenes»); si no se puede, una a una.
 * Ordenador: un .zip.
 */
export async function saveAllPhotos(photos: DownloadPhoto[], zipName = "la_ruta_de_los_tomatitos.zip") {
  if (!photos.length) return;
  const files = await Promise.all(
    photos.map(async (p) => {
      const blob = await (await fetch(p.original)).blob();
      return new File([blob], p.fileName, { type: blob.type || "image/jpeg" });
    }),
  );
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  if (mobile) {
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    for (const f of files) {
      download(f);
      await new Promise((r) => setTimeout(r, 600)); // que el navegador no las bloquee
    }
    return;
  }
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const f of files) zip.file(f.name, f);
  download(new File([await zip.generateAsync({ type: "blob" })], zipName, { type: "application/zip" }));
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
