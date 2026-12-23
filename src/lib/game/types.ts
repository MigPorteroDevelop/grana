// Tipos de las filas de la base de datos y del contenido sembrado.

export type StopStatus = "hidden" | "locked" | "active" | "unlocked" | "completed";

export const STOP_IDS = {
  firstFriday: "piso",
  dinner: "cena",
  last: "alhambra", // al superarla, Miguel puede abrir el cofre del cierre
} as const;

export type ChallengeDef = {
  id: string;
  type: "photo" | "text" | "choice" | "check";
  label: string;
  required?: boolean; // por defecto true
  options?: { value: string; label: string }[];
  bonusValue?: string; // valor que da el bonus de la parada
  central?: boolean; // foto central del collage (cena)
  epilogue?: "deseo" | "antes"; // pósit del cierre
  requires?: string; // reto que tiene que estar hecho antes
  inputMode?: "numeric" | "text";
  minWords?: number; // «Guardar» bloqueado hasta escribir al menos estas palabras
};

export type PreDef = {
  type: "question" | "guess";
  prompt: string;
  answers: string[];
  success: string | null;
  fail: string;
};

export type LinkRule = { hidden?: string[]; notHidden?: string[]; text: string };

export type StopRow = {
  id: string;
  phase: number;
  ord: number;
  day: "viernes" | "sabado" | "domingo";
  day_label: string;
  day_ord: number;
  kind: "fixed" | "optional";
  name: string;
  admin_name: string;
  icon: string;
  points: number;
  bonus_points: number;
  hint: string | null;
  activation_note: { ifHidden: string; text: string } | null;
  pre: PreDef | null;
  keyword_answers: string[];
  keyword_prompt: string | null;
  keyword_hint: string | null;
  screen_title: string | null;
  screen_text: string | null;
  challenges: ChallengeDef[];
  after_photo_text: string | null;
  reward_phrase: string | null;
  reward_letter: string | null;
  links: LinkRule[];
  admin_secret: string | null;
  admin_note: string | null;
};

export type StopStateRow = {
  stop_id: string;
  status: StopStatus;
  pre_solved: boolean;
  pre_skipped: boolean;
  pre_fails: number;
  keyword_fails: number;
  activation_text: string | null;
  link_text: string | null;
  letter_released: boolean;
  letter_released_at: string | null;
  hidden_at: string | null;
  activated_at: string | null;
  unlocked_at: string | null;
  completed_at: string | null;
  updated_at: string;
};

export type Phase0Row = {
  id: number;
  letter: string;
  kind: "question" | "riddle" | "memory" | "catch" | "simon" | "final";
  icon: string;
  prompt: string | null;
  answers: string[];
  accept_any: boolean;
  hint: string | null;
};

export type GameRow = {
  id: true;
  lock_passed: boolean;
  lock_fails: number;
  phase0_solved: number[];
  phase0_fails: Record<string, number>;
  anagram_solved: boolean;
  destination_guessed: boolean;
  destination_fails: number;
  revealed_at: string | null;
  suitcase_checked: number[];
  suitcase_done_at: string | null;
  last_visit_at: string | null;
  updated_at: string;
};

export type AnswerRow = {
  id: number;
  scope: string;
  challenge_id: string;
  value: string;
  created_at: string;
};

export type PhotoRow = {
  id: string;
  kind: "challenge" | "free";
  stop_id: string | null;
  challenge_id: string | null;
  original_path: string;
  medium_path: string | null;
  thumb_path: string | null;
  mime_type: string | null;
  width: number | null;
  height: number | null;
  created_at: string;
};

export type VoucherRow = { id: number; cost: number; text: string; redeemed_at: string | null };

export type Content = {
  lock: { intro: string; question: string; yes: string; no: string; answers: string[]; fail: string; success: string };
  letters: { order: string[]; points_per_letter: number; hint_after_fails: number; skip_button: string };
  memory: { symbols: string[] };
  simon_game: { length: number; start: string; retry: string; retry_button: string };
  catch_game: {
    target: number;
    seconds: number;
    good: string;
    bad: { emoji: string; penalty: number }[];
    start: string;
    retry: string;
    retry_button: string;
  };
  anagram: { word: string; ready: string; fail: string; success_title: string; success: string };
  destination: {
    button: string;
    alhambra: string[];
    granada: string[];
    wrong: { answers: string[]; text: string }[];
    fallback: string;
  };
  revelation: {
    title: string;
    message: string;
    ticket: { header: string; destination: string; dates: string; passengers: string; stamp: string };
    button: string;
  };
  countdown: { target: string; done: string };
  suitcase: { items: string[]; done: string; button: string };
  waiting: { text: string };
  stops_common: {
    keyword_prompt: string;
    keyword_hint_after_fails: number;
    link_neutral: string;
    guess_prompt: string;
    guess_skip: string;
    panel_reminder: string;
  };
  // El cierre (sección 6.3)
  epilogue: {
    chest_text: string;
    chest_button: string;
    title: string;
    subtitle: string;
    score_label: string;
    score_button: string;
    shop_title: string;
    shop_text: string;
    next_button: string;
    question: string;
    answers_title: string;
    postit_deseo: string;
    postit_antes: string;
    postit_gustado: string;
    collage_title: string;
    collage_button: string;
    photos_button: string;
    collage_next: string;
    final_message: string;
  };
  collage: { title: string; subtitle: string; signature: string };
};
