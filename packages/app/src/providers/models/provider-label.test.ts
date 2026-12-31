import { expect, test } from "bun:test"
import { providerDisplayName } from "./provider-label"

test("labels the keyless LarpCode integration with its actual Kilo service without renaming other providers", () => {
  const label = "Kilo via LarpCode"
  const provider = { id: "larpcode", name: "LarpCode" }

  expect(providerDisplayName(provider, label)).toBe(label)
  expect(provider).toEqual({ id: "larpcode", name: "LarpCode" })
  expect(providerDisplayName({ id: "opencode", name: "OpenCode" }, label)).toBe("OpenCode")
  expect(providerDisplayName({ id: "custom", name: "LarpCode" }, label)).toBe("LarpCode")
})
