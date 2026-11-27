// Textos de enlace (sección 2.4) y texto previo de la cena (5.5). Puro.
import type { StopRow } from "./types";

function ruleMatches(
  rule: { hidden?: string[]; notHidden?: string[] },
  hidden: ReadonlySet<string>,
): boolean {
  return (
    (rule.hidden ?? []).every((id) => hidden.has(id)) &&
    (rule.notHidden ?? []).every((id) => !hidden.has(id))
  );
}

/** Texto de enlace al completar la parada. null si la parada no tiene enlace (epílogo). */
export function pickLink(
  stop: Pick<StopRow, "links">,
  hidden: ReadonlySet<string>,
  neutral: string,
): string | null {
  if (!stop.links.length) return null;
  return stop.links.find((r) => ruleMatches(r, hidden))?.text ?? neutral;
}

/** Texto que sale antes de la pista al activar (cena si el atardecer está oculto). */
export function pickActivationText(
  stop: Pick<StopRow, "activation_note">,
  hidden: ReadonlySet<string>,
): string | null {
  const note = stop.activation_note;
  return note && hidden.has(note.ifHidden) ? note.text : null;
}
