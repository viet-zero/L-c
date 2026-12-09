export type RitualAction = "incense" | "flower" | "bell" | "candle" | "lotus";
export type RitualState = { completed: RitualAction[]; heldAction?: "incense" };
export const initialRitualState: RitualState = { completed: [] };
export type RitualEvent =
  | { type: "HOLD_START" }
  | { type: "HOLD_CANCEL" }
  | { type: "COMPLETE"; action: RitualAction };
export function transitionRitual(state: RitualState, event: RitualEvent): RitualState {
  if (event.type === "HOLD_START") return { ...state, heldAction: "incense" };
  if (event.type === "HOLD_CANCEL") return { ...state, heldAction: undefined };
  return state.completed.includes(event.action) ? state : { ...state, completed: [...state.completed, event.action], heldAction: undefined };
}
