"use client";

import { motion } from "framer-motion";
import { Skyline } from "./Skyline";

export type TicketData = { header: string; destination: string; dates: string; passengers: string; stamp: string };

/** Billete de viaje con troquel lateral. `unfold` = entrada animada (gira hasta quedar de frente). */
export function Ticket({ ticket, unfold }: { ticket: TicketData; unfold: boolean }) {
  return (
    <motion.div
      initial={unfold ? { scale: 0.2, rotateY: 540, rotateZ: -25, opacity: 0 } : false}
      animate={{ scale: 1, rotateY: 0, rotateZ: -2, opacity: 1 }}
      transition={{ duration: 1.4, ease: [0.2, 0.9, 0.3, 1.05] }}
      className="relative mx-auto flex w-full max-w-sm overflow-hidden rounded-xl bg-paper shadow-[0_14px_30px_-12px_rgba(59,42,32,0.5)] [perspective:900px]"
    >
      <div className="relative flex-1 p-5 pr-3">
        <Skyline className="absolute inset-x-0 bottom-0 h-20 w-full text-terracotta/20" />
        {/* Primera vez que aparece el nombre: sello arriba del billete */}
        <p className="relative mb-3 inline-block -rotate-2 rounded-md bg-tomato px-2 py-0.5 font-hand text-xl font-bold text-white shadow-sm">
          {ticket.header}
        </p>
        <p className="text-[0.7rem] font-bold tracking-[0.2em] text-ink/50 uppercase">Destino</p>
        <p className="font-hand text-6xl leading-none font-bold text-tomato">{ticket.destination}</p>
        <div className="relative mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[0.7rem] font-bold tracking-[0.2em] text-ink/50 uppercase">Fechas</p>
            <p className="font-bold">{ticket.dates}</p>
          </div>
          <div>
            <p className="text-[0.7rem] font-bold tracking-[0.2em] text-ink/50 uppercase">Pasajeros</p>
            <p className="font-bold">{ticket.passengers}</p>
          </div>
        </div>
        <motion.p
          initial={unfold ? { scale: 3, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: unfold ? 1.5 : 0, type: "spring", stiffness: 300, damping: 14 }}
          className="relative mt-4 inline-block -rotate-6 rounded-lg border-[3px] border-tomato/80 px-3 py-1 font-hand text-xl font-bold text-tomato/90"
        >
          {ticket.stamp}
        </motion.p>
      </div>
      {/* Troquel */}
      <div className="relative w-16 border-l-[3px] border-dashed border-ink/20 bg-tomato/90">
        <span className="absolute -top-3 -left-3 size-6 rounded-full bg-cream" />
        <span className="absolute -bottom-3 -left-3 size-6 rounded-full bg-cream" />
        <p aria-hidden className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 text-2xl whitespace-nowrap">
          🍅 ❤️ 🍅
        </p>
      </div>
    </motion.div>
  );
}
