import { createUniqueId } from "solid-js"
import "./mascot.css"

/** Rimuru's slime form, drawn from the supplied expression sheets. */
export function Rimuru(props: { working?: boolean; perch?: boolean }) {
  const id = "rimuru-" + createUniqueId()
  const outline = "M8 70C8 40 39 8 79 8s73 31 73 62c0 26-28 38-72 38S8 96 8 70Z"

  return (
    <span
      data-component={props.perch ? "composer-mascot" : "welcome-mascot"}
      data-pet="rimuru"
      data-working={props.working ? "true" : undefined}
      aria-hidden="true"
    >
      <span data-slot="mascot-glow" />
      <span data-slot="mascot-sparks">
        <i />
        <i />
        <i />
      </span>
      <svg viewBox="0 0 160 116" fill="none" data-slot="mascot-body">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stop-color="#b3e7ff" />
            <stop offset=".54" stop-color="#91d8ff" />
            <stop offset="1" stop-color="#aee1ff" />
          </linearGradient>
        </defs>
        <path d={outline} stroke="#fff" stroke-width="11" />
        <path d={outline} fill={`url(#${id})`} stroke="#60b6e4" stroke-width="1.8" />
        <path
          fill="#65b4df"
          d="M27 89c1-8 16-10 26-13 12-4 4-10-4-13-13-5-8-16 5-21 7-3 15-2 23-5 7-2 11 2 17 2 10 0 10 8 18 10 11 3 19 13 18 23-1 16-22 26-46 29-19 2-59 0-57-12Z"
        />
        <path
          d="M19 85c9 12 33 18 57 18 32 0 58-6 69-22"
          stroke="#dcf5ff"
          stroke-width="3"
          stroke-linecap="round"
          opacity=".65"
        />
        <g fill="#fff">
          <ellipse cx="52" cy="27" rx="19" ry="8" transform="rotate(-30 52 27)" />
          <ellipse cx="27" cy="45" rx="7" ry="3.3" transform="rotate(-48 27 45)" />
        </g>
        <g data-slot="mascot-eyes" stroke="#102130" stroke-width="3.3" stroke-linecap="round">
          <g data-face="happy">
            <path d="M24 59Q46 39 68 57M92 57Q114 39 136 59" />
            <g fill="#ffd7f3" stroke="none">
              <ellipse cx="34" cy="67" rx="13" ry="5.6" />
              <ellipse cx="126" cy="67" rx="13" ry="5.6" />
            </g>
            <path stroke-width="1.6" d="M30 64l-1 6m6-6-1 6m6-6-1 6m82-6 1 6m4-6 1 6m4-6 1 6" />
          </g>
          <g data-face="resting">
            <path d="M24 61q20 13 40-2m32 0q20 15 40 2" />
            <path d="M22 73h12m92 0h12" stroke="#ffdaef" stroke-width="7" />
          </g>
          <g data-face="focused">
            <path d="M21 53q27 3 50 18M89 71q23-15 50-18" />
            <path stroke-width="2.1" d="m60 59 13 8m14 0 13-8" />
            <path d="M26 65l10 2m88 0 10-2" stroke="#ffdbef" stroke-width="6" />
          </g>
        </g>
      </svg>
    </span>
  )
}

export function ComposerMascot(props: { working?: boolean }) {
  return <Rimuru perch working={props.working} />
}
