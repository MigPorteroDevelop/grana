"use client";

import { useLayoutEffect } from "react";

const MIN = 0.72; // más pequeño ya no se lee bien: entonces, scroll
const STEP = 0.03;

/**
 * Pantallas cortas sin scroll (sección 8.1), en cualquier móvil y con cualquier tamaño de letra:
 * si el contenido no cabe en el alto de la pantalla, baja el tamaño de letra de la raíz (todo va
 * en rem, así que se encoge entero y en proporción) hasta que quepa. Vuelve a medir si cambia el
 * contenido o la pantalla, y al salir lo deja como estaba.
 *
 * `key` identifica lo que se está viendo: al cambiar, se empieza otra vez desde el tamaño normal.
 */
export function useFitScreen(active: boolean, key: unknown) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!active) return;
    let scale = 1;
    let frame = 0;
    let gaveUp = false;
    const set = (s: number) => {
      scale = s;
      root.style.fontSize = s === 1 ? "" : `${s * 100}%`;
    };
    // El alto real del contenido, sin contar lo que se mueve en una animación (las transformaciones
    // no cuentan en offsetHeight): si no, el sobre del premio al abrirse parecería no caber.
    const overflow = () => {
      const main = document.querySelector("main");
      return (main ? main.offsetHeight : root.scrollHeight) - window.innerHeight > 0;
    };
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (gaveUp) return;
        while (overflow() && scale - STEP >= MIN) set(+(scale - STEP).toFixed(2));
        // Ni encogida cabe (una parada con varios retos): tamaño normal y scroll, sin encoger para nada.
        if (overflow()) {
          gaveUp = true;
          set(1);
        }
      });
    };
    // Solo si cambia el ancho (girar el móvil); el alto cambia al esconderse la barra del navegador.
    let width = window.innerWidth;
    const refit = () => {
      if (window.innerWidth === width) return fit();
      width = window.innerWidth;
      gaveUp = false;
      set(1);
      fit();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(document.body);
    window.addEventListener("resize", refit);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("resize", refit);
      set(1);
    };
  }, [active, key]);
}
