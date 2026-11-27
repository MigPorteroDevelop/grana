import "server-only";

const required = [
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "PLAYER_TOKEN",
  "ADMIN_PIN",
  "ADMIN_SESSION_SECRET",
] as const;

type ServerEnv = Record<(typeof required)[number], string>;

let cached: ServerEnv | null = null;

export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(", ")}`);
  }
  cached = Object.fromEntries(required.map((k) => [k, process.env[k]!])) as ServerEnv;
  return cached;
}
