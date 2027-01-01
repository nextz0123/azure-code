import { expect, test } from "bun:test"
import { render } from "solid-js/web"
import { ComposerMascot, Rimuru } from "./mascot"
import { initialRimuru, rimuruFace, transitionRimuru } from "./rimuru-machine"

test("the composer pet responds to hover and clicks without submitting the prompt", async () => {
  const host = document.createElement("form")
  let submitted = false
  host.addEventListener("submit", (event) => { event.preventDefault(); submitted = true })
  const dispose = render(() => <ComposerMascot />, host)
  try {
    const button = host.querySelector("button")!
    expect(button.type).toBe("button")
    expect(host.querySelector('[data-pet="rimuru"]')?.getAttribute("data-face")).toBe("resting")
    await Promise.resolve()
    button.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true }))
    await Promise.resolve()
    button.click()
    expect(submitted).toBe(false)
  } finally { dispose() }
})

test("welcome and composer use crisp pixel sprites", async () => {
  const host = document.createElement("div")
  const dispose = render(() => <><Rimuru /><ComposerMascot working /></>, host)
  try {
    await Promise.resolve()
    expect(host.querySelectorAll('svg[shape-rendering="crispEdges"]')).toHaveLength(2)
    expect(host.querySelector('[data-working]')?.getAttribute("data-face")).toBe("focused")
  } finally { dispose() }
})

test("completion celebrates and a new run supersedes it", () => {
  const working = transitionRimuru(initialRimuru, { type: "work.started" })
  const done = transitionRimuru(working, { type: "work.finished" })
  expect(rimuruFace(done)).toBe("celebrating")
  const restarted = transitionRimuru(done, { type: "work.started" })
  expect(transitionRimuru(restarted, { type: "celebration.ended" })).toBe(restarted)
  expect(rimuruFace(transitionRimuru(done, { type: "celebration.ended" }))).toBe("resting")
})

test("a poke recovers correctly after the pointer leaves", () => {
  const over = transitionRimuru(initialRimuru, { type: "pointer.entered" })
  const poked = transitionRimuru(over, { type: "pet.clicked" })
  const left = transitionRimuru(poked, { type: "pointer.left" })
  expect(rimuruFace(left)).toBe("surprised")
  expect(rimuruFace(transitionRimuru(left, { type: "pet.recovered" }))).toBe("resting")
})
