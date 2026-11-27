export type GameErrorCode = "bad_request" | "not_allowed" | "not_found" | "conflict";

const STATUS: Record<GameErrorCode, number> = {
  bad_request: 400,
  not_allowed: 403,
  not_found: 404,
  conflict: 409,
};

/** Error esperado de la lógica del juego. El mensaje es para Miguel (panel/logs), no para ella. */
export class GameError extends Error {
  constructor(
    public code: GameErrorCode,
    message: string,
  ) {
    super(message);
  }
  get status() {
    return STATUS[this.code];
  }
}
