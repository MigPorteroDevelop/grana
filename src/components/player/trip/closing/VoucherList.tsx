"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import { shareVoucher } from "@/lib/client/share";
import { drawVouchers } from "@/lib/client/vouchers-image";
import type { TripState } from "../types";
import { VoucherTicket } from "./VoucherTicket";

export type Voucher = NonNullable<TripState["closing"]>["vouchers"][number];

const fileName = (v: Voucher) =>
  `vale_${v.text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}.png`;
const ticket = (v: Voucher) => drawVouchers([{ ...v, redeemed: true }], fileName(v));

/**
 * Los vales, con «Canjear» en los que queden. Al canjear, en su móvil se abre el menú de compartir
 * con la imagen del vale y el texto, para que se lo mande ella a Miguel por WhatsApp.
 * La usan la tienda del cierre y el icono 🎟️.
 */
export function VoucherList({ vouchers }: { vouchers: Voucher[] }) {
  const { act } = usePlayer();
  const [busy, setBusy] = useState(false);
  // La imagen de cada vale, hecha de antemano: el menú de compartir (sobre todo en iPhone) solo se
  // abre si se llama en el mismo toque, sin esperar al servidor. Los precios cambian al canjear: se rehacen.
  const [files, setFiles] = useState<Record<string, File>>({});
  const key = JSON.stringify(vouchers);
  useEffect(() => {
    let alive = true;
    for (const v of JSON.parse(key) as Voucher[])
      ticket(v).then((f) => alive && setFiles((m) => ({ ...m, [`${v.id}:${v.cost}`]: f })), () => {});
    return () => {
      alive = false;
    };
  }, [key]);
  const fileOf = (v: Voucher) => files[`${v.id}:${v.cost}`];

  async function redeem(v: Voucher) {
    setBusy(true);
    const ready = fileOf(v);
    const text = `Tomatita ha solicitado un vale, ${v.text} 🎟️`;
    if (ready) shareVoucher(ready, text).catch(() => {}); // en el mismo toque (iPhone)
    try {
      await act({ action: "redeem", id: v.id });
      popSmall();
      if (!ready) shareVoucher(await ticket(v), text).catch(() => {});
    } catch {
    } finally {
      setBusy(false);
    }
  }

  return (
    <ul className="flex w-full flex-col gap-5">
      {vouchers.map((v, i) => (
        <VoucherTicket key={v.id} cost={v.cost} text={v.text} redeemed={v.redeemed} tilt={i % 2 ? 1 : -1}>
          {!v.redeemed && (
            <Button className="w-full" onClick={() => redeem(v)} disabled={busy}>
              Canjear
            </Button>
          )}
        </VoucherTicket>
      ))}
    </ul>
  );
}
