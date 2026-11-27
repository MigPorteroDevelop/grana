"use client";

import { motion, type TargetAndTransition } from "framer-motion";

// Los dos tomatitos (él y ella), cogidos de la mano. Dibujados a mano en SVG.
//   mood:  cara que ponen
//   anim:  cómo se mueven
//   extra: complementos (gafas de sol, maleta, medalla)

export type Mood = "happy" | "cheeky" | "sad" | "love";
export type Anim = "idle" | "bounce" | "no" | "dance" | "clap" | "hug";
export type Extra = "sunglasses" | "suitcase" | "medal";

const RED = "#e5432f";
const RED_DARK = "#b8301f";
const LEAF = "#4f9a3a";
const INK = "#3b2a20";

function Leaves({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g transform={`translate(${cx} ${cy})`} fill={LEAF} stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M0 2 L-14 -4 L-6 -6 L-9 -15 L0 -8 L9 -15 L6 -6 L14 -4 Z" />
      <path d="M0 -6 C 1 -12, 4 -16, 7 -18" fill="none" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function Face({ cx, cy, mood, sunglasses }: { cx: number; cy: number; mood: Mood; sunglasses?: boolean }) {
  return (
    <g transform={`translate(${cx} ${cy})`} stroke={INK} strokeLinecap="round" strokeWidth="2.4" fill="none">
      {sunglasses ? (
        <g fill={INK} stroke={INK}>
          <rect x="-17" y="-7" width="14" height="9" rx="4" />
          <rect x="3" y="-7" width="14" height="9" rx="4" />
          <path d="M-3 -4 L3 -4" fill="none" />
        </g>
      ) : mood === "love" ? (
        <g fill={RED_DARK} stroke="none">
          <path d="M-10 -6 c-3 -4 -8 -1 -5 3 l5 4 l5 -4 c3 -4 -2 -7 -5 -3z" />
          <path d="M10 -6 c-3 -4 -8 -1 -5 3 l5 4 l5 -4 c3 -4 -2 -7 -5 -3z" />
        </g>
      ) : mood === "cheeky" ? (
        <>
          <path d="M-14 -3 q4 -5 8 0" />
          <circle cx="10" cy="-3" r="2.6" fill={INK} stroke="none" />
        </>
      ) : mood === "sad" ? (
        <>
          <path d="M-14 -1 q4 -4 8 -2" />
          <path d="M6 -3 q4 -2 8 2" />
        </>
      ) : (
        <>
          <circle cx="-10" cy="-3" r="2.6" fill={INK} stroke="none" />
          <circle cx="10" cy="-3" r="2.6" fill={INK} stroke="none" />
        </>
      )}
      {mood === "sad" ? <path d="M-6 11 q6 -5 12 0" /> : <path d="M-7 6 q7 7 14 0" />}
      <circle cx="-17" cy="5" r="3.5" fill="#ff8a7a" stroke="none" opacity="0.7" />
      <circle cx="17" cy="5" r="3.5" fill="#ff8a7a" stroke="none" opacity="0.7" />
    </g>
  );
}

function Tomato({
  cx,
  cy,
  r,
  mood,
  bow,
  sunglasses,
}: {
  cx: number;
  cy: number;
  r: number;
  mood: Mood;
  bow?: boolean;
  sunglasses?: boolean;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={r * 1.06} ry={r} fill={RED} stroke={INK} strokeWidth="2.4" />
      <ellipse cx={cx - r * 0.4} cy={cy - r * 0.45} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity="0.45" transform={`rotate(-25 ${cx - r * 0.4} ${cy - r * 0.45})`} />
      <Leaves cx={cx} cy={cy - r + 4} />
      {bow && (
        <g transform={`translate(${cx + r * 0.55} ${cy - r + 6}) rotate(18)`} fill="#ff6f91" stroke={INK} strokeWidth="1.6">
          <path d="M0 0 L-10 -6 L-10 6 Z" />
          <path d="M0 0 L10 -6 L10 6 Z" />
          <circle r="3" />
        </g>
      )}
      <Face cx={cx} cy={cy + 4} mood={mood} sunglasses={sunglasses} />
    </g>
  );
}

const ANIMS: Record<Anim, { him: TargetAndTransition; her: TargetAndTransition }> = {
  idle: {
    him: { y: [0, -2, 0], transition: { duration: 2.4, repeat: Infinity } },
    her: { y: [0, -2, 0], transition: { duration: 2.4, repeat: Infinity, delay: 0.3 } },
  },
  bounce: {
    him: { y: [0, -10, 0], transition: { duration: 0.5, repeat: Infinity, repeatDelay: 0.2 } },
    her: { y: [0, -10, 0], transition: { duration: 0.5, repeat: Infinity, repeatDelay: 0.2, delay: 0.15 } },
  },
  no: {
    him: { rotate: [0, -10, 10, -8, 8, 0], transition: { duration: 0.7 } },
    her: { rotate: [0, 10, -10, 8, -8, 0], transition: { duration: 0.7 } },
  },
  dance: {
    him: { rotate: [-8, 8], y: [0, -6, 0], transition: { duration: 0.45, repeat: Infinity, repeatType: "reverse" } },
    her: { rotate: [8, -8], y: [0, -6, 0], transition: { duration: 0.45, repeat: Infinity, repeatType: "reverse" } },
  },
  clap: {
    him: { scale: [1, 1.08, 1], transition: { duration: 0.3, repeat: 3 } },
    her: { scale: [1, 1.08, 1], transition: { duration: 0.3, repeat: 3, delay: 0.1 } },
  },
  hug: {
    him: { x: 10, rotate: 8, transition: { type: "spring", stiffness: 200 } },
    her: { x: -10, rotate: -8, transition: { type: "spring", stiffness: 200 } },
  },
};

export function Tomatitos({
  mood = "happy",
  anim = "idle",
  extra,
  className = "",
}: {
  mood?: Mood;
  anim?: Anim;
  extra?: Extra;
  className?: string;
}) {
  const a = ANIMS[anim];
  const sunglasses = extra === "sunglasses";
  return (
    <svg viewBox="0 0 200 130" className={className} role="img" aria-label="Los tomatitos">
      {/* Manos cogidas */}
      {anim !== "hug" && (
        <path d="M78 92 Q100 104 122 92" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      )}
      {extra === "suitcase" && (
        <g transform="translate(150 96)" stroke={INK} strokeWidth="2">
          <rect x="0" y="0" width="38" height="28" rx="4" fill="#c2693d" />
          <path d="M12 0 v-6 h14 v6" fill="none" />
          <path d="M0 10 h38" />
        </g>
      )}
      <motion.g style={{ originX: "55px", originY: "110px" }} animate={a.him}>
        <Tomato cx={55} cy={74} r={40} mood={mood} sunglasses={sunglasses} />
        {extra === "medal" && <Medal cx={55} cy={110} />}
      </motion.g>
      <motion.g style={{ originX: "145px", originY: "110px" }} animate={a.her}>
        <Tomato cx={145} cy={78} r={35} mood={mood} bow sunglasses={sunglasses} />
        {extra === "medal" && <Medal cx={145} cy={110} />}
      </motion.g>
    </svg>
  );
}

function Medal({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g stroke={INK} strokeWidth="1.6">
      <path d={`M${cx - 8} ${cy - 18} L${cx} ${cy - 4} L${cx + 8} ${cy - 18}`} fill="#4f9a3a" />
      <circle cx={cx} cy={cy} r="8" fill="#f6c445" />
      <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9" fontWeight="900" fill={INK} stroke="none">
        1
      </text>
    </g>
  );
}
