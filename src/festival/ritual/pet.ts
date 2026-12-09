export type PetMood = "idle" | "happy" | "sleep";
export type PetState = { name: string; careCount: number; mood: PetMood; lastCareAt?: number };
export type PetAction = { type: "FEED" | "PET"; at: number } | { type: "RESTORE" };
/** No neglect or punishment state exists; the pet always returns to idle. */
export function updatePet(state: PetState, action: PetAction): PetState {
  if (action.type === "RESTORE") return { ...state, mood: "idle" };
  return { ...state, careCount: state.careCount + 1, mood: "happy", lastCareAt: action.at };
}
export function petMoodAt(state: PetState, now: number): PetMood {
  if (now - (state.lastCareAt ?? 0) > 5 * 60 * 1000) return "sleep";
  return state.mood;
}

