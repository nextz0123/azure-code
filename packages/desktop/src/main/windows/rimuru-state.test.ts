import { expect, test } from "bun:test"
import { transitionDesktopRimuru, type DesktopRimuruActivity, type DesktopRimuruEvent } from "./rimuru-state"

test.each([
  ["idle", { type: "work.changed", working: true, focused: false }, "working"],
  ["working", { type: "work.changed", working: false, focused: false }, "done"],
  ["working", { type: "work.changed", working: false, focused: true }, "idle"],
  ["done", { type: "window.focused" }, "idle"],
  ["done", { type: "work.changed", working: true, focused: false }, "working"],
] satisfies [DesktopRimuruActivity, DesktopRimuruEvent, DesktopRimuruActivity][])(
  "desktop companion %s handles %o",
  (state, event, expected) => expect(transitionDesktopRimuru(state, event)).toBe(expected),
)
