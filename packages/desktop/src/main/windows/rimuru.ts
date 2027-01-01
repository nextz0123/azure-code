import { app, BrowserWindow, screen, type Rectangle } from "electron"
import { rimuruPixelSvg } from "@opencode/app/rimuru-pixel"
import { focusWindow, showWindow } from "./focus"
import { transitionDesktopRimuru, type DesktopRimuruActivity } from "./rimuru-state"

const WIDTH = 112
const HEIGHT = 92
const windows = new Map<BrowserWindow, DesktopRimuruActivity>()
let preferred: BrowserWindow | undefined
let companion: BrowserWindow | undefined
let movement: ReturnType<typeof setInterval> | undefined
let settle: ReturnType<typeof setTimeout> | undefined
let reducedMotion = true
let ready = false
let position = 0
let direction = 1
let lastTick = 0

function documentForRimuru(activity: DesktopRimuruActivity) {
  const faces = ["resting", "focused", "celebrating", "happy"] as const
  return `<!doctype html><html><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden;background:transparent}
body{display:grid;place-items:end center;cursor:pointer;user-select:none}
.pet{position:relative;width:86px;height:68px;display:grid;place-items:center;transform-origin:50% 85%}
.pet:before{content:"";position:absolute;bottom:2px;left:8px;right:8px;height:9px;border-radius:50%;background:#10283d55;filter:blur(2px)}
.face{display:none;position:absolute;inset:0}.face svg{width:100%;height:100%;filter:drop-shadow(0 2px 2px #09283f80)}
body[data-activity="idle"] .resting,body[data-activity="working"] .focused,body[data-activity="done"] .celebrating{display:block}
body:hover .face{display:none!important}body:hover .happy{display:block!important}
.spark{position:absolute;width:6px;height:6px;background:#d3f4ff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:0}
.spark.a{left:0;top:17px}.spark.b{right:1px;top:8px;animation-delay:.2s}
@media(prefers-reduced-motion:no-preference){
.pet{animation:hop 1.4s ease-in-out infinite}
body[data-activity="working"] .pet{animation-duration:.8s}
body[data-activity="done"] .pet,body:hover .pet{animation:celebrate .7s ease-in-out infinite}
body[data-activity="done"] .spark,body:hover .spark{animation:spark .8s ease-out infinite}
}
@keyframes hop{0%,65%,100%{transform:none}12%,48%{transform:scale(1.09,.88)}29%{transform:translateY(-9px) scale(.96,1.04)}}
@keyframes celebrate{0%,100%{transform:scale(1.08,.9)}50%{transform:translateY(-16px) scale(.95,1.06)}}
@keyframes spark{0%{opacity:0;transform:translateY(3px) scale(.5)}35%{opacity:1}100%{opacity:0;transform:translateY(-12px) scale(.4)}}
</style><body data-activity="${activity}" title="Rimuru"><div class="pet">
${faces.map((face) => `<span class="face ${face}">${rimuruPixelSvg(face)}</span>`).join("")}
<i class="spark a"></i><i class="spark b"></i></div></body></html>`
}

function stopMovement() {
  if (movement) clearInterval(movement)
  movement = undefined
}

function hide() {
  stopMovement()
  companion?.hide()
}

function dispose() {
  if (settle) clearTimeout(settle)
  settle = undefined
  stopMovement()
  const current = companion
  companion = undefined
  ready = false
  if (current && !current.isDestroyed()) current.destroy()
}

function targetWindow() {
  if (preferred && !preferred.isDestroyed() && windows.has(preferred)) return preferred
  return [...windows.keys()].find((win) => !win.isDestroyed())
}

function activity() {
  const values = [...windows.values()]
  if (values.includes("working")) return "working"
  if (values.includes("done")) return "done"
  return "idle"
}

function boundsFor(win: BrowserWindow): Rectangle {
  return screen.getDisplayMatching(win.getBounds()).workArea
}

function move() {
  const target = targetWindow()
  const pet = companion
  if (!target || !pet || pet.isDestroyed() || !pet.isVisible()) return
  const area = boundsFor(target)
  const max = Math.max(0, area.width - WIDTH)
  const now = Date.now()
  const elapsed = Math.min(100, Math.max(0, now - lastTick))
  lastTick = now
  const cursor = screen.getCursorScreenPoint()
  const bounds = pet.getBounds()
  const hovering = cursor.x >= bounds.x && cursor.x < bounds.x + WIDTH && cursor.y >= bounds.y && cursor.y < bounds.y + HEIGHT
  if (!reducedMotion && !hovering) {
    position += direction * elapsed * .035
    if (position >= max) { position = max; direction = -1 }
    if (position <= 0) { position = 0; direction = 1 }
  }
  position = Math.min(position, max)
  const x = area.x + Math.round(position)
  const y = area.y + Math.max(0, area.height - HEIGHT - 4)
  if (bounds.x !== x || bounds.y !== y) pet.setPosition(x, y, false)
}

function updateFace() {
  if (!companion || !ready || companion.isDestroyed()) return
  void companion.webContents.executeJavaScript(`document.body.dataset.activity = "${activity()}"`).catch(() => undefined)
}

function show() {
  const target = targetWindow()
  if (!target || [...windows.keys()].some((win) => !win.isDestroyed() && win.isFocused())) return hide()
  if (!companion || companion.isDestroyed()) {
    const area = boundsFor(target)
    position = Math.max(0, area.width - WIDTH - 24)
    direction = -1
    const pet = new BrowserWindow({
      x: area.x + position,
      y: area.y + Math.max(0, area.height - HEIGHT - 4),
      width: WIDTH,
      height: HEIGHT,
      transparent: true,
      frame: false,
      show: false,
      skipTaskbar: true,
      resizable: false,
      alwaysOnTop: true,
      hasShadow: false,
    })
    companion = pet
    ready = false
    pet.on("focus", () => {
      const owner = targetWindow()
      if (owner) {
        showWindow(owner)
        focusWindow(owner, app)
      }
      hide()
    })
    pet.once("closed", () => {
      if (companion !== pet) return
      companion = undefined
      ready = false
      stopMovement()
    })
    pet.webContents.once("did-finish-load", () => {
      if (companion !== pet || pet.isDestroyed()) return
      ready = true
      updateFace()
      void pet.webContents.executeJavaScript("matchMedia('(prefers-reduced-motion: reduce)').matches")
        .then((value: boolean) => { reducedMotion = value })
        .catch(() => { reducedMotion = true })
      if (![...windows.keys()].some((win) => !win.isDestroyed() && win.isFocused())) reveal()
    })
    void pet.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(documentForRimuru(activity())))
      .catch(() => { if (companion === pet) dispose() })
    return
  }
  if (ready) reveal()
}

function reveal() {
  if (!companion || companion.isDestroyed()) return
  updateFace()
  companion.showInactive()
  lastTick = Date.now()
  move()
  stopMovement()
  movement = setInterval(move, 50)
}

function schedule() {
  if (settle) clearTimeout(settle)
  settle = setTimeout(() => { settle = undefined; show() }, 180)
}

export function setRimuruWorking(win: BrowserWindow | null, working: boolean) {
  if (!win || win.isDestroyed()) return
  if (!windows.has(win)) {
    windows.set(win, "idle")
    preferred = win
    win.on("focus", () => {
      preferred = win
      windows.set(win, transitionDesktopRimuru(windows.get(win) ?? "idle", { type: "window.focused" }))
      if (settle) clearTimeout(settle)
      hide()
    })
    win.on("blur", schedule)
    win.on("minimize", schedule)
    win.on("closed", () => {
      windows.delete(win)
      if (preferred === win) preferred = undefined
      if (!windows.size) dispose()
      else schedule()
    })
    if (!win.isFocused()) schedule()
  }
  windows.set(win, transitionDesktopRimuru(windows.get(win) ?? "idle", {
    type: "work.changed", working, focused: win.isFocused(),
  }))
  updateFace()
}

app.once("before-quit", dispose)
