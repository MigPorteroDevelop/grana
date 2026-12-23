import type { MetadataRoute } from "next";

// Iconos grandes para Android (lector de QR, pestañas, acceso directo): si no, Chrome amplía el
// favicon pequeño y sale pixelado. Nombre neutro: nada de Granada (sección 2.8).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Un regalo para ti 🎁",
    short_name: "Un regalo 🎁",
    start_url: "/",
    display: "browser",
    background_color: "#fbf3e4",
    theme_color: "#fbf3e4",
    icons: [{ src: "/icon2.png", sizes: "512x512", type: "image/png", purpose: "any" }],
  };
}
