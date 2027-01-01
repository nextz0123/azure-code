export type RimuruFace = "resting" | "happy" | "focused" | "surprised" | "celebrating"

const eyes: Record<RimuruFace, string> = {
  resting: '<path d="M7 12h2v1h4v-1h1v2H9v-1H7zm11 0h1v1h4v-1h2v1h-2v1h-5z" fill="#163751"/>',
  happy: '<path d="M7 12h2v-2h3v2h2v2h-2v-2H9v2H7zm11 0h2v-2h3v2h2v2h-2v-2h-3v2h-2z" fill="#163751"/>',
  focused: '<path d="M6 10h3v1h3v1h2v2h-3v-1H9v-1H6zm12 2h2v-1h3v-1h3v2h-3v1h-2v1h-3z" fill="#163751"/>',
  surprised: '<path d="M8 10h4v5H8zm12 0h4v5h-4z" fill="#163751"/><path d="M9 10h2v2H9zm12 0h2v2h-2z" fill="#fff"/>',
  celebrating: '<path d="M7 12h2v-2h3v2h2v2h-2v-2H9v2H7zm11 0h2v-2h3v2h2v2h-2v-2h-3v2h-2z" fill="#163751"/><path d="M14 15h4v2h-4z" fill="#397ca6"/>',
}

/** The same small, crisp sprite is used in the app and the desktop companion. */
export function rimuruPixelSvg(face: RimuruFace) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24" shape-rendering="crispEdges" aria-hidden="true">
<path d="M12 2h10v1h3v2h2v2h2v3h1v7h-2v2h-3v1H8v-1H5v-1H3v-3H2v-5h2V7h2V5h3V3h3z" fill="#fff"/>
<path d="M12 3h10v1h3v2h2v2h1v3h1v5h-2v2h-3v1H8v-1H6v-1H4v-3H3v-4h2V8h2V6h3V4h2z" fill="#91d9ff"/>
<path d="M4 13h3v2h4v1h11v-1h4v-3h3v4h-2v2h-3v1H8v-1H6v-1H4z" fill="#58a7d8"/>
<path d="M8 7h2V5h5v2h-4v2H8zm-2 3h2v2H6z" fill="#fff"/>
${eyes[face]}
<path d="M5 15h4v2H5zm19 0h4v2h-4z" fill="#ffb5d5"/>
</svg>`
}
