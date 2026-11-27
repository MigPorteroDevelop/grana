import { test } from "node:test";
import assert from "node:assert/strict";
import { matches, normalize, wordCount } from "../src/lib/game/normalize";
import { pickActivationText, pickLink } from "../src/lib/game/links";

test("normalize: mayúsculas, tildes, ñ, espacios y puntuación", () => {
  assert.equal(normalize("  JAPÓN "), "japon");
  assert.equal(normalize("¡¿Caña?!"), "cana");
  assert.equal(normalize("Pingüino"), "pinguino");
  assert.equal(normalize("  los    tomatitos. "), "los tomatitos");
  assert.equal(normalize("…México…"), "mexico");
});

test("wordCount", () => {
  assert.equal(wordCount("   "), 0);
  assert.equal(wordCount("porque sí"), 2);
  assert.equal(wordCount("  porque   eres  tú "), 3);
});

test("matches: ejemplos de CLAUDE.md", () => {
  for (const v of ["JAPON", "japón", " Japon "]) assert.ok(matches(v, ["japón"]));
  assert.ok(matches("tequiero", ["te quiero", "te amo"]));
  assert.ok(matches("Te Amo!", ["te quiero", "te amo"]));
  assert.ok(matches("pavoreal", ["pavo real"]));
  assert.ok(matches("Méjico", ["méxico", "méjico"]));
  assert.ok(matches("CARMEN DE LOS MARTIRES", ["carmen de los mártires", "los mártires", "mártires"]));
  assert.ok(matches("cana", ["caña"]));
  assert.ok(!matches("", ["casco"]));
  assert.ok(!matches("   ", ["casco"]));
  assert.ok(!matches("cascos", ["casco"]));
  assert.ok(!matches("granadas", ["granada"]));
});

const neutral = "Te aviso cuando toque la siguiente 😉";
const piso = {
  links: [
    { notHidden: ["teteria"], text: "menta" },
    { hidden: ["teteria"], notHidden: ["paseo"], text: "triste" },
    { hidden: ["teteria", "paseo"], text: "pais" },
  ],
};

test("pickLink: tabla del apartamento", () => {
  assert.equal(pickLink(piso, new Set(), neutral), "menta");
  assert.equal(pickLink(piso, new Set(["paseo"]), neutral), "menta");
  assert.equal(pickLink(piso, new Set(["teteria"]), neutral), "triste");
  assert.equal(pickLink(piso, new Set(["teteria", "paseo"]), neutral), "pais");
});

test("pickLink: sin enlace (epílogo) y neutro si nada cuadra", () => {
  assert.equal(pickLink({ links: [] }, new Set(), neutral), null);
  assert.equal(pickLink({ links: [{ notHidden: ["x"], text: "a" }] }, new Set(["x"]), neutral), neutral);
});

test("pickActivationText: cena con atardecer oculto", () => {
  const cena = { activation_note: { ifHidden: "atardecer", text: "guapos" } };
  assert.equal(pickActivationText(cena, new Set(["atardecer"])), "guapos");
  assert.equal(pickActivationText(cena, new Set()), null);
  assert.equal(pickActivationText({ activation_note: null }, new Set(["atardecer"])), null);
});
