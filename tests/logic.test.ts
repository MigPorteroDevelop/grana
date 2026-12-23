import { test } from "node:test";
import assert from "node:assert/strict";
import { matches, normalize, wordCount } from "../src/lib/game/normalize";
import { priceVouchers } from "../src/lib/game/vouchers";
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

test("pickLink: sin texto si lo siguiente es opcional", () => {
  assert.equal(pickLink({ links: [{ notHidden: ["x"], text: "" }] }, new Set(), neutral), null);
});

test("pickLink: sin enlace y neutro si nada cuadra", () => {
  assert.equal(pickLink({ links: [] }, new Set(), neutral), null);
  assert.equal(pickLink({ links: [{ notHidden: ["x"], text: "a" }] }, new Set(["x"]), neutral), neutral);
});

test("pickActivationText: cena con atardecer oculto", () => {
  const cena = { activation_note: { ifHidden: "atardecer", text: "guapos" } };
  assert.equal(pickActivationText(cena, new Set(["atardecer"])), "guapos");
  assert.equal(pickActivationText(cena, new Set()), null);
  assert.equal(pickActivationText({ activation_note: null }, new Set(["atardecer"])), null);
});

test("priceVouchers: reparte todo y siempre se pueden canjear los tres, en cualquier orden", () => {
  for (const total of [0, 1, 40, 105, 124, 125, 175]) {
    for (const order of [[1, 2, 3], [3, 1, 2], [2, 3, 1]]) {
      let vs = [1, 2, 3].map((id) => ({ id, cost: 0, text: "", redeemed_at: null as string | null }));
      let left = total;
      const first = priceVouchers(vs, left).map((v) => v.cost);
      for (const id of order) {
        const cost = priceVouchers(vs, left).find((v) => v.id === id)!.cost;
        assert.ok(cost <= left);
        left -= cost;
        vs = vs.map((v) => (v.id === id ? { ...v, cost, redeemed_at: "x" } : v));
      }
      assert.equal(left, 0);
      assert.deepEqual(vs.map((v) => v.cost), first, "el precio no cambia al ir canjeando");
    }
  }
});

test("priceVouchers: con pesos, no todos iguales, y siempre acaba en 0 aunque reciba regalos", () => {
  for (const total of [0, 7, 40, 125, 175, 185]) {
    let vs = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, cost: 0, text: "", redeemed_at: null as string | null }));
    let left = total;
    const first = priceVouchers(vs, left).map((v) => v.cost);
    assert.equal(first.reduce((a, b) => a + b, 0), total);
    if (total >= 40) assert.ok(new Set(first).size > 1, "no todos iguales");
    for (const [k, id] of [3, 8, 1, 10, 4, 6, 2, 9, 5, 7].entries()) {
      if (k === 4) left += 10; // regalo a mitad de la tienda
      const cost = priceVouchers(vs, left).find((v) => v.id === id)!.cost;
      assert.ok(cost <= left);
      left -= cost;
      vs = vs.map((v) => (v.id === id ? { ...v, cost, redeemed_at: "x" } : v));
    }
    assert.equal(left, 0);
  }
});
