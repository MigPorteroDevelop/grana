"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import { popSmall } from "@/lib/client/confetti";
import { usePlayer } from "@/lib/client/player-context";
import type { TripState } from "../types";
import { VoucherTicket } from "./VoucherTicket";

export type Voucher = NonNullable<TripState["closing"]>["vouchers"][number];

/** Los tres vales, con «Canjear» en los que queden. La usan la tienda del cierre y el icono 🎟️. */
export function VoucherList({ vouchers }: { vouchers: Voucher[] }) {
  const { act } = usePlayer();
  const [busy, setBusy] = useState(false);

  async function redeem(id: number) {
    setBusy(true);
    try {
      await act({ action: "redeem", id });
      popSmall();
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
            <Button className="w-full" onClick={() => redeem(v.id)} disabled={busy}>
              Canjear
            </Button>
          )}
        </VoucherTicket>
      ))}
    </ul>
  );
}
