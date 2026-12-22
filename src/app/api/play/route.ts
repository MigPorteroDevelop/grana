import { z } from "zod";
import { handleError, json, notFound } from "@/lib/api";
import { isPlayerRequest } from "@/lib/auth/player";
import {
  completeMinigame,
  failMinigame,
  skipMinigame,
  guessDestination,
  submitAnagram,
  submitLetterChallenge,
  submitLock,
  toggleSuitcase,
} from "@/lib/game/phase0";
import { answerQuestion, closingSeen, openChest, redeemVoucher } from "@/lib/game/closing";
import { deleteFreePhoto, finishPhoto, PHOTO_MIMES, startPhoto } from "@/lib/game/photos";
import { buildPlayerState } from "@/lib/game/player-state";
import {
  claimReward,
  skipGuess,
  submitChallengeAnswer,
  submitKeyword,
  submitPre,
} from "@/lib/game/stops";

// Todas las acciones de ella. Responde { result, state } para ahorrar una petición.

const text = z.string().max(2000);
const n = z.number().int().positive();

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("lock"), answer: text }),
  z.object({ action: z.literal("letter"), id: z.number().int(), answer: text }),
  z.object({ action: z.literal("minigame"), id: z.number().int() }),
  z.object({ action: z.literal("minigameFail"), id: z.number().int() }),
  z.object({ action: z.literal("minigameSkip"), id: z.number().int() }),
  z.object({ action: z.literal("anagram"), letters: z.array(z.string().max(2)).max(20) }),
  z.object({ action: z.literal("destination"), answer: text }),
  z.object({ action: z.literal("suitcase"), index: z.number().int(), checked: z.boolean() }),
  z.object({ action: z.literal("pre"), n, answer: text }),
  z.object({ action: z.literal("skipGuess"), n }),
  z.object({ action: z.literal("keyword"), n, answer: text }),
  z.object({ action: z.literal("answer"), n, challengeId: z.string().max(40), value: text }),
  z.object({ action: z.literal("claim"), n }),
  z.object({ action: z.literal("openChest") }),
  z.object({ action: z.literal("closingSeen") }),
  z.object({ action: z.literal("closingAnswer"), value: text }),
  z.object({ action: z.literal("redeem"), id: z.number().int() }),
  z.object({ action: z.literal("photoStart"), mime: z.enum(PHOTO_MIMES) }),
  z.object({ action: z.literal("photoDelete"), id: z.string().uuid() }),
  z.object({
    action: z.literal("photoDone"),
    id: z.uuid(),
    mime: z.enum(PHOTO_MIMES),
    width: n,
    height: n,
    takenAt: z.number().int(),
    n: n.optional(), // sin parada = foto libre
    challengeId: z.string().max(40).optional(),
  }),
]);

export type PlayAction = z.infer<typeof Action>;

async function run(a: PlayAction) {
  switch (a.action) {
    case "lock":
      return submitLock(a.answer);
    case "letter":
      return submitLetterChallenge(a.id, a.answer);
    case "minigame":
      return completeMinigame(a.id);
    case "minigameFail":
      return failMinigame(a.id);
    case "minigameSkip":
      return skipMinigame(a.id);
    case "anagram":
      return submitAnagram(a.letters);
    case "destination":
      return guessDestination(a.answer);
    case "suitcase":
      return toggleSuitcase(a.index, a.checked);
    case "pre":
      return submitPre(a.n, a.answer);
    case "skipGuess":
      return skipGuess(a.n);
    case "keyword":
      return submitKeyword(a.n, a.answer);
    case "answer":
      return submitChallengeAnswer(a.n, a.challengeId, a.value);
    case "claim":
      return claimReward(a.n);
    case "openChest":
      return openChest();
    case "closingSeen":
      return closingSeen();
    case "closingAnswer":
      return answerQuestion(a.value);
    case "redeem":
      return redeemVoucher(a.id);
    case "photoDelete":
      return deleteFreePhoto(a.id);
    case "photoStart":
      return startPhoto(a.mime);
    case "photoDone":
      return finishPhoto(a);
  }
}

export async function POST(req: Request) {
  if (!isPlayerRequest(req)) return notFound();
  const parsed = Action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "bad_request" }, 400);
  try {
    const result = await run(parsed.data);
    return json({ result, state: await buildPlayerState() });
  } catch (err) {
    return handleError(err);
  }
}
