import type { Metadata, Viewport } from "next";
import { Caveat, Nunito } from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

// Nada de Granada ni de la Alhambra aquí (sección 2.8). Título neutro hasta la revelación;
// después lo cambia el cliente a «La ruta de los tomatitos». La vista previa del enlace
// (Open Graph) se genera una vez, así que siempre es la neutra.
const NEUTRAL_TITLE = "Un regalo para ti 🎁";

export const metadata: Metadata = {
  title: NEUTRAL_TITLE,
  description: "🎁",
  robots: { index: false, follow: false },
  openGraph: {
    title: NEUTRAL_TITLE,
    description: "🎁",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf3e4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${caveat.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full overflow-x-clip">
        <div className="relative mx-auto min-h-dvh w-full max-w-[480px]">{children}</div>
      </body>
    </html>
  );
}
