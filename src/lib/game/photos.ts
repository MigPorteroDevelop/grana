import "server-only";
import { randomUUID } from "node:crypto";
import { GameError } from "./errors";
import { notifyPlayer } from "./realtime";
import { db, deletePhotos, getGame, getPhotos, getStops, getStopStates, must } from "./repo";
import { STOP_IDS, type PhotoRow, type StopRow, type StopStateRow } from "./types";

// Fotos (sección 10.1). El móvil las sube directamente a Storage con URLs firmadas de subida
// (Vercel no deja pasar cuerpos de más de 4,5 MB). Dos pasos:
//   1. startPhoto  → el servidor decide las rutas y firma las subidas
//   2. finishPhoto → comprueba que han llegado y crea la fila

const BUCKET = "photos";
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
export type PhotoMime = keyof typeof EXT;
export const PHOTO_MIMES = Object.keys(EXT) as [PhotoMime, ...PhotoMime[]];

const pathsFor = (id: string, mime: PhotoMime) => ({
  original: `original/${id}.${EXT[mime]}`,
  medium: `medium/${id}.jpg`,
  thumb: `thumb/${id}.jpg`,
});

/** Se pueden subir fotos desde que Miguel activa la primera parada (sección 2.8 bis). */
export function photosOpen(states: Map<string, StopStateRow>) {
  return [...states.values()].some((s) => s.status !== "locked" && s.status !== "hidden");
}

/** Tope de fotos del finde: el del collage. */
export const MAX_PHOTOS = 30;

/**
 * El botón 📷 de fotos libres. Se quita al acabar el viaje (Alhambra superada) y cuando las libres
 * llenan su hueco: se guarda sitio para la foto de cada reto de las paradas que no están ocultas,
 * así entre todas nunca pasan de MAX_PHOTOS y los retos siempre se pueden hacer.
 */
export function freePhotoOpen(stops: StopRow[], states: Map<string, StopStateRow>, photos: PhotoRow[]) {
  if (!photosOpen(states) || states.get(STOP_IDS.last)?.status === "completed") return false;
  const slots = stops
    .filter((s) => s.phase > 0 && states.get(s.id)?.status !== "hidden")
    .reduce((n, s) => n + s.challenges.filter((c) => c.type === "photo").length, 0);
  return photos.filter((x) => x.kind === "free").length < MAX_PHOTOS - slots;
}

export async function startPhoto(mime: PhotoMime) {
  const [game, states] = await Promise.all([getGame(), getStopStates()]);
  if (!game.revealed_at || !photosOpen(states)) throw new GameError("not_allowed", "Aún no se pueden subir fotos");
  const id = randomUUID();
  const paths = pathsFor(id, mime);
  const sign = async (path: string) => {
    const { data, error } = await db().storage.from(BUCKET).createSignedUploadUrl(path);
    if (error) throw new Error(`Storage sign upload: ${error.message}`);
    return { path, token: data.token };
  };
  const [original, medium, thumb] = await Promise.all([sign(paths.original), sign(paths.medium), sign(paths.thumb)]);
  return { id, original, medium, thumb };
}

export async function finishPhoto(p: {
  id: string;
  mime: PhotoMime;
  width: number;
  height: number;
  takenAt: number;
  n?: number;
  challengeId?: string;
}) {
  const [stops, states, photos] = await Promise.all([getStops(), getStopStates(), getPhotos()]);
  if (photos.some((x) => x.id === p.id)) return { ok: true as const }; // reintento
  if (!photosOpen(states)) throw new GameError("not_allowed", "Aún no se pueden subir fotos");

  const paths = pathsFor(p.id, p.mime);
  const found = await Promise.all(
    Object.values(paths).map(async (path) => (await db().storage.from(BUCKET).exists(path)).data),
  );
  if (found.some((ok) => !ok)) throw new GameError("bad_request", "La foto no ha llegado entera");

  // Si la parada ya no está abierta (Miguel la ha ocultado mientras subía), no se pierde: queda libre.
  const stop = stops.find((s) => s.ord === p.n);
  const c =
    stop && states.get(stop.id)?.status === "unlocked"
      ? stop.challenges.find((x) => x.id === p.challengeId && x.type === "photo")
      : undefined;

  // La hora de la foto (una de la galería puede ser de ayer), si es del finde; si no, la de ahora.
  const now = Date.now();
  const firstActive = Math.min(
    ...[...states.values()].flatMap((s) => (s.activated_at ? [new Date(s.activated_at).getTime()] : [])),
  );
  // Libre (no de una parada que se acaba de ocultar): solo si el botón 📷 sigue disponible.
  if (!c && !p.challengeId && !freePhotoOpen(stops, states, photos)) {
    await db().storage.from(BUCKET).remove(Object.values(paths));
    throw new GameError("not_allowed", "Ya no se pueden subir más fotos");
  }

  const at = !c && p.takenAt >= firstActive && p.takenAt <= now ? p.takenAt : now;

  must(
    await db().from("photos").insert({
      id: p.id,
      kind: c ? "challenge" : "free",
      stop_id: c ? stop!.id : null,
      challenge_id: c?.id ?? null,
      original_path: paths.original,
      medium_path: paths.medium,
      thumb_path: paths.thumb,
      mime_type: p.mime,
      width: p.width,
      height: p.height,
      created_at: new Date(at).toISOString(),
    }),
    "photo insert",
  );
  // Un reto, una foto: si la cambia, la anterior se borra.
  if (c) await deletePhotos(photos.filter((x) => x.kind === "challenge" && x.stop_id === stop!.id && x.challenge_id === c.id));
  return { ok: true as const };
}

/**
 * Borrar una foto libre (desde «Mis fotos 🗂️» de ella o desde el panel). Las de los retos no: esas
 * se cambian en su parada. Sale del collage y de la descarga, y deja hueco para otra.
 */
export async function deleteFreePhoto(id: string, fromPanel = false) {
  const p = (await getPhotos()).find((x) => x.id === id);
  if (p && p.kind !== "free") throw new GameError("not_allowed", "Solo se borran fotos libres");
  if (p) await deletePhotos([p]);
  if (fromPanel) await notifyPlayer();
  return { ok: true as const };
}

// ───────── URLs firmadas de lectura ─────────

const TTL_S = 60 * 60 * 24;
const cache = new Map<string, { url: string; until: number }>();

/** Firma rutas del bucket privado. Se reutilizan mientras valen, para no recargar las imágenes. */
export async function signPaths(paths: (string | null | undefined)[]): Promise<Map<string, string>> {
  const now = Date.now();
  const wanted = [...new Set(paths.filter((p): p is string => !!p))];
  const missing = wanted.filter((p) => (cache.get(p)?.until ?? 0) < now);
  if (missing.length) {
    const { data, error } = await db().storage.from(BUCKET).createSignedUrls(missing, TTL_S);
    if (error) throw new Error(`Storage sign: ${error.message}`);
    for (const d of data)
      if (d.path && d.signedUrl) cache.set(d.path, { url: d.signedUrl, until: now + (TTL_S * 1000) / 2 });
  }
  return new Map(wanted.flatMap((p) => (cache.has(p) ? [[p, cache.get(p)!.url] as const] : [])));
}

/** La foto de un reto (la última, si hubiera varias). */
export function challengePhoto(photos: PhotoRow[], stopId: string, challengeId: string) {
  return photos.findLast((p) => p.kind === "challenge" && p.stop_id === stopId && p.challenge_id === challengeId);
}

// ───────── Collage y descargas (secciones 10.2 y 10.3) ─────────

export type CollagePhoto = {
  id: string;
  kind: "challenge" | "free";
  central: boolean; // la de la cena: en el centro y más grande
  caption: string; // «Tetería · viernes» o, las libres, solo «Sábado»
  at: string;
  width: number | null;
  height: number | null;
  medium: string; // ~1200 px, para dibujar el collage
  original: string; // resolución original, para descargar
  fileName: string; // 01_viernes_piso.jpg · libre_sabado_1342.jpg
};

const madrid = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", ...opts }).format(new Date(iso));
const slug = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Todas las fotos (retos y libres), en orden cronológico y con sus URLs firmadas. */
export async function collagePhotos(): Promise<CollagePhoto[]> {
  const [photos, stops] = await Promise.all([getPhotos(), getStops()]);
  const sorted = [...photos].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const urls = await signPaths(sorted.flatMap((p) => [p.medium_path, p.original_path]));
  let n = 0;
  return sorted.flatMap((p) => {
    const original = urls.get(p.original_path);
    if (!original) return [];
    const ext = p.original_path.split(".").pop() ?? "jpg";
    const stop = p.kind === "challenge" ? stops.find((s) => s.id === p.stop_id) : undefined;
    const weekday = madrid(p.created_at, { weekday: "long" });
    const day = stop?.day_label ?? weekday.charAt(0).toUpperCase() + weekday.slice(1);
    const hhmm = madrid(p.created_at, { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", "");
    return [
      {
        id: p.id,
        kind: stop ? "challenge" : "free",
        central: !!stop?.challenges.find((c) => c.id === p.challenge_id)?.central,
        caption: stop ? `${stop.name} · ${day.toLowerCase()}` : day,
        at: p.created_at,
        width: p.width,
        height: p.height,
        medium: (p.medium_path && urls.get(p.medium_path)) || original,
        original,
        fileName: stop
          ? `${String(++n).padStart(2, "0")}_${stop.day}_${stop.id}.${ext}`
          : `libre_${slug(day)}_${hhmm}.${ext}`,
      },
    ];
  });
}
