// Normalización de respuestas (sección 2.1). Pura: se usa en el servidor y en los tests.

const PUNCTUATION = /[¡!¿?.,;:…"'«»“”‘’()\-_]/g;

export function normalize(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // tildes, diéresis y la virgulilla de la ñ (ñ → n)
    .replace(PUNCTUATION, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Número de palabras (lo que esté separado por espacios). */
export function wordCount(input: string): number {
  return input.trim().split(/\s+/).filter(Boolean).length;
}

/** Mínimo de palabras de los textos libres que dan letra (reto 8), para que no pase sin escribir la frase. */
export const MIN_FREE_TEXT_WORDS = 3;

/** ¿La respuesta coincide con alguna válida? También acepta todo junto («te quiero» = «tequiero»). */
export function matches(input: string, valid: readonly string[]): boolean {
  const n = normalize(input);
  if (!n) return false;
  const compact = n.replace(/ /g, "");
  return valid.some((v) => {
    const nv = normalize(v);
    return nv === n || nv.replace(/ /g, "") === compact;
  });
}
