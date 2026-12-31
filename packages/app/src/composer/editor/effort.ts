import type { ComposerOption } from "../types"

// A slider is meaningful only for ordered reasoning presets, not for arbitrary provider-defined modes.
const levels = ["none", "minimal", "low", "medium", "high", "xhigh", "max"]

export function orderedEffortOptions(options: readonly ComposerOption[]): ComposerOption[] | undefined {
  const ids = options.map((option) => option.id)

  if (new Set(ids).size !== ids.length || !ids.includes("default")) return undefined
  if (ids.length < 3 || ids.some((id) => id !== "default" && !levels.includes(id))) return undefined

  // The provider default is not an effort level: it may resolve to any preset.
  return options.filter((option) => option.id !== "default").sort((a, b) => levels.indexOf(a.id) - levels.indexOf(b.id))
}

export function effortIndex(options: readonly ComposerOption[], current: string) {
  return options.findIndex((option) => option.id === current)
}

export function effortOptionAt(options: readonly ComposerOption[], index: number) {
  return Number.isInteger(index) && index >= 0 ? options[index] : undefined
}
