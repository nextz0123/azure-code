import { createEffect, on, onCleanup } from "solid-js"
import { useGlobal } from "@/runtime/server/runtime"
import { ServerConnection, useServers } from "@/runtime/server/registry"
import { usePlatform } from "@/runtime/platform/platform"

/** Report actual running sessions even when their composer is no longer visible. */
export function RimuruDesktopActivity() {
  const platform = usePlatform()
  if (!platform.setRimuruWorking) return null
  const global = useGlobal()
  const servers = useServers()

  createEffect(on(
    () => servers.visible.some((server) => {
      const data = global.serverCtx(ServerConnection.key(server))?.data
      return !!data && data.session.list().some((session) => data.session.status(session.id) === "running")
    }),
    (working) => { void platform.setRimuruWorking?.(working).catch(() => undefined) },
  ))
  onCleanup(() => { void platform.setRimuruWorking?.(false).catch(() => undefined) })
  return null
}
