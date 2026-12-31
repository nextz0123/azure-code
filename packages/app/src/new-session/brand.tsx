import { createUniqueId } from "solid-js"

/** An original geometric coral mark, drawn as vectors rather than a character illustration or the upstream wordmark. */
export function AzureBrandMark(props: { class?: string }) {
  const orb = `azure-home-brand-${createUniqueId()}`

  return (
    <svg class={props.class} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={orb} cx=".34" cy=".24" r=".77">
          <stop stop-color="#ffe5cf" />
          <stop offset=".38" stop-color="#ff948a" />
          <stop offset=".75" stop-color="#f54162" />
          <stop offset="1" stop-color="#a51745" />
        </radialGradient>
      </defs>
      <circle cx="28" cy="28" r="25" fill={`url(#${orb})`} stroke="#ff9ca1" stroke-width=".8" />
      <path d="M17 33 28 15l11 18M22 30h12" stroke="#601839" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M13 16a20 20 0 0 1 11-7" stroke="white" stroke-width="2" stroke-linecap="round" opacity=".55" />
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
