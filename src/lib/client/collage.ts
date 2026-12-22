"use client";

// Collage del cierre (sección 10.2): vertical 1080 × 1920, dibujado en <canvas> y exportado a PNG.
// Se calcula una vez el «plano» (dónde va cada cosa) y luego se pinta fotograma a fotograma para
// que las polaroids vayan cayendo una a una. La semilla es fija: sale igual cada vez.

export const W = 1080;
export const H = 1920;

export type CollagePhotoIn = {
  id: string;
  kind: "challenge" | "free";
  central: boolean;
  caption: string;
  at: string;
  medium: string;
};
export type CollageNote = { title: string; text: string };
export type CollageInput = {
  title: string;
  subtitle: string;
  signature: string;
  score: number;
  photos: CollagePhotoIn[];
  notes: CollageNote[]; // vacío = versión solo fotos
};
export type Art = { tomatitos: HTMLImageElement | null; skyline: HTMLImageElement | null };

const C = {
  paper: "#fbf3e4",
  ink: "#3b2a20",
  tomato: "#e5432f",
  leaf: "#4f9a3a",
  terra: "#c0673e",
  tapes: ["rgba(229,67,47,0.55)", "rgba(79,154,58,0.5)", "rgba(240,180,60,0.6)", "rgba(90,160,210,0.5)", "rgba(192,103,62,0.5)"],
  notes: ["#fff1a8", "#ffd3c9", "#d8ecc4"],
};

const TOP = 300; // debajo de la cabecera
const BOTTOM = H - 290; // encima del pie
const SIDE = 40;

// ───────── Azar con semilla ─────────

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────── Plano ─────────

type Box = { x: number; y: number; w: number; h: number };
export type Piece =
  | { type: "photo"; photo: CollagePhotoIn; img: HTMLImageElement | null; big: boolean; cx: number; cy: number; w: number; h: number; win: number; rot: number; tape: string }
  | { type: "note"; note: CollageNote; cx: number; cy: number; w: number; h: number; rot: number; tape: string; color: string };
export type Sticker = { kind: string; x: number; y: number; size: number; rot: number };
export type Plan = { pieces: Piece[]; stickers: Sticker[]; doodles: Sticker[] };

type Item = { kind: "photo"; photo: CollagePhotoIn; img: HTMLImageElement | null } | { kind: "note"; note: CollageNote };

// Proporción del hueco de la foto (ancho/alto), recortada a algo razonable.
const ratioOf = (img: HTMLImageElement | null) =>
  img && img.naturalWidth && img.naturalHeight ? Math.min(1.33, Math.max(0.75, img.naturalWidth / img.naturalHeight)) : 0.8;

/** Polaroid que cabe en w × h: marco con más margen abajo para el pie. */
function polaroidSize(ratio: number, maxW: number, maxH: number) {
  // ancho total = win/(1-2·0,06); alto = win/ratio + 0,06·ancho + 0,2·ancho
  const k = 1 / 0.88;
  const hFor = (w: number) => (w / k) / ratio + 0.26 * w;
  let w = maxW;
  if (hFor(w) > maxH) w = maxH / (1 / (k * ratio) + 0.26);
  return { w, h: hFor(w), win: w / k };
}

/** Alto que necesita una frase con su letra «cómoda» (la misma cuenta que al dibujarla). */
function noteHeight(g: CanvasRenderingContext2D, note: CollageNote, w: number) {
  const { hand, sans } = fonts();
  const m = w * 0.09;
  const ts = Math.max(13, w * 0.062);
  g.font = `800 ${ts}px ${sans}`;
  const title = Math.min(3, wrap(g, note.title, w - 2 * m).length);
  const size = w * 0.13;
  g.font = `700 ${size}px ${hand}`;
  const lines = wrap(g, note.text, w - 2 * m).length;
  return m + title * ts * 1.2 + w * 0.03 + lines * size * 1.1 + m;
}

function noteSize(maxW: number, maxH: number) {
  const s = Math.min(maxW, maxH);
  return { w: s, h: s };
}

/** Reparte k cosas en una rejilla dentro de la caja, con las celdas lo más grandes posible. */
function grid(k: number, box: Box) {
  let best = { cols: 1, rows: k, size: 0 };
  for (let cols = 1; cols <= 6; cols++) {
    const rows = Math.ceil(k / cols);
    const cw = box.w / cols;
    const ch = box.h / rows;
    const size = Math.min(cw, ch * 0.82); // ancho que tendría una polaroid vertical
    const waste = cols * rows - k;
    if (size - waste * 4 > best.size) best = { cols, rows, size: size - waste * 4 };
  }
  return best;
}

/** Como mucho 30 fotos en el collage: todas las de reto y, de las libres, una muestra repartida en el tiempo.
 *  (La descarga de «todas las fotos» sí lleva todas.) */
export const MAX_PHOTOS = 30;
function capPhotos(photos: CollagePhotoIn[]) {
  if (photos.length <= MAX_PHOTOS) return photos;
  const challenge = photos.filter((p) => p.kind === "challenge");
  const free = photos.filter((p) => p.kind === "free");
  const room = Math.max(0, MAX_PHOTOS - challenge.length);
  const keep = new Set(Array.from({ length: room }, (_, i) => free[Math.floor(((i + 0.5) * free.length) / room)]));
  return photos.filter((p) => p.kind === "challenge" || keep.has(p));
}

export function makePlan(input: CollageInput, imgs: Map<string, HTMLImageElement | null>): Plan {
  const rand = rng(2027);
  const r = (a: number, b: number) => a + rand() * (b - a);
  const tape = () => C.tapes[Math.floor(rand() * C.tapes.length)];

  const photos = capPhotos(input.photos);
  const centralPhoto =
    photos.find((p) => p.central) ?? photos.findLast((p) => p.kind === "challenge") ?? photos.at(-1) ?? null;
  const rest: Item[] = photos.filter((p) => p !== centralPhoto).map((p) => ({ kind: "photo", photo: p, img: imgs.get(p.id) ?? null }));
  const notes: Item[] = input.notes.map((note) => ({ kind: "note", note }));

  const pieces: Piece[] = [];
  const area: Box = { x: SIDE, y: TOP, w: W - 2 * SIDE, h: BOTTOM - TOP };
  const GAP = 26;
  const n = rest.length + notes.length;

  // Foto central: más grande cuantas menos cosas haya alrededor.
  let centralBox: Box | null = null;
  if (centralPhoto) {
    const img = imgs.get(centralPhoto.id) ?? null;
    // Con frases, la central algo más estrecha: los lados son para ellas.
    const maxW = Math.min(notes.length ? 540 : 999, n <= 4 ? 700 : n <= 10 ? 600 : n <= 18 ? 520 : 480);
    const maxH = n === 0 ? area.h - 40 : n <= 4 ? 820 : n <= 10 ? 700 : n <= 18 ? 620 : 560;
    const s = polaroidSize(ratioOf(img), maxW, maxH);
    const cy = TOP + area.h / 2 + (n ? 10 : 0);
    centralBox = { x: W / 2 - s.w / 2, y: cy - s.h / 2, w: s.w, h: s.h };
    pieces.push({ type: "photo", photo: centralPhoto, img, big: true, cx: W / 2, cy, ...s, rot: r(-2.5, 2.5), tape: tape() });
  }

  // Zonas alrededor de la central: arriba, a los lados (solo si hay muchas cosas o hay frases) y abajo.
  type Band = { box: Box; items: Item[] };
  let bands: Band[];
  if (!centralBox) bands = [{ box: area, items: [] }];
  else {
    const top: Band = { box: { ...area, h: centralBox.y - GAP - TOP }, items: [] };
    const yb = centralBox.y + centralBox.h + GAP;
    const bottom: Band = { box: { ...area, y: yb, h: BOTTOM - yb }, items: [] };
    const sideW = (area.w - centralBox.w) / 2 - GAP;
    const sides = (n > 12 || notes.length > 0) && sideW >= 170;
    const side = (x: number): Band => ({ box: { x, y: centralBox!.y, w: sideW, h: centralBox!.h }, items: [] });
    bands = sides ? [top, side(SIDE), side(W - SIDE - sideW), bottom] : [top, bottom];
  }
  // Las frases, solas a los lados de la central (equilibrando lo que ocupan); si no hay lados, entre las fotos.
  const sideBands = bands.length === 4 ? [bands[1], bands[2]] : [];
  const looseNotes: Item[] = [];
  const measure = document.createElement("canvas").getContext("2d")!;
  const need = (it: Item, w: number) => (it.kind === "note" ? noteHeight(measure, it.note, w) : 0);
  if (sideBands.length) {
    const load = [0, 0];
    for (const it of notes) {
      const side = load[0] <= load[1] ? 0 : 1;
      sideBands[side].items.push(it);
      load[side] += need(it, sideBands[side].box.w);
    }
  } else looseNotes.push(...notes);
  // Las fotos, repartidas según el sitio libre de cada zona y en orden cronológico (arriba → lados → abajo).
  // Si en los lados hay frases, allí no van fotos.
  const free = bands.map((b) => (b.items.length ? 0 : b.box.w * b.box.h));
  const sum = free.reduce((a, b) => a + b, 0) || 1;
  const quota = free.map((f) => Math.floor((f / sum) * rest.length));
  // Lo que sobra del reparto: arriba, abajo y, si están libres, los lados.
  const order = [0, bands.length - 1, 1, 2].filter((i, j, all) => i < bands.length && all.indexOf(i) === j && free[i] > 0);
  for (let k = rest.length - quota.reduce((a, b) => a + b, 0), i = 0; k > 0 && order.length; k--, i++) quota[order[i % order.length]]++;
  let next = 0;
  bands.forEach((b, i) => {
    b.items.push(...rest.slice(next, next + quota[i]));
    next += quota[i];
  });
  looseNotes.forEach((it, i) => {
    const b = bands[i % bands.length];
    b.items.splice(Math.floor(b.items.length / 2), 0, it);
  });

  for (const { items, box } of bands) {
    if (!items.length || box.h < 60) continue;
    if (items.every((it) => it.kind === "note")) {
      // Columna de frases: cada una tan alta como pida su texto (si no caben, se reparten el alto).
      const w = box.w * 0.94;
      const gap = 22;
      const wanted = items.map((it) => Math.max(w * 0.6, need(it, w)));
      const room = box.h - gap * (items.length - 1);
      // Reparto justo: las cortas se quedan con lo que piden y las largas se reparten el resto.
      const hs = new Array<number>(items.length);
      let left = room;
      let k = items.length;
      for (const i of wanted.map((_, i) => i).sort((a, b) => wanted[a] - wanted[b])) {
        hs[i] = Math.min(wanted[i], left / k);
        left -= hs[i];
        k--;
      }
      let y = box.y + Math.max(0, (room - hs.reduce((a, b) => a + b, 0)) / 2);
      items.forEach((it, i) => {
        if (it.kind !== "note") return;
        pieces.push({ type: "note", note: it.note, cx: box.x + box.w / 2, cy: y + hs[i] / 2, w, h: hs[i], rot: r(-3, 3), tape: tape(), color: C.notes[(i + (box.x > W / 2 ? 1 : 0)) % 3] });
        y += hs[i] + gap;
      });
      continue;
    }
    const g = grid(items.length, box);
    const cw = box.w / g.cols;
    const ch = box.h / g.rows;
    items.forEach((it, i) => {
      const row = Math.floor(i / g.cols);
      const inRow = row === g.rows - 1 ? items.length - row * g.cols : g.cols;
      const col = i % g.cols;
      const offset = ((g.cols - inRow) * cw) / 2; // última fila, centrada
      const cx = box.x + offset + cw * (col + 0.5) + r(-0.05, 0.05) * cw;
      const cy = box.y + ch * (row + 0.5) + r(-0.04, 0.04) * ch;
      const rot = r(-7, 7);
      if (it.kind === "note") {
        const s = noteSize(cw * 0.92, ch * 0.92);
        pieces.push({ type: "note", note: it.note, cx, cy, ...s, rot: rot * 0.6, tape: tape(), color: C.notes[i % 3] });
      } else {
        const scale = it.photo.kind === "free" ? 0.8 : 0.95; // las libres, más pequeñas
        const s = polaroidSize(ratioOf(it.img), cw * scale, ch * scale);
        pieces.push({ type: "photo", photo: it.photo, img: it.img, big: false, cx, cy, ...s, rot, tape: tape() });
      }
    });
  }

  // Adornos: solo en huecos libres (que no toquen fotos, notas ni textos).
  const taken: Box[] = [
    { x: 60, y: 40, w: W - 120, h: 240 }, // cabecera
    { x: 60, y: H - 270, w: W - 120, h: 250 }, // pie
    ...pieces.map((p) => {
      const ext = (p.w + p.h) * 0.08; // por el giro
      return { x: p.cx - p.w / 2 - ext, y: p.cy - p.h / 2 - ext, w: p.w + 2 * ext, h: p.h + 2 * ext };
    }),
  ];
  const fits = (b: Box) =>
    b.x >= 4 && b.y >= 4 && b.x + b.w <= W - 4 && b.y + b.h <= H - 4 &&
    !taken.some((t) => b.x < t.x + t.w && b.x + b.w > t.x && b.y < t.y + t.h && b.y + b.h > t.y);
  const place = (kinds: string[], sizes: number[]) => {
    const out: Sticker[] = [];
    for (const kind of kinds) {
      let done = false;
      for (const size of sizes) {
        for (let tries = 0; tries < 400 && !done; tries++) {
          const x = r(0, W - size);
          const y = r(0, H - size);
          const b = { x, y, w: size, h: size };
          if (fits(b)) {
            out.push({ kind, x: x + size / 2, y: y + size / 2, size, rot: r(-15, 15) });
            taken.push(b);
            done = true;
          }
        }
        if (done) break;
      }
    }
    return out;
  };
  const stickers = place(["alhambra", "tetera", "pavo", "churro", "moto", "granada", "corazon", "granada", "corazon"], [110, 86, 64, 48]);
  const doodles = place(["star", "arrow", "star", "heart", "star", "arrow", "star", "heart"], [60, 44, 32]);
  return { pieces, stickers, doodles };
}

// ───────── Dibujo ─────────

function fonts() {
  const css = getComputedStyle(document.documentElement);
  return {
    hand: css.getPropertyValue("--font-caveat").trim() || "cursive",
    sans: css.getPropertyValue("--font-nunito").trim() || "sans-serif",
  };
}

export async function loadFonts() {
  const { hand, sans } = fonts();
  await Promise.all([document.fonts.load(`700 80px ${hand}`), document.fonts.load(`800 40px ${sans}`)]).catch(() => {});
  await document.fonts.ready;
}

export function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
}

/** Pieza dibujada aparte una sola vez (sin girar), para que la animación vaya fluida. */
export function renderPiece(p: Piece): HTMLCanvasElement {
  const { hand, sans } = fonts();
  const pad = 40;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(p.w + pad * 2);
  cv.height = Math.ceil(p.h + pad * 2);
  const g = cv.getContext("2d")!;
  g.translate(pad, pad);
  g.shadowColor = "rgba(59,42,32,0.35)";
  g.shadowBlur = 18;
  g.shadowOffsetY = 8;

  if (p.type === "photo") {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, p.w, p.h);
    g.shadowColor = "transparent";
    const m = p.w * 0.06;
    const winH = p.h - m - 0.2 * p.w;
    if (p.img) {
      // Recorte tipo «cover».
      const ir = p.img.naturalWidth / p.img.naturalHeight;
      const wr = p.win / winH;
      let sw = p.img.naturalWidth;
      let sh = p.img.naturalHeight;
      if (ir > wr) sw = sh * wr;
      else sh = sw / wr;
      g.drawImage(p.img, (p.img.naturalWidth - sw) / 2, (p.img.naturalHeight - sh) / 2, sw, sh, m, m, p.win, winH);
    } else {
      g.fillStyle = "#eadfcb";
      g.fillRect(m, m, p.win, winH);
    }
    g.fillStyle = C.ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    // En la central, el pie se aparta para dejar sitio al corazón.
    const heart = p.big ? p.w * 0.13 : 0;
    g.font = `700 ${Math.max(18, p.w * 0.085)}px ${hand}`;
    g.fillText(p.photo.caption, p.w / 2 - heart / 2, p.h - 0.1 * p.w, p.w - 2 * m - heart);
    if (p.big) {
      g.font = `${heart}px sans-serif`;
      g.fillText("❤️", p.w - m * 0.6, p.h - 0.1 * p.w);
    }
  } else {
    g.fillStyle = p.color;
    g.fillRect(0, 0, p.w, p.h);
    g.shadowColor = "transparent";
    const m = p.w * 0.09;
    g.fillStyle = "rgba(59,42,32,0.6)";
    g.textBaseline = "top";
    const ts = Math.max(13, p.w * 0.062);
    g.font = `800 ${ts}px ${sans}`;
    const titleLines = wrap(g, p.note.title, p.w - 2 * m).slice(0, 3);
    titleLines.forEach((l, i) => g.fillText(l, m, m + i * ts * 1.2));
    const top = m + titleLines.length * ts * 1.2 + p.w * 0.03;
    // La frase, lo más grande que quepa.
    g.fillStyle = C.ink;
    const maxH = p.h - top - m;
    let size = p.w * 0.13;
    let lines: string[] = [];
    for (; size > 14; size *= 0.92) {
      g.font = `700 ${size}px ${hand}`;
      lines = wrap(g, p.note.text, p.w - 2 * m);
      if (lines.length * size * 1.1 <= maxH) break;
    }
    const fit = Math.max(1, Math.floor(maxH / (size * 1.1)));
    if (lines.length > fit) lines = [...lines.slice(0, fit - 1), lines[fit - 1] + "…"];
    lines.forEach((l, i) => g.fillText(l, m, top + i * size * 1.1));
  }
  // Washi tape arriba.
  g.save();
  g.translate(p.w / 2, 0);
  g.rotate(((p.rot > 0 ? -1 : 1) * 4 * Math.PI) / 180);
  g.fillStyle = p.tape;
  const tw = Math.min(160, p.w * 0.38);
  g.fillRect(-tw / 2, -p.w * 0.04, tw, p.w * 0.09);
  g.restore();
  return cv;
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > max) {
        out.push(line);
        line = word;
      } else line = next;
    }
    if (line) out.push(line);
  }
  return out;
}

/** Fondo, cabecera y pie (lo que no se anima). */
export function drawBase(g: CanvasRenderingContext2D, input: CollageInput, art: Art) {
  const { hand, sans } = fonts();
  g.fillStyle = C.paper;
  g.fillRect(0, 0, W, H);

  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = C.tomato;
  g.font = `700 124px ${hand}`;
  g.fillText(input.title, W / 2, 125, W - 120);
  // Subrayado a rotulador.
  const tw = Math.min(W - 160, g.measureText(input.title).width);
  g.strokeStyle = C.tomato;
  g.lineWidth = 9;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(W / 2 - tw / 2, 196);
  g.bezierCurveTo(W / 2 - tw / 6, 186, W / 2 + tw / 6, 208, W / 2 + tw / 2, 192);
  g.stroke();
  g.fillStyle = "rgba(59,42,32,0.72)";
  g.font = `800 46px ${sans}`;
  g.fillText(input.subtitle, W / 2, 252);

  // Pie: los tomatitos con el total y la firma.
  const fy = H - 150;
  if (art.tomatitos) {
    const h = 190;
    const w = (art.tomatitos.naturalWidth / art.tomatitos.naturalHeight) * h || 230;
    g.drawImage(art.tomatitos, 300 - w / 2, fy - h / 2, w, h);
  }
  g.textAlign = "left";
  g.fillStyle = C.tomato;
  g.font = `700 74px ${hand}`;
  g.fillText(`🍅 × ${input.score} tomatitos`, 470, fy - 40, W - 500);
  g.fillStyle = C.ink;
  g.font = `700 62px ${hand}`;
  g.fillText(input.signature, 470, fy + 45, W - 500);
}

export function drawPiece(g: CanvasRenderingContext2D, p: Piece, cv: HTMLCanvasElement, t = 1) {
  const e = 1 - Math.pow(1 - t, 3);
  g.save();
  g.globalAlpha = Math.min(1, t * 2);
  g.translate(p.cx, p.cy - (1 - e) * 70);
  g.rotate((p.rot * Math.PI) / 180);
  const s = 1.25 - 0.25 * e;
  g.scale(s, s);
  g.drawImage(cv, -cv.width / 2, -cv.height / 2);
  g.restore();
}

const EMOJI: Record<string, string> = { pavo: "🦚", moto: "🏍️", corazon: "❤️" };

export function drawSticker(g: CanvasRenderingContext2D, s: Sticker, art: Art, alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.translate(s.x, s.y);
  g.rotate((s.rot * Math.PI) / 180);
  const z = s.size;
  g.textAlign = "center";
  g.textBaseline = "middle";
  switch (s.kind) {
    case "alhambra":
      if (art.skyline) g.drawImage(art.skyline, -z * 0.7, -z * 0.3, z * 1.4, z * 0.42 * 1.4);
      break;
    case "granada":
      g.scale(z / 24, z / 24);
      g.translate(-12, -11);
      g.fillStyle = "#c0392b";
      g.strokeStyle = C.ink;
      g.lineWidth = 1.2;
      g.fill(new Path2D("M9 3 L10.5 0 L12 3 L14 0.5 L14 4 A9 9 0 1 1 6 4 L6 0.5 L8 3 Z"));
      g.stroke(new Path2D("M9 3 L10.5 0 L12 3 L14 0.5 L14 4 A9 9 0 1 1 6 4 L6 0.5 L8 3 Z"));
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.beginPath();
      g.arc(7, 9, 2, 0, Math.PI * 2);
      g.fill();
      break;
    case "tetera": {
      // Tetera dibujada (el emoji no sale en todos los móviles).
      g.lineWidth = Math.max(2, z * 0.035);
      g.strokeStyle = C.ink;
      g.fillStyle = "#3f9fb5";
      g.beginPath();
      g.ellipse(0, z * 0.08, z * 0.32, z * 0.26, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath(); // pitorro
      g.moveTo(z * 0.26, z * 0.02);
      g.quadraticCurveTo(z * 0.42, z * 0.0, z * 0.48, -z * 0.18);
      g.lineTo(z * 0.4, -z * 0.18);
      g.quadraticCurveTo(z * 0.36, -z * 0.05, z * 0.26, z * 0.14);
      g.fill();
      g.stroke();
      g.beginPath(); // asa
      g.arc(-z * 0.34, z * 0.06, z * 0.13, Math.PI * 0.5, Math.PI * 1.5);
      g.stroke();
      g.fillStyle = "#f0b43c"; // tapa
      g.beginPath();
      g.ellipse(0, -z * 0.18, z * 0.16, z * 0.06, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(0, -z * 0.27, z * 0.05, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      break;
    }
    case "churro": {
      g.rotate(-0.5);
      g.strokeStyle = "#8a5a2b";
      g.lineCap = "round";
      g.lineWidth = z * 0.26;
      g.beginPath();
      g.moveTo(-z * 0.45, z * 0.1);
      g.quadraticCurveTo(0, -z * 0.35, z * 0.45, z * 0.1);
      g.stroke();
      g.strokeStyle = "#d9a35b";
      g.lineWidth = z * 0.18;
      g.stroke();
      g.strokeStyle = "rgba(138,90,43,0.7)";
      g.lineWidth = 2;
      for (let i = -3; i <= 3; i++) {
        const x = (i / 3.4) * z * 0.42;
        const y = z * 0.1 - (1 - Math.pow(x / (z * 0.45), 2)) * z * 0.22;
        g.beginPath();
        g.moveTo(x - 3, y - z * 0.07);
        g.lineTo(x + 3, y + z * 0.07);
        g.stroke();
      }
      break;
    }
    case "star":
    case "heart":
    case "arrow":
      g.strokeStyle = s.kind === "heart" ? "rgba(229,67,47,0.45)" : "rgba(59,42,32,0.3)";
      g.lineWidth = 3;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      if (s.kind === "star")
        for (let i = 0; i <= 10; i++) {
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const rr = i % 2 ? z * 0.2 : z * 0.46;
          g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
      else if (s.kind === "heart") {
        g.moveTo(0, z * 0.35);
        g.bezierCurveTo(-z * 0.6, -z * 0.05, -z * 0.25, -z * 0.5, 0, -z * 0.18);
        g.bezierCurveTo(z * 0.25, -z * 0.5, z * 0.6, -z * 0.05, 0, z * 0.35);
      } else {
        g.moveTo(-z * 0.45, z * 0.2);
        g.quadraticCurveTo(0, -z * 0.35, z * 0.42, 0);
        g.moveTo(z * 0.42, 0);
        g.lineTo(z * 0.2, -z * 0.04);
        g.moveTo(z * 0.42, 0);
        g.lineTo(z * 0.3, z * 0.2);
      }
      g.stroke();
      break;
    default:
      g.font = `${z * 0.8}px sans-serif`;
      g.fillText(EMOJI[s.kind] ?? "⭐", 0, 0);
  }
  g.restore();
}

/** SVG de la página (los tomatitos, la silueta) como imagen para el canvas. */
export function svgImage(svg: SVGSVGElement | null, color = C.terra): Promise<HTMLImageElement | null> {
  if (!svg) return Promise.resolve(null);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const vb = svg.viewBox.baseVal;
  if (vb && vb.width) {
    clone.setAttribute("width", String(vb.width * 4));
    clone.setAttribute("height", String(vb.height * 4));
  }
  const xml = new XMLSerializer().serializeToString(clone).replaceAll("currentColor", color);
  return loadImg(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`);
}
