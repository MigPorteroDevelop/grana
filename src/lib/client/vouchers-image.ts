"use client";

import type { Voucher } from "@/components/player/trip/closing/VoucherList";

/** Dibuja los vales en una imagen vertical, lista para la galería o el correo. */
export async function drawVouchers(vouchers: Voucher[], name = "mis_vales.png"): Promise<File> {
  const css = getComputedStyle(document.documentElement);
  const hand = css.getPropertyValue("--font-caveat").trim() || "cursive";
  const sans = css.getPropertyValue("--font-nunito").trim() || "sans-serif";
  // En Android falla la fuente de reserva (Arial no existe): que no rompa el dibujo.
  await Promise.all([document.fonts.load(`700 80px ${hand}`), document.fonts.load(`900 80px ${sans}`)]).catch(() => {});
  await document.fonts.ready;

  const W = 1080;
  const TICKET = 340;
  const GAP = 50;
  const TOP = 260;
  const H = TOP + vouchers.length * (TICKET + GAP) + 150;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fbf3e4";
  g.fillRect(0, 0, W, H);
  g.textAlign = "center";
  g.textBaseline = "middle";

  g.fillStyle = "#e5432f";
  g.font = `700 110px ${hand}`;
  g.fillText("La ruta de los tomatitos", W / 2, 125, W - 100);

  vouchers.forEach((v, i) => {
    g.save();
    g.translate(W / 2, TOP + i * (TICKET + GAP) + TICKET / 2);
    g.rotate(((i % 2 ? 1 : -1) * Math.PI) / 180);
    const w = 940;
    const x = -w / 2;
    const y = -TICKET / 2;
    const cut = x + 230;
    g.shadowColor = "rgba(59,42,32,0.3)";
    g.shadowBlur = 30;
    g.shadowOffsetY = 12;
    g.fillStyle = "#fffaf0";
    g.beginPath();
    g.roundRect(x, y, w, TICKET, 30);
    g.fill();
    g.shadowColor = "transparent";
    // Troquel
    g.fillStyle = "#fbf3e4";
    for (const cy of [y, -y]) {
      g.beginPath();
      g.arc(cut, cy, 24, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "rgba(59,42,32,0.3)";
    g.lineWidth = 4;
    g.setLineDash([16, 14]);
    g.beginPath();
    g.moveTo(cut, y + 36);
    g.lineTo(cut, -y - 36);
    g.stroke();
    g.setLineDash([]);

    g.fillStyle = "#e5432f";
    g.font = `900 92px ${sans}`;
    g.fillText(String(v.cost), x + 115, -42);
    g.font = `72px ${sans}`;
    g.fillText("🍅", x + 115, 58);

    g.fillStyle = "#3b2a20";
    g.font = `700 74px ${hand}`;
    const lines = wrap(g, v.text.charAt(0).toUpperCase() + v.text.slice(1), 600);
    lines.forEach((l, j) => g.fillText(l, cut + 355, (j - (lines.length - 1) / 2) * 76));
    g.restore();
  });

  g.fillStyle = "#3b2a20";
  g.font = `700 64px ${hand}`;
  g.fillText("Tomatito & Tomatita 🍅", W / 2, H - 85);

  const blob = await new Promise<Blob>((ok, ko) =>
    canvas.toBlob((b) => (b ? ok(b) : ko(new Error("toBlob"))), "image/png"),
  );
  return new File([blob], name, { type: "image/png" });
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}
