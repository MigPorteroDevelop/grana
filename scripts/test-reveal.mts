// SOLO PARA PRUEBAS: reinicia la partida y la deja justo después de la revelación
// (bloqueo pasado, destino acertado = 40 🍅, maleta completa, paradas bloqueadas).
//   npm run test:reveal
process.loadEnvFile(".env.local");

const admin = await import("@/lib/game/admin");
const p0 = await import("@/lib/game/phase0");
const { getContent } = await import("@/lib/game/repo");
const { totalTomatoes } = await import("@/lib/game/points");

await admin.resetAll();
await p0.submitLock("sí");
for (const id of [1, 2]) await p0.completeMinigame(id);
await p0.guessDestination("granada");
const { suitcase } = await getContent();
for (let i = 0; i < suitcase.items.length; i++) await p0.toggleSuitcase(i, true);
console.log(`Listo: revelado, maleta completa, ${await totalTomatoes()} 🍅`);
