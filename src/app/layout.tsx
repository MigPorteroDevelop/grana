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

// Nada de Granada ni de la Alhambra aquí (título, descripción, OG): sección 2.8.
export const metadata: Metadata = {
  title: "La ruta de los tomatitos",
  description: "🍅",
  robots: { index: false, follow: false },
  openGraph: {
    title: "La ruta de los tomatitos",
    description: "🍅",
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
      <body className="min-h-full">
        <div className="mx-auto min-h-dvh w-full max-w-[480px]">{children}</div>
      </body>
    </html>
  );
}
