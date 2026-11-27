import type { PlayerState } from "@/lib/client/api";

export type TripState = Extract<PlayerState, { stage: "trip" }>;
export type StopView = TripState["stops"][number];
