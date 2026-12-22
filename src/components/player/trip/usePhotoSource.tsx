"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Sheet } from "@/components/ui/primitives";
import { CameraView, canUseCameraView } from "./CameraView";

/** Menú «cámara o galería». `open()` lo abre y `ui` se pinta en cualquier sitio (va aparte, en el body). */
export function usePhotoSource(
  onFiles: (files: File[]) => void,
  multiple = false,
  extra?: { label: string; onClick: () => void }, // una opción más en el menú (las fotos libres: «Mis fotos 🗂️»)
) {
  const [menu, setMenu] = useState(false);
  const [camera, setCamera] = useState(false);
  const noView = useRef(false); // sin permiso o sin cámara dentro de la web: se usa la del móvil
  const native = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    if (files.length) onFiles(files);
  }

  function openCamera() {
    if (canUseCameraView() && !noView.current) setCamera(true);
    else native.current?.click();
    setMenu(false);
  }

  const ui =
    typeof document === "undefined"
      ? null
      : createPortal(
          <>
            <Sheet open={menu} onClose={() => setMenu(false)}>
              <div className="flex flex-col gap-4 pt-10">
                <Button onClick={openCamera}>Abrir la cámara 📷</Button>
                <Button
                  variant="secondary"
                  className="min-h-12 !text-lg"
                  onClick={() => {
                    gallery.current?.click();
                    setMenu(false);
                  }}
                >
                  Elegir de la galería 🖼️
                </Button>
                {extra && (
                  <Button
                    variant="secondary"
                    className="min-h-12 !text-lg"
                    onClick={() => {
                      setMenu(false);
                      extra.onClick();
                    }}
                  >
                    {extra.label}
                  </Button>
                )}
              </div>
            </Sheet>
            {camera && (
              <CameraView
                onClose={() => setCamera(false)}
                onPhoto={(file) => {
                  setCamera(false);
                  onFiles([file]);
                }}
                onError={() => {
                  noView.current = true;
                  setCamera(false);
                  native.current?.click();
                }}
              />
            )}
            {/* Fuera del menú: si se quitaran al cerrarlo, se perdería la foto elegida. */}
            <input ref={native} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
            <input ref={gallery} type="file" accept="image/*" multiple={multiple} hidden onChange={pick} />
          </>,
          document.body,
        );

  return { open: () => setMenu(true), ui };
}
