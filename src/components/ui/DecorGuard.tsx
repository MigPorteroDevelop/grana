"use client";

import { useEffect } from "react";

// Ningún adorno encima de un texto ni de una imagen, y sin quitar ninguno: los adornos sueltos
// llevan `data-decor` («float» si se mueven) y, si en su sitio tapan algo (letras, dibujos, fotos,
// botones, tarjetas u otro adorno), se van al hueco libre más cercano, encogiendo un poco si hace falta.
// `data-bg` marca los fondos, que no cuentan, salvo lo que lleve `data-solid` o `data-line`.
// Todo va en coordenadas de la página, así que al deslizar no se mueven de su sitio.

type Box = { l: number; t: number; r: number; b: number };
type Spot = { dx: number; dy: number; s: number };

// Con sombra o borde: tarjetas, fichas, etiquetas, el billete, la maleta…
const SOLID = 'svg, img, button, input, textarea, [data-solid], [class*="shadow"], [class*="border-"]';
const SHAPES = "path, circle, ellipse, rect, line, polygon";
const SKIP = "[data-decor], [data-bg], script, style";
const HOME: Spot = { dx: 0, dy: 0, s: 1 };
const SCALES = [1, 0.8, 0.62];
const STEP = 6;
const RISE = 14; // lo que suben los que flotan (FloatingDecor)

const hit = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
const spots = new WeakMap<HTMLElement, Spot>();

function readSolids(): Box[] {
  const solids: Box[] = [];
  const doc = document.documentElement;
  const y0 = window.scrollY;
  const end = Math.max(0, doc.scrollHeight - doc.clientHeight);
  const add = (r: DOMRect, el: Element) => {
    if (r.width <= 1 || r.height <= 1) return;
    const put = (y: number) => solids.push({ l: r.left, t: r.top + y, r: r.right, b: r.bottom + y });
    const fixed = el.closest<HTMLElement>(".fixed");
    if (!fixed) return put(y0);
    if (fixed.offsetHeight > doc.clientHeight * 0.6) return; // aviso a pantalla completa: va por encima de todo
    put(0); // contador y 📷: cuenta su sitio al principio y al final de la página
    if (end) put(end);
  };

  document.querySelectorAll(SOLID).forEach((el) => {
    if (el.closest(el.matches("[data-solid]") ? "[data-decor]" : SKIP)) return;
    // De los dibujos cuentan sus trazos, no el margen vacío de alrededor.
    const shapes = el.tagName === "svg" ? el.querySelectorAll(SHAPES) : [];
    if (shapes.length) shapes.forEach((s) => add(s.getBoundingClientRect(), el));
    else add(el.getBoundingClientRect(), el);
  });

  // El camino y el río del mapa: puntos a lo largo de la línea.
  document.querySelectorAll<SVGPathElement>("[data-line]").forEach((line) => {
    const m = line.getScreenCTM();
    const len = line.getTotalLength();
    if (!m || !len) return;
    for (let i = 0; i <= 90; i++) {
      const p = line.getPointAtLength((len * i) / 90).matrixTransform(m);
      solids.push({ l: p.x - 4, t: p.y + y0 - 4, r: p.x + 4, b: p.y + y0 + 4 });
    }
  });

  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (texts.nextNode()) {
    const node = texts.currentNode;
    const parent = node.parentElement;
    if (!parent || !node.nodeValue?.trim() || parent.closest(SKIP)) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) add(r, parent);
  }
  return solids;
}

/** Sitio original del adorno (sin moverlo ni animarlo): centro y tamaño ya girado. */
function readHome(el: HTMLElement) {
  const parent = (el.offsetParent ?? document.body).getBoundingClientRect();
  const angle = (Math.abs(parseFloat(getComputedStyle(el).rotate) || 0) * Math.PI) / 180;
  const [w, h] = [el.offsetWidth, el.offsetHeight];
  return {
    x: parent.left + el.offsetLeft + w / 2,
    y: parent.top + window.scrollY + el.offsetTop + h / 2,
    w: w * Math.cos(angle) + h * Math.sin(angle),
    h: h * Math.cos(angle) + w * Math.sin(angle),
  };
}

function check() {
  const decor = [...document.querySelectorAll<HTMLElement>("[data-decor]")];
  if (!decor.length) return;
  const solids = readSolids();
  const doc = document.documentElement;
  const column = Math.min(doc.clientWidth, 480);
  const page: Box = {
    l: (doc.clientWidth - column) / 2,
    t: 0,
    r: (doc.clientWidth + column) / 2,
    b: doc.scrollHeight,
  };

  // Primero las pegatinas fijas; los iconos que flotan se reparten el hueco que quede.
  const isFloat = (el: HTMLElement) => el.dataset.decor === "float";
  decor.sort((a, b) => Number(isFloat(a)) - Number(isFloat(b)));

  for (const el of decor) {
    const home = readHome(el);
    if (!home.w) continue;
    const rise = isFloat(el) ? RISE : 0;
    const clip = el.closest("[data-bg]")?.getBoundingClientRect();
    const area = clip
      ? { l: clip.left, t: clip.top + window.scrollY, r: clip.right, b: clip.bottom + window.scrollY }
      : page;
    const at = ({ dx, dy, s }: Spot, pad: number): Box => ({
      l: home.x + dx - (home.w * s) / 2 - pad,
      t: home.y + dy - (home.h * s) / 2 - rise * s - pad,
      r: home.x + dx + (home.w * s) / 2 + pad,
      b: home.y + dy + (home.h * s) / 2 + pad,
    });
    const free = (spot: Spot, pad: number) => {
      const own = at(spot, pad);
      return !solids.some((s) => hit(own, s));
    };
    const inside = (b: Box) => b.l >= area.l && b.r <= area.r && b.t >= area.t && b.b <= area.b;

    // Hueco más cercano; encoger cuesta como alejarse, para que no se vayan a la otra punta.
    const search = () => {
      let best: Spot | null = null;
      let cost = Infinity;
      const reach = doc.clientHeight;
      for (const s of SCALES) {
        const extra = (1 - s) * 500;
        for (let dy = -reach; dy <= reach; dy += STEP) {
          for (let x = area.l; x <= area.r; x += STEP) {
            const spot = { dx: x - home.x, dy, s };
            const c = Math.hypot(spot.dx, dy) + extra;
            if (c < cost && inside(at(spot, 1)) && free(spot, 4)) {
              best = spot;
              cost = c;
            }
          }
        }
      }
      return best;
    };

    const now = spots.get(el);
    const spot =
      now && now !== HOME
        ? free(HOME, 6) // con margen, para que no vaya y venga
          ? HOME
          : free(now, 1) && inside(at(now, 0))
            ? now
            : search()
        : free(HOME, 0)
          ? HOME
          : search();

    if (spot) {
      if (spot !== now) {
        spots.set(el, spot);
        el.style.translate = `${spot.dx}px ${spot.dy}px`;
        el.style.scale = `${spot.s}`;
      }
      solids.push(at(spot, 2));
    }
    el.toggleAttribute("data-placed", !!spot); // sin ningún hueco en toda la página, no se ve
  }
}

export function DecorGuard() {
  useEffect(() => {
    let frame = 0;
    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
    };
    run();
    const id = setInterval(run, 400);
    window.addEventListener("resize", run);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(id);
      window.removeEventListener("resize", run);
    };
  }, []);
  return null;
}
