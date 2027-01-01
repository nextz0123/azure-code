import { expect, test } from "bun:test"
import { render } from "solid-js/web"
import { ComposerMascot, Rimuru } from "./mascot"

test.each([false, true])("Rimuru reflects submit state without catching focus (working=%s)", (working) => {
  const host = document.createElement("div")
  const dispose = render(() => <ComposerMascot working={working} />, host)
  try {
    const pet = host.querySelector('[data-pet="rimuru"]')!
    expect(pet.getAttribute("aria-hidden")).toBe("true")
    expect(pet.hasAttribute("data-working")).toBe(working)
    expect(pet.querySelector("[tabindex],button,a,input")).toBeNull()
    expect(pet.querySelectorAll("[data-face]")).toHaveLength(3)
  } finally {
    dispose()
  }
})

test("the welcome and composer mascots do not share gradient references", () => {
  const host = document.createElement("div")
  const dispose = render(
    () => (
      <>
        <Rimuru />
        <ComposerMascot />
      </>
    ),
    host,
  )
  try {
    const ids = [...host.querySelectorAll("defs [id]")].map((node) => node.id)
    expect(new Set(ids).size).toBe(2)
    expect(host.querySelectorAll('[data-component="composer-mascot"]')).toHaveLength(1)
    expect(host.querySelectorAll('[data-component="welcome-mascot"]')).toHaveLength(1)
  } finally {
    dispose()
  }
})
