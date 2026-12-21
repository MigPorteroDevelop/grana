// Precio de los vales (sección 6.3). Puro.
import type { VoucherRow } from "./types";

/**
 * Lo que le queda se reparte entre los vales sin canjear, así siempre puede llevárselos todos
 * y acaba en 0. Los canjeados conservan lo que pagó por ellos. El pico va a los últimos.
 */
export function priceVouchers(vouchers: VoucherRow[], tomatoes: number): VoucherRow[] {
  const left = Math.max(0, tomatoes);
  const pending = vouchers.filter((v) => !v.redeemed_at);
  return vouchers.map((v) =>
    v.redeemed_at ? v : { ...v, cost: Math.floor((left + pending.indexOf(v)) / pending.length) },
  );
}
