import { createUniqueId } from "solid-js"

/** The two marks share a single accessible name in the surrounding brand. */
export function AzureBrandMark(props: { class?: string }) {
  const orb = `azure-home-brand-${createUniqueId()}`

  return (
    <svg class={props.class} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <g data-mark="pixel" shape-rendering="crispEdges">
        <path
          fill="#f5f5f7"
          fill-rule="evenodd"
          d="M20 6h16v6h6v10h6v12h6v16H42V40H14v10H2V34h6V22h6V12h6zM24 18v6h-4v8h16v-8h-4v-6z"
        />
        <path fill="#8be7cd" d="M2 42h12v8H2zm40 0h12v8H42zM24 44h8v8h-8z" />
      </g>
      <g data-mark="coral">
        <defs>
          <radialGradient id={orb} cx=".34" cy=".24" r=".77">
            <stop stop-color="#ffe5cf" />
            <stop offset=".38" stop-color="#ff948a" />
            <stop offset=".75" stop-color="#f54162" />
            <stop offset="1" stop-color="#a51745" />
          </radialGradient>
        </defs>
        <circle cx="28" cy="28" r="25" fill={`url(#${orb})`} stroke="#ff9ca1" stroke-width=".8" />
        <path
          d="M17 33 28 15l11 18M22 30h12"
          stroke="#601839"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M13 16a20 20 0 0 1 11-7" stroke="white" stroke-width="2" stroke-linecap="round" opacity=".55" />
      </g>
    </svg>
  )
}

export function AzureHomeBrand() {
  return (
    <div data-slot="azure-home-brand">
      <AzureBrandMark />
      <span>Azure Code</span>
    </div>
  )
}
