import { createUniqueId } from "solid-js"
import "./mascot.css"

/** Decorative, original geometric companion. It never intercepts input or changes the composer state. */
export function ComposerMascot(props: { working?: boolean }) {
  const body = `composer-mascot-${createUniqueId()}`

  return (
    <span data-component="composer-mascot" data-working={props.working ? "true" : undefined} aria-hidden="true">
      <span data-slot="mascot-glow" />
      <span data-slot="mascot-sparks">
        <i />
        <i />
        <i />
      </span>
      <svg viewBox="0 0 60 43" fill="none" data-slot="mascot-body">
        <defs>
          <linearGradient id={body} x1="20" y1="4" x2="39" y2="38" gradientUnits="userSpaceOnUse">
            <stop stop-color="#ffb3aa" />
            <stop offset=".42" stop-color="#fb5367" />
            <stop offset="1" stop-color="#a21441" />
          </linearGradient>
        </defs>
        <ellipse cx="30" cy="38" rx="23" ry="3" fill="#78112d" opacity=".55" />
        <path d="M11 28C11 15 19 8 30 8s19 7 19 20v4c0 5-6 7-11 7H22c-5 0-11-2-11-7z" fill={`url(#${body})`} stroke="#ff8e9b" stroke-width="1.1" />
        <path d="M30 8V5m-2-1h4" stroke="#ffbbab" stroke-width="1.7" stroke-linecap="round" />
        <path d="M15 31q2 5 7 5m16 0q5 0 7-5" stroke="#ffc2b3" stroke-width="1.1" stroke-linecap="round" opacity=".7" />
        <rect x="19" y="17" width="22" height="12" rx="6" fill="#54132e" stroke="#ff8292" stroke-width=".8" />
        <g data-slot="mascot-eyes" fill="#fff0db">
          <rect x="24" y="20" width="3.4" height="5.4" rx="1.7" />
          <rect x="32.6" y="20" width="3.4" height="5.4" rx="1.7" />
        </g>
        <path d="M21 13q4-3 9-3" stroke="white" stroke-width="1.3" stroke-linecap="round" opacity=".55" />
      </svg>
    </span>
  )
}
