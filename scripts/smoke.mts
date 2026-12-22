// Prueba de humo de la lógica del servidor contra la base de datos real.
// Juega una partida entera y la resetea al final.
//   npm run smoke
// Se niega a ejecutarse si ya hay progreso real (salvo SMOKE_FORCE=1).
import assert from "node:assert/strict";

process.loadEnvFile(".env.local");

const { db, getGame, must } = await import("@/lib/game/repo");
const { buildPlayerState } = await import("@/lib/game/player-state");
const { totalTomatoes } = await import("@/lib/game/points");
const p0 = await import("@/lib/game/phase0");
const st = await import("@/lib/game/stops");
const admin = await import("@/lib/game/admin");
const closing = await import("@/lib/game/closing");
const { GameError } = await import("@/lib/game/errors");

const step = (msg: string) => console.log(`✓ ${msg}`);
const lower = (x: unknown) => JSON.stringify(x).toLowerCase();

async function rejects(fn: () => Promise<unknown>, code: string) {
  try {
    await fn();
  } catch (e) {
    assert.ok(e instanceof GameError && e.code === code, `esperaba ${code}, salió ${e}`);
    return;
  }
  assert.fail(`esperaba error ${code}`);
}

async function fakePhoto(stopId: string, challengeId: string) {
  must(
    await db().from("photos").insert({
      kind: "challenge",
      stop_id: stopId,
      challenge_id: challengeId,
      original_path: `smoke/${stopId}-${challengeId}.jpg`,
    }),
    "fake photo",
  );
}

async function ord(id: string) {
  const r = must(await db().from("stops").select("ord").eq("id", id).single(), "ord") as { ord: number };
  return r.ord;
}

// ── Seguridad: no machacar una partida real ──
const g0 = await getGame();
if ((g0.lock_passed || (await totalTomatoes()) !== 0) && process.env.SMOKE_FORCE !== "1") {
  console.error("Hay progreso real en la base de datos. Aborto (SMOKE_FORCE=1 para forzar).");
  process.exit(1);
}
await admin.resetAll();

// ── Bloqueo ──
let s = await buildPlayerState();
assert.equal(s.stage, "lock");
const no = await p0.submitLock("NO");
assert.equal(no.correct, false);
assert.equal(no.text, "Pues es lo que hay");
assert.equal((await p0.submitLock("SÍ")).correct, true);
step("bloqueo");

// ── Letras ──
const hintOf = (r: object) => (r as { hint?: string | null }).hint;
await rejects(() => p0.submitLetterChallenge(2, "casco"), "not_allowed");
await rejects(() => p0.guessDestination("granada"), "not_allowed");
for (let i = 0; i < 2; i++) assert.equal(hintOf(await p0.submitLetterChallenge(1, "china")), null);
assert.equal(hintOf(await p0.submitLetterChallenge(1, "china")), "Drift y uwu");
s = await buildPlayerState();
assert.ok(s.stage === "letters" && s.letters.challenges[0].hint === "Drift y uwu");
assert.equal((await p0.submitLetterChallenge(1, "JAPON")).correct, true);
assert.equal((await p0.submitLetterChallenge(2, "un casco")).correct, true);
await rejects(() => p0.completeMinigame(6), "not_allowed");
await rejects(() => p0.submitLetterChallenge(3, "hoyo"), "bad_request");
assert.equal((await p0.completeMinigame(3)).letter, "L");
await rejects(() => p0.guessDestination("granada"), "not_allowed");
s = await buildPlayerState();
assert.ok(s.stage === "letters" && s.letters.destinationButton === null);
await p0.submitLetterChallenge(4, "ixil");
// Simón: no se puede saltar hasta perder 3 veces
await rejects(() => p0.skipMinigame(5), "not_allowed");
for (let i = 0; i < 3; i++) await p0.failMinigame(5);
s = await buildPlayerState();
assert.ok(s.stage === "letters" && s.letters.challenges[4].skip === "Saltar este juego ⏭️");
assert.equal((await p0.skipMinigame(5)).letter, "B");
assert.equal((await p0.completeMinigame(6)).letter, "A");
s = await buildPlayerState();
assert.ok(s.stage === "letters" && s.letters.destinationButton);
await p0.submitLetterChallenge(7, "el reloj");
await rejects(() => p0.submitAnagram(["A"]), "not_allowed");
assert.equal((await p0.submitLetterChallenge(8, "porque sí")).correct, false);
assert.equal((await p0.submitLetterChallenge(8, "  porque eres tú  ")).correct, true);
s = await buildPlayerState();
assert.ok(s.stage === "letters" && s.letters.anagram);
assert.deepEqual(s.letters.slots, ["A", "R", "L", "A", "B", "A", "M", "H"]);
assert.ok(!/granada|alhambra/.test(lower(s)), "fuga de Granada antes de la revelación");
assert.equal(await totalTomatoes(), 40);
step("8 pruebas, pista tras 3 fallos, sin fugas de Granada");

// ── Adivina el destino (fallos) y anagrama ──
assert.equal((await p0.guessDestination("Jaén")).text, "Jaén ya lo tenemos muy visto 😜");
assert.equal((await p0.guessDestination("japon")).text, "Ojalá… pero ese lo dejamos para más adelante 😉");
assert.equal((await p0.guessDestination("Sevilla")).text, "Frío, frío 🥶");
assert.equal((await p0.submitAnagram("ALHAMBAR".split(""))).correct, false);
assert.equal((await p0.submitAnagram("ALHAMBRA".split(""))).correct, true);
step("adivina el destino (fallos) y anagrama");

// ── Revelación y maleta ──
s = await buildPlayerState();
assert.equal(s.stage, "trip");
if (s.stage !== "trip") throw 0;
assert.ok(s.stops.every((x) => x.status === "locked" && !("icon" in x)));
assert.ok(!/castillo|hierbabuena|teter|martires|mártires|carmen el agua|20:15|tomatitos"|te amo/.test(lower(s.stops)));
assert.equal(s.freePhoto, false);
for (let i = 0; i < 6; i++) await p0.toggleSuitcase(i, true);
s = await buildPlayerState();
assert.ok(s.stage === "trip" && s.suitcase.done);
step("revelación, mapa sin spoilers, maleta");

// ── Viernes ──
await admin.setHidden("paseo", true);
await rejects(() => admin.setHidden("piso", true), "not_allowed");
assert.equal((await admin.activateNext()).stopId, "piso");
await rejects(() => admin.activateStop("mexico"), "conflict");
const nPiso = await ord("piso");
s = await buildPlayerState();
assert.ok(s.stage === "trip" && s.freePhoto);
assert.equal((await st.submitKeyword(nPiso, "castilo")).correct, false);
assert.equal((await st.submitKeyword(nPiso, "CASTILLO")).correct, true);
await rejects(() => st.claimReward(nPiso), "not_allowed");
await fakePhoto("piso", "foto");
let claim = await st.claimReward(nPiso);
assert.equal(claim.points, 10);
assert.equal(claim.link, "Descansa un rato… lo próximo huele a menta.");
assert.equal((await st.claimReward(nPiso)).points, 0, "doble reclamación");
step("piso: palabra clave, premio y enlace");

assert.equal((await admin.activateNext()).stopId, "teteria");
const nTet = await ord("teteria");
assert.equal((await st.submitPre(nTet, "bar")).text, "Frío, frío… huele a menta, recuerda");
assert.equal((await st.submitPre(nTet, "Tetería")).text, "¡Premio! A ver si adivinas también qué té voy a pedir 😏");
await st.submitKeyword(nTet, "hierba buena");
await st.submitChallengeAnswer(nTet, "te", "Té de la abuela");
await fakePhoto("teteria", "foto");
claim = await st.claimReward(nTet);
assert.equal(claim.link, "Esta noche cambiamos de país sin salir de Granada… ¿a cuál?");
step("tetería: adivina el sitio y enlace con el paseo oculto");

assert.equal((await admin.activateNext()).stopId, "mexico");
const nMex = await ord("mexico");
assert.equal((await st.submitPre(nMex, "Japón")).text, "andale andaleeeee yiiihaaaa");
assert.equal((await st.submitPre(nMex, "mejico")).text, "Mesa reservada en Mi México, calle Elvira · 21:00 🌮");
await st.submitKeyword(nMex, "Tequila");
await st.submitChallengeAnswer(nMex, "japon", "Ramen");
await fakePhoto("mexico", "foto");
assert.equal((await st.claimReward(nMex)).link, "Mañana empieza temprano y dulce… 🌙");
step("Mi México");

// ── Sábado ──
assert.equal((await admin.activateNext()).stopId, "churros");
const nChu = await ord("churros");
await st.submitKeyword(nChu, "chocolate"); // sin acertar la pregunta previa
await st.submitChallengeAnswer(nChu, "rps", "ella");
await fakePhoto("churros", "foto");
await admin.setHidden("martires", true);
assert.equal((await st.claimReward(nChu)).link, "Te aviso cuando toque la siguiente 😉");
step("churros: palabra clave sin pregunta previa, bonus, enlace neutro");

await admin.setHidden("tapeo", true);
await admin.setHidden("atardecer", true);
assert.equal((await admin.activateNext()).stopId, "cena");
const nCena = await ord("cena");
s = await buildPlayerState();
const cenaView = s.stage === "trip" ? s.stops.find((x) => x.n === nCena) : null;
assert.equal(
  cenaView?.activationText,
  "Ahora toca ponerse guapos… aunque tú ya lo estás. Esta noche hay algo especial 🌙",
);
assert.ok(!/carmen el agua|20:15|aljibe/.test(lower(s)), "fuga del restaurante");
await st.submitKeyword(nCena, "tomatitos");
await rejects(() => st.claimReward(nCena), "not_allowed");
await fakePhoto("cena", "foto");
s = await buildPlayerState();
const cenaUnlocked = s.stage === "trip" ? s.stops.find((x) => x.n === nCena) : null;
assert.equal(cenaUnlocked?.afterPhotoText, "Disfruta de la cena… cuando llegue el postre, hay algo para ti 💌");
assert.equal(cenaUnlocked?.letterReady, false);
await admin.release("cena");
claim = await st.claimReward(nCena);
assert.equal(claim.points, 20);
assert.ok(claim.letter?.startsWith("Tomatita:"));
assert.equal(claim.link, "Mañana todavía quedan sorpresas… 🌙");
step("cena: texto previo, foto, carta liberada por Miguel");

// ── Reiniciar parada ──
const before = await totalTomatoes();
await admin.resetStop("churros");
assert.equal(await totalTomatoes(), before - 15);
await admin.unlockNow("churros");
await st.submitChallengeAnswer(nChu, "rps", "el");
await fakePhoto("churros", "foto");
await st.claimReward(nChu);
assert.equal(await totalTomatoes(), before - 5);
step("reiniciar parada resta puntos y bonus");

await admin.giftTomatoes();

// ── Domingo ──
assert.equal((await admin.activateNext()).stopId, "banuelo");
await admin.unlockNow("banuelo");
const nBan = await ord("banuelo");
await st.submitChallengeAnswer(nBan, "estrellas", "12");
await fakePhoto("banuelo", "foto");
assert.equal((await st.claimReward(nBan)).link, "Ahora toca subir… lo mejor del finde todavía no lo has visto.");

assert.equal((await admin.activateNext()).stopId, "alhambra");
const nAlh = await ord("alhambra");
assert.equal((await st.submitPre(nAlh, "el generalife")).correct, false);
assert.equal((await st.submitPre(nAlh, "LA ALHAMBRA")).correct, true);
assert.equal((await st.submitKeyword(nAlh, "leones")).correct, true);
await rejects(() => closing.releaseChest(), "not_allowed");
await fakePhoto("alhambra", "foto");
assert.equal((await st.claimReward(nAlh)).link, "Ya casi… queda lo último.");

await rejects(() => admin.activateNext(), "not_found");
step("bañuelo y alhambra (última parada)");

// 40 letras + piso 10 + tetería 10 + México 10 + churros 10 (bonus perdido) + cena 20 + bañuelo 10
// + alhambra 10 + regalo 10
assert.equal(await totalTomatoes(), 130);
step("total: 130 🍅");

// ── Cierre ──
s = await buildPlayerState();
assert.ok(s.stage === "trip" && s.chest === "locked" && !s.chestIntro && !s.closing);
assert.equal(s.lastLink, "Ya casi… queda lo último.");
await rejects(() => closing.openChest(), "not_allowed");
await closing.releaseChest();
s = await buildPlayerState();
assert.ok(s.stage === "trip" && s.chest === "ready" && s.chestIntro && !s.closing);
await rejects(() => closing.redeemVoucher(1), "not_allowed");
await rejects(() => closing.answerQuestion("pronto"), "not_allowed");
await closing.openChest();
s = await buildPlayerState();
assert.ok(s.stage === "trip" && s.closing?.question && s.closing.postits.length === 0);
await closing.answerQuestion("Estar contigo");
await closing.redeemVoucher(3);
await closing.redeemVoucher(3); // doble toque: no cobra dos veces
assert.equal(await totalTomatoes(), 117); // 130 entre 10 vales → 13 cada uno
for (let id = 1; id <= 10; id++) await closing.redeemVoucher(id);
assert.equal(await totalTomatoes(), 0);
s = await buildPlayerState();
assert.ok(s.stage === "trip" && s.closing);
assert.equal(s.closing.score, 130);
assert.equal(s.closing.question, null);
assert.ok(s.closing.vouchers.length === 10 && s.closing.vouchers.every((v) => v.redeemed));
assert.deepEqual(s.closing.postits, [{ title: "Lo que más me ha gustado del finde", text: "Estar contigo" }]);
assert.ok(s.closing.finalMessage.endsWith("Te quiero, tomatita 🍅"));
step("cofre, tienda, pósits y mensaje final");

await admin.resetAll();
assert.equal(await totalTomatoes(), 0);
assert.equal((await buildPlayerState()).stage, "lock");
step("reiniciar todo");
console.log("\nTodo OK 🍅");
