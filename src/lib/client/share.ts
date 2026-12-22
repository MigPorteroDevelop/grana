"use client";

/**
 * Guarda una imagen en el móvil. En iPhone, con el menú de compartir («Guardar imagen»), porque una
 * descarga iría a Archivos y no a Fotos. En Android y en el ordenador, descarga directa.
 */
export async function saveImage(file: File) {
  if (isIOS() && navigator.canShare?.({ files: [file] })) {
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
 * iPhone: el menú de compartir con todas a la vez («Guardar imágenes»), la única forma de que vayan a Fotos.
 * Android: descarga directa, una a una, sin menú. Ordenador: un .zip.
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
    if (isIOS() && navigator.canShare?.({ files })) {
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

/** iPhone o iPad (también el iPad que se hace pasar por Mac). */
export const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/**
 * Guardar una imagen en el móvil para adjuntarla luego. En iPhone, una descarga va a Archivos y no
 * a Fotos: allí se abre el menú de compartir («Guardar imagen»). En el resto, descarga directa.
 * En iPhone hay que llamarla en el mismo toque.
 */
export async function keepImage(file: File) {
  if (isIOS() && navigator.canShare?.({ files: [file] })) return saveImage(file);
  download(file);
}

/**
 * Mandarle el vale a Miguel desde su móvil, con la imagen y el texto juntos: abre el menú de
 * compartir para que elija WhatsApp y su chat. Si no se puede compartir, guarda la imagen.
 * Hay que llamarla en el mismo toque.
 */
export async function shareVoucher(file: File, text: string) {
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  const data = { files: [file], text };
  if (mobile && navigator.canShare?.(data)) {
    try {
      await navigator.share(data);
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  return keepImage(file);
}

export function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
