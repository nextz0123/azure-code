export type DesktopRimuruActivity = "idle" | "working" | "done"

export type DesktopRimuruEvent =
  | { type: "work.changed"; working: boolean; focused: boolean }
  | { type: "window.focused" }

export function transitionDesktopRimuru(
  state: DesktopRimuruActivity,
  event: DesktopRimuruEvent,
): DesktopRimuruActivity {
  if (event.type === "window.focused") return state === "done" ? "idle" : state
  if (event.working) return "working"
  if (state === "working") return event.focused ? "idle" : "done"
  return state
}
