export const MOTION = {
  duration: {
    fast: 0.18,
    ui: 0.3,
    slow: 0.4,
    reveal: 0.65,
  },
  easeOut: [0.16, 1, 0.3, 1] as const,
  easeIn: [0.7, 0, 0.84, 0] as const,
};

export type MascotCue =
  | { type: "idle" }
  | { type: "wave" }
  | { type: "point"; targetLabel?: string; x?: number; y?: number }
  | { type: "celebrate" }
  | { type: "sleep" };

const MASCOT_EVENT_NAME = "mascot-cue";

export function emitMascotCue(cue: MascotCue): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<MascotCue>(MASCOT_EVENT_NAME, { detail: cue }));
}

