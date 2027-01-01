import { createEffect, createSignal, on, onCleanup } from "solid-js"
import { initialRimuru, rimuruFace, transitionRimuru, type RimuruEvent } from "./rimuru-machine"
import { rimuruPixelSvg, type RimuruFace } from "./rimuru-pixel"
import "./mascot.css"

export function Rimuru(props: { working?: boolean; perch?: boolean; face?: RimuruFace }) {
  const face = () => props.face ?? (props.working ? "focused" : "resting")
  return (
    <span
      data-component={props.perch ? "composer-mascot" : "welcome-mascot"}
      data-pet="rimuru"
      data-face={face()}
      data-working={props.working ? "true" : undefined}
      aria-hidden="true"
    >
      <span data-slot="mascot-glow" />
      <span data-slot="mascot-sparks"><i /><i /><i /></span>
      <span data-slot="mascot-body" innerHTML={rimuruPixelSvg(face())} />
    </span>
  )
}

export function ComposerMascot(props: { working?: boolean }) {
  const [state, setState] = createSignal({
    ...initialRimuru,
    activity: props.working ? "working" as const : "idle" as const,
  } as typeof initialRimuru)
  const dispatch = (event: RimuruEvent) => setState((current) => transitionRimuru(current, event))

  createEffect(on(() => !!props.working, (working) => dispatch({ type: working ? "work.started" : "work.finished" })))
  createEffect(on(() => state().activity, (activity) => {
    if (activity !== "done") return
    const timer = setTimeout(() => dispatch({ type: "celebration.ended" }), 4500)
    onCleanup(() => clearTimeout(timer))
  }))
  createEffect(on(() => state().interaction.startsWith("poked"), (poked) => {
    if (!poked) return
    const timer = setTimeout(() => dispatch({ type: "pet.recovered" }), 850)
    onCleanup(() => clearTimeout(timer))
  }))

  return (
    <div data-slot="rimuru-track">
      <button
        type="button"
        data-slot="rimuru-interaction"
        data-activity={state().activity}
        aria-label="Rimuru"
        on:pointerenter={() => dispatch({ type: "pointer.entered" })}
        on:pointerleave={() => dispatch({ type: "pointer.left" })}
        on:click={() => dispatch({ type: "pet.clicked" })}
      >
        <Rimuru perch working={props.working} face={rimuruFace(state())} />
      </button>
    </div>
  )
}
