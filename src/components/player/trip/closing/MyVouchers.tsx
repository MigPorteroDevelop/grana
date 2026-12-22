"use client";

import { Tomatitos } from "@/components/mascot/Tomatitos";
import { HandTitle } from "@/components/ui/primitives";
import type { TripState } from "../types";
import { VoucherList } from "./VoucherList";

// La tienda y sus vales, siempre a mano en el icono 🎟️: canjear los que queden
// (cada canjeado, con su botón para mandárselo a Miguel).

export function MyVouchers({ state, onBack }: { state: TripState; onBack: () => void }) {
  const c = state.closing;
  const mine = (c?.vouchers ?? []).filter((v) => v.redeemed);
  const pending = !!c && mine.length < c.vouchers.length;

  return (
    <main className="relative flex min-h-dvh flex-col items-center gap-7 px-4 pt-20 pb-12">
      <button
        type="button"
        onClick={onBack}
        aria-label="Volver"
        className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-30 flex size-11 items-center justify-center rounded-full border-2 border-white bg-paper text-lg font-bold text-ink/70 shadow-md active:scale-95"
      >
        ←
      </button>
      <HandTitle className="text-center">{pending ? c.shopTitle : "Mis vales"}</HandTitle>
      {pending && <p className="px-2 text-center text-lg">{c.shopText}</p>}
      <VoucherList vouchers={c?.vouchers ?? []} />
      <div className="w-40">
        <Tomatitos mood="love" className="w-full" />
      </div>
    </main>
  );
}
