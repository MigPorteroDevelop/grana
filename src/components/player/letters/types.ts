import type { PlayerState } from "@/lib/client/api";

export type LettersState = Extract<PlayerState, { stage: "letters" }>;
export type LetterChallenge = LettersState["letters"]["challenges"][number];
