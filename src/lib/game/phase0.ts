import "server-only";
import { GameError } from "./errors";
import { matches, MIN_FREE_TEXT_WORDS, normalize, wordCount } from "./normalize";
import { award } from "./points";
import { getContent, getGame, getPhase0, nowIso, saveAnswer, updateGame } from "./repo";
import type { GameRow, Phase0Row } from "./types";

// Acciones de ella en la Fase 0 (sección 3).

function requireLetters(game: GameRow) {
  if (!game.lock_passed) throw new GameError("not_allowed", "Bloqueo sin superar");
  if (game.revealed_at) throw new GameError("not_allowed", "Ya se ha revelado el destino");
}

/** Minijuegos: el juego va en el cliente; el servidor solo lo da por superado. */
export const isMinigame = (c: Phase0Row) => c.kind === "memory" || c.kind === "catch" || c.kind === "simon";

export function nextOpenChallenge(all: Phase0Row[], solved: number[]): Phase0Row | null {
  return all.find((c) => !solved.includes(c.id)) ?? null;
}

const DESTINATION_DISABLED = true;

/** «Adivina el destino» no se abre hasta superar los minijuegos, para que no se los salte. */
export function canGuessDestination(all: Phase0Row[], solved: number[]): boolean {
  return all.every((c) => !isMinigame(c) || solved.includes(c.id));
}

// ───────── Bloqueo ─────────

export async function submitLock(answer: string) {
  const [game, content] = await Promise.all([getGame(), getContent()]);
  if (game.lock_passed) return { correct: true, text: content.lock.success };
  if (!matches(answer, content.lock.answers)) {
    await updateGame({ lock_fails: game.lock_fails + 1 });
    return { correct: false, text: content.lock.fail };
  }
  await updateGame({ lock_passed: true });
  return { correct: true, text: content.lock.success };
}

// ───────── Las 8 pruebas ─────────

export async function solve(game: GameRow, c: Phase0Row) {
  const content = await getContent();
  const points = content.letters.points_per_letter;
  await updateGame({ phase0_solved: [...game.phase0_solved, c.id] });
  await award(`phase0:${c.id}`, points);
  return { correct: true as const, letter: c.letter, points };
}

export async function submitLetterChallenge(id: number, answer: string) {
  const [game, all, content] = await Promise.all([getGame(), getPhase0(), getContent()]);
  requireLetters(game);
  const c = all.find((x) => x.id === id);
  if (!c) throw new GameError("not_found", `Prueba ${id} no existe`);
  if (game.phase0_solved.includes(id)) return { correct: true as const, letter: c.letter, points: 0 };
  if (nextOpenChallenge(all, game.phase0_solved)?.id !== id)
    throw new GameError("not_allowed", `La prueba ${id} todavía no está abierta`);
  if (isMinigame(c))
    throw new GameError("bad_request", "Los minijuegos se completan con su acción");

  const correct = c.accept_any ? wordCount(answer) >= MIN_FREE_TEXT_WORDS : matches(answer, c.answers);
  if (!correct) {
    const fails = (game.phase0_fails[String(id)] ?? 0) + 1;
    await updateGame({ phase0_fails: { ...game.phase0_fails, [String(id)]: fails } });
    const hint = c.hint && fails >= content.letters.hint_after_fails ? c.hint : null;
    return { correct: false as const, hint };
  }
  if (c.accept_any) await saveAnswer("phase0", String(id), answer.trim());
  return solve(game, c);
}

/** Minijuegos (memory, atrapa tomatitos, Simón dice): aquí solo se da por superado. */
export async function completeMinigame(id: number) {
  const [game, all] = await Promise.all([getGame(), getPhase0()]);
  requireLetters(game);
  const c = all.find((x) => x.id === id);
  if (!c || !isMinigame(c))
    throw new GameError("not_found", `La prueba ${id} no es un minijuego`);
  if (game.phase0_solved.includes(c.id)) return { correct: true as const, letter: c.letter, points: 0 };
  if (nextOpenChallenge(all, game.phase0_solved)?.id !== c.id)
    throw new GameError("not_allowed", `La prueba ${id} todavía no está abierta`);
  return solve(game, c);
}

/** Minijuego perdido: cuenta el fallo. A los 3, puede saltarlo. */
export async function failMinigame(id: number) {
  const [game, all] = await Promise.all([getGame(), getPhase0()]);
  requireLetters(game);
  const c = all.find((x) => x.id === id);
  if (!c || !isMinigame(c) || nextOpenChallenge(all, game.phase0_solved)?.id !== id) return { ok: false };
  const fails = (game.phase0_fails[String(id)] ?? 0) + 1;
  await updateGame({ phase0_fails: { ...game.phase0_fails, [String(id)]: fails } });
  return { ok: true };
}

/** Saltar un minijuego tras 3 intentos fallidos: se le da la letra igual. */
export async function skipMinigame(id: number) {
  const [game, all, content] = await Promise.all([getGame(), getPhase0(), getContent()]);
  requireLetters(game);
  const c = all.find((x) => x.id === id);
  if (!c || !isMinigame(c)) throw new GameError("not_found", `La prueba ${id} no es un minijuego`);
  if (game.phase0_solved.includes(c.id)) return { correct: true as const, letter: c.letter, points: 0 };
  if (nextOpenChallenge(all, game.phase0_solved)?.id !== c.id)
    throw new GameError("not_allowed", `La prueba ${id} todavía no está abierta`);
  if ((game.phase0_fails[String(id)] ?? 0) < content.letters.hint_after_fails)
    throw new GameError("not_allowed", "Todavía no se puede saltar");
  return solve(game, c);
}

// ───────── Anagrama ─────────

export async function submitAnagram(letters: string[]) {
  const [game, all, content] = await Promise.all([getGame(), getPhase0(), getContent()]);
  requireLetters(game);
  if (all.some((c) => !game.phase0_solved.includes(c.id)))
    throw new GameError("not_allowed", "Faltan letras");
  const attempt = normalize(letters.join("")).replace(/ /g, "");
  if (attempt !== normalize(content.anagram.word)) {
    return { correct: false as const, text: content.anagram.fail };
  }
  await updateGame({ anagram_solved: true, revealed_at: nowIso() });
  return { correct: true as const, title: content.anagram.success_title, text: content.anagram.success };
}

// ───────── Adivina el destino ─────────

export async function guessDestination(answer: string) {
  const [game, all, content] = await Promise.all([getGame(), getPhase0(), getContent()]);
  requireLetters(game);
  // Quitado de la pantalla (decidido por Miguel): ya no se puede adivinar.
  if (DESTINATION_DISABLED || !canGuessDestination(all, game.phase0_solved))
    throw new GameError("not_allowed", "Primero hay que superar los minijuegos");
  const d = content.destination;

  const kind = matches(answer, d.alhambra) ? "alhambra" : matches(answer, d.granada) ? "granada" : null;
  if (!kind) {
    await updateGame({ destination_fails: game.destination_fails + 1 });
    const wrong = d.wrong.find((w) => matches(answer, w.answers));
    return { correct: false as const, text: wrong?.text ?? d.fallback };
  }

  // Se le suman igualmente las letras que le faltaban.
  const points = content.letters.points_per_letter;
  await Promise.all(
    all
      .filter((c) => !game.phase0_solved.includes(c.id))
      .map((c) => award(`phase0:${c.id}`, points)),
  );
  await updateGame({ destination_guessed: true, revealed_at: nowIso() });
  return {
    correct: true as const,
    kind,
    // «Alhambra» → texto de acierto del anagrama; «Granada» → directa a la revelación.
    title: kind === "alhambra" ? content.anagram.success_title : null,
    text: kind === "alhambra" ? content.anagram.success : null,
  };
}

// ───────── Maleta ─────────

export async function toggleSuitcase(index: number, checked: boolean) {
  const [game, content] = await Promise.all([getGame(), getContent()]);
  if (!game.revealed_at) throw new GameError("not_allowed", "Sin revelar");
  const total = content.suitcase.items.length;
  if (!Number.isInteger(index) || index < 0 || index >= total)
    throw new GameError("bad_request", "Elemento de la maleta no válido");

  const set = new Set(game.suitcase_checked);
  if (checked) set.add(index);
  else set.delete(index);
  const list = [...set].sort((a, b) => a - b);
  const done = list.length === total;
  await updateGame({
    suitcase_checked: list,
    suitcase_done_at: done ? (game.suitcase_done_at ?? nowIso()) : game.suitcase_done_at,
  });
  return { done };
}
