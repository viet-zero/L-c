/** Pure fishing state machine. Rewards are delegated to inventory adapters. */
export type FishingPhase = "idle" | "cast" | "wait" | "bite" | "reel" | "result";
export type FishCatch = { id: string; message: string; itemId: string };
export type FishingState = { phase: FishingPhase; attemptId: number; result?: FishCatch; rewardCommitted: boolean };
export type FishingEvent =
  | { type: "CAST" } | { type: "CAST_COMPLETE" } | { type: "BITE" } | { type: "REEL" }
  | { type: "CAUGHT"; fish: FishCatch } | { type: "MISS" } | { type: "COMMIT_REWARD" } | { type: "CANCEL" };

export const initialFishingState: FishingState = { phase: "idle", attemptId: 0, rewardCommitted: false };

/** Invalid or stale events are no-ops, so late timers cannot revive a cancelled cast. */
export function transitionFishing(state: FishingState, event: FishingEvent): FishingState {
  switch (event.type) {
    case "CAST":
      return state.phase === "idle" ? { phase: "cast", attemptId: state.attemptId + 1, rewardCommitted: false } : state;
    case "CAST_COMPLETE": return state.phase === "cast" ? { ...state, phase: "wait" } : state;
    case "BITE": return state.phase === "wait" ? { ...state, phase: "bite" } : state;
    case "REEL": return state.phase === "bite" ? { ...state, phase: "reel" } : state;
    case "CAUGHT": return state.phase === "reel" ? { ...state, phase: "result", result: event.fish } : state;
    case "MISS":
      return ["cast", "wait", "bite", "reel"].includes(state.phase)
        ? { ...state, phase: "result", result: undefined } : state;
    case "COMMIT_REWARD":
      return state.phase === "result" && state.result && !state.rewardCommitted ? { ...state, rewardCommitted: true } : state;
    case "CANCEL": return state.phase === "idle" ? state : { ...initialFishingState, attemptId: state.attemptId };
  }
}

export function canRetryFishing(state: FishingState) {
  return state.phase === "idle" || (state.phase === "result" && (!state.result || state.rewardCommitted));
}

