import { describe, expect, test } from "bun:test"
import { effortIndex, effortOptionAt, orderedEffortOptions } from "./effort"

const options = (...ids: string[]) => ids.map((id) => ({ id, label: id }))

describe("effort slider", () => {
  test("orders only the presets supplied by the selected model, without mutating them", () => {
    const source = options("default", "xhigh", "low", "high")
    const result = orderedEffortOptions(source)
    expect(result).toEqual(options("low", "high", "xhigh"))
    expect(source).toEqual(options("default", "xhigh", "low", "high"))
  })

  test("retains the regular picker for custom modes, a single effort or malformed catalogs", () => {
    expect(orderedEffortOptions(options("default", "custom", "high"))).toBeUndefined()
    expect(orderedEffortOptions(options("default", "high"))).toBeUndefined()
    expect(orderedEffortOptions(options("low", "high"))).toBeUndefined()
    expect(orderedEffortOptions(options("default", "high", "high"))).toBeUndefined()
  })

  test("keeps the provider default outside the slider and rejects invalid positions", () => {
    const steps = orderedEffortOptions(options("default", "low", "max")) ?? []
    expect(effortIndex(steps, "max")).toBe(1)
    expect(effortIndex(steps, "default")).toBe(-1)
    expect(effortIndex(steps, "medium")).toBe(-1)
    expect(effortOptionAt(steps, 0)?.id).toBe("low")
    expect(effortOptionAt(steps, 1)?.id).toBe("max")
    expect(effortOptionAt(steps, -1)).toBeUndefined()
    expect(effortOptionAt(steps, 1.5)).toBeUndefined()
    expect(effortOptionAt(steps, 4)).toBeUndefined()
  })
})
