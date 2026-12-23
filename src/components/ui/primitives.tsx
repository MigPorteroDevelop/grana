"use client";

import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { forwardRef, useEffect, useImperativeHandle } from "react";

// ───────── Tarjeta de papel con washi tape ─────────

const TAPES = ["bg-tomato/45", "bg-leaf/40", "bg-amber-300/60", "bg-sky-300/50"];

export function Paper({
  children,
  className = "",
  tape = 0,
  tilt = 0,
}: {
  children: React.ReactNode;
  className?: string;
  tape?: number | false;
  tilt?: number;
}) {
  return (
    <div
      data-solid
      className={`relative rounded-md bg-paper p-5 shadow-[0_2px_0_rgba(59,42,32,0.08),0_8px_24px_-12px_rgba(59,42,32,0.35)] ${className}`}
      style={{ rotate: `${tilt}deg` }}
    >
      {tape !== false && (
        <span
          aria-hidden
          className={`absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 ${TAPES[tape % TAPES.length]} [clip-path:polygon(3%_0,97%_4%,100%_100%,0_94%)]`}
        />
      )}
      {children}
    </div>
  );
}

// ───────── Botón ─────────

export function Button({
  children,
  className = "",
  variant = "primary",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "link" }) {
  const styles = {
    primary:
      "min-h-12 rounded-2xl bg-tomato px-6 text-lg font-extrabold text-white shadow-[0_4px_0_var(--color-tomato-dark)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-tomato-dark)] disabled:bg-[#cfc6b8] disabled:text-white/90 disabled:shadow-none disabled:opacity-100 disabled:active:translate-y-0",
    secondary:
      "min-h-11 rounded-2xl border-2 border-ink/15 bg-paper px-4 text-sm font-bold text-ink/80 active:scale-[0.98]",
    link: "min-h-11 px-2 text-sm font-semibold text-ink/60 underline underline-offset-4",
  };
  return (
    <button type="button" className={`transition disabled:opacity-50 ${styles[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

// ───────── Campo de respuesta (sin autocorrector, 16 px para iOS) ─────────

export const AnswerInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function AnswerInput({ className = "", ...rest }, ref) {
    return (
      <input
        ref={ref}
        type="text"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="send"
        placeholder="Escribe aquí…"
        className={`min-h-13 w-full rounded-2xl border-2 border-ink/15 bg-white px-4 text-base outline-none placeholder:text-ink/35 focus:border-tomato ${className}`}
        {...rest}
      />
    );
  },
);

export const AnswerArea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function AnswerArea({ className = "", ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        autoCapitalize="sentences"
        spellCheck={false}
        placeholder="Escribe aquí…"
        rows={3}
        className={`w-full resize-none rounded-2xl border-2 border-ink/15 bg-[repeating-linear-gradient(transparent,transparent_31px,rgba(79,154,58,0.25)_32px)] px-4 py-1 text-base leading-8 outline-none placeholder:text-ink/35 focus:border-tomato ${className}`}
        {...rest}
      />
    );
  },
);

// ───────── Temblor (fallo) ─────────

export type ShakeHandle = { shake: () => void };

export const Shake = forwardRef<ShakeHandle, { children: React.ReactNode; className?: string }>(function Shake(
  { children, className },
  ref,
) {
  const controls = useAnimationControls();
  useImperativeHandle(ref, () => ({
    shake: () => controls.start({ x: [0, -12, 11, -9, 7, -4, 0], transition: { duration: 0.45 } }),
  }));
  return (
    <motion.div animate={controls} className={className}>
      {children}
    </motion.div>
  );
});

// ───────── Hoja modal (sube desde abajo) ─────────

export function Sheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose?: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl bg-cream px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-xl text-ink/50"
              >
                ✕
              </button>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ───────── Título manuscrito con subrayado a rotulador ─────────

export function HandTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 className={`relative inline-block font-hand text-[2.6rem] leading-none font-bold text-tomato ${className}`}>
      {children}
      <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full">
        <path
          d="M2 8 C 40 2, 80 11, 120 6 S 180 3, 198 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
    </h1>
  );
}

// ───────── Pegatina ladeada ─────────

export function Sticker({
  children,
  className = "",
  tilt = -8,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: number;
}) {
  return (
    <span
      aria-hidden
      data-decor
      className={`pointer-events-none absolute rounded-xl border-2 border-white bg-paper px-2 py-1 font-hand text-lg font-bold text-tomato shadow-md select-none ${className}`}
      style={{ rotate: `${tilt}deg` }}
    >
      {children}
    </span>
  );
}
