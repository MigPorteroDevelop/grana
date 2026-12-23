// Precio de los vales (sección 6.3). Puro.
import type { VoucherRow } from "./types";

// Lo que vale cada uno respecto a los demás (por id de vale). Decidido con Miguel: no todos igual.
export const VOUCHER_WEIGHTS: Record<number, number> = {
  1: 2, // un masaje
  2: 2, // tú eliges peli y cena una noche
  3: 3, // una ruta en moto donde tú digas
  4: 1, // una sesión de apapachos
  5: 2, // un desayuno en la cama
  6: 3, // una cena hecha por mí, la que tú elijas
  7: 3, // un plan sorpresa organizado por mí
  8: 4, // una escapada de un día donde tú digas
  9: 1, // una noche de juegos de mesa o videojuegos
  10: 4, // un comodín, un sí a lo que tú pidas
};
const weight = (v: VoucherRow) => VOUCHER_WEIGHTS[v.id] ?? 1;

/** Reparte `total` entre los vales según su peso, sin decimales y sumando justo `total`
 *  (los tomatitos sueltos van a los de más peso y, a igualdad, a los últimos). */
function split(vouchers: VoucherRow[], total: number): Map<number, number> {
  const sum = vouchers.reduce((s, v) => s + weight(v), 0);
  const out = new Map<number, number>();
  if (!vouchers.length || !sum) return out;
  const parts = vouchers.map((v) => {
    const exact = (total * weight(v)) / sum;
    out.set(v.id, Math.floor(exact));
    return { v, rest: exact - Math.floor(exact) };
  });
  let left = total - [...out.values()].reduce((s, n) => s + n, 0);
  parts.sort((a, b) => b.rest - a.rest || weight(b.v) - weight(a.v) || b.v.id - a.v.id);
  for (const p of parts) {
    if (left <= 0) break;
    out.set(p.v.id, out.get(p.v.id)! + 1);
    left--;
  }
  return out;
}

/**
 * Todo lo que ha reunido se reparte entre los vales según lo que vale cada uno, así siempre
 * puede llevárselos todos y acaba en 0. Los canjeados conservan lo que pagó por ellos.
 */
export function priceVouchers(vouchers: VoucherRow[], tomatoes: number): VoucherRow[] {
  const left = Math.max(0, tomatoes);
  const pending = vouchers.filter((v) => !v.redeemed_at);
  const redeemed = vouchers.filter((v) => v.redeemed_at);
  // Reparto de todo lo reunido: si lo ya canjeado cuadra con él, los precios no cambian al ir canjeando.
  const all = split(vouchers, left + redeemed.reduce((s, v) => s + v.cost, 0));
  // Si no cuadra (le has regalado tomatitos después de canjear), se reparte lo que le queda.
  const prices = redeemed.every((v) => all.get(v.id) === v.cost) ? all : split(pending, left);
  return vouchers.map((v) => (v.redeemed_at ? v : { ...v, cost: prices.get(v.id) ?? 0 }));
}
