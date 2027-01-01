import type { RimuruFace } from "./rimuru-pixel"

export type RimuruState = {
  activity: "idle" | "working" | "done"
  interaction: "away" | "over" | "poked-away" | "poked-over"
}

export type RimuruEvent =
  | { type: "work.started" | "work.finished" | "celebration.ended" }
  | { type: "pointer.entered" | "pointer.left" | "pet.clicked" | "pet.recovered" }

export const initialRimuru: RimuruState = { activity: "idle", interaction: "away" }

export function transitionRimuru(state: RimuruState, event: RimuruEvent): RimuruState {
  switch (event.type) {
    case "work.started":
      return state.activity === "working" ? state : { ...state, activity: "working" }
    case "work.finished":
      return state.activity === "working" ? { ...state, activity: "done" } : state
    case "celebration.ended":
      return state.activity === "done" ? { ...state, activity: "idle" } : state
    case "pointer.entered":
      if (state.interaction === "away") return { ...state, interaction: "over" }
      if (state.interaction === "poked-away") return { ...state, interaction: "poked-over" }
      return state
    case "pointer.left":
      if (state.interaction === "over") return { ...state, interaction: "away" }
      if (state.interaction === "poked-over") return { ...state, interaction: "poked-away" }
      return state
    case "pet.clicked":
      return { ...state, interaction: state.interaction === "over" || state.interaction === "poked-over" ? "poked-over" : "poked-away" }
    case "pet.recovered":
      if (state.interaction === "poked-over") return { ...state, interaction: "over" }
      if (state.interaction === "poked-away") return { ...state, interaction: "away" }
      return state
  }
}

export function rimuruFace(state: RimuruState): RimuruFace {
  if (state.interaction.startsWith("poked")) return "surprised"
  if (state.interaction === "over") return "happy"
  if (state.activity === "done") return "celebrating"
  if (state.activity === "working") return "focused"
  return "resting"
}
