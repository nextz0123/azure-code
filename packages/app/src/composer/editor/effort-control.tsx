import { createMemo, For, Show, type JSX } from "solid-js"
import { createMediaQuery } from "@solid-primitives/media"
import { Popover } from "@kobalte/core/popover"
import { Button } from "@opencode/ui/button"
import { Icon } from "@opencode/ui/icon"
import { useI18n } from "@opencode/ui/context/i18n"
import { Keybind } from "@opencode/ui/keybind"
import { Tooltip } from "@opencode/ui/tooltip"
import type { ComposerSelectControl } from "./interaction"
import { effortIndex, effortOptionAt, orderedEffortOptions } from "./effort"
import "./effort-control.css"

export function ComposerEffortControl(props: {
  control: ComposerSelectControl
  title: string
  fallback: JSX.Element
}) {
  const i18n = useI18n()
  const mobile = createMediaQuery("(max-width: 767px)")
  const options = createMemo(() => (mobile() ? undefined : orderedEffortOptions(props.control.options())))
  const index = () => effortIndex(options() ?? [], props.control.current())
  const defaultOption = () => props.control.options().find((option) => option.id === "default")
  const label = () => props.control.options().find((option) => option.id === props.control.current())?.label ?? props.control.current()

  const select = (position: number) => {
    const option = effortOptionAt(options() ?? [], position)

    if (option && option.id !== props.control.current()) props.control.onSelect(option.id)
  }

  return (
    <Show when={options()} fallback={props.fallback}>
      {(steps) => (
        <Tooltip
          placement="top"
          value={
            <>
              {props.title}
              <Keybind keys={props.control.keybind?.() ?? ["Shift", "Mod", "D"]} variant="neutral" />
            </>
          }
        >
          <Popover gutter={8} placement="top-start" modal={false}>
            <Popover.Trigger
              as={Button}
              variant="ghost-muted"
              size="normal"
              data-action="composer-effort"
              class="composer-effort-trigger max-w-[220px] justify-start ![font-weight:440]"
              aria-label={props.title}
            >
              <span class="composer-effort-glyph" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span class="truncate capitalize leading-5">{label()}</span>
              <span class="-ms-0.5 -me-1 flex shrink-0">
                <Icon name="chevron-down" />
              </span>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content data-component="composer-effort-popover" aria-label={props.title} data-owns-escape="">
                <div data-slot="effort-heading">
                  <span>{i18n.t("ui.promptInput.effort.title")}</span>
                  <span data-slot="effort-value">{label()}</span>
                </div>
                <Show
                  when={index() >= 0}
                  fallback={
                    <Show when={props.control.current() === "default"}>
                      <p data-slot="effort-default-description">{i18n.t("ui.promptInput.effort.providerDefault")}</p>
                    </Show>
                  }
                >
                  <div data-slot="effort-endpoints" aria-hidden="true">
                    <span>{i18n.t("ui.promptInput.effort.lower")}</span>
                    <span>{i18n.t("ui.promptInput.effort.higher")}</span>
                  </div>
                  <div data-slot="effort-scale">
                    <div
                      data-slot="effort-track"
                      aria-hidden="true"
                      style={{ "--effort-progress": `${(index() / (steps().length - 1)) * 100}%` }}
                    >
                      <For each={steps()}>
                        {(_, position) => (
                          <span
                            data-selected={position() <= index() ? "" : undefined}
                            style={{ "inset-inline-start": `${(position() / (steps().length - 1)) * 100}%` }}
                          />
                        )}
                      </For>
                    </div>
                    <input
                      data-action="composer-effort-slider"
                      type="range"
                      min="0"
                      max={steps().length - 1}
                      step="1"
                      value={index()}
                      aria-label={props.title}
                      aria-valuetext={label()}
                      onInput={(event) => {
                        select(event.currentTarget.valueAsNumber)
                        // While the catalog loads, selecting a variant can be a no-op. Keep the thumb in sync.
                        event.currentTarget.value = String(index())
                      }}
                    />
                  </div>
                </Show>
                <div data-slot="effort-steps">
                  <For each={steps()}>
                    {(option, position) => (
                      <Button
                        variant="ghost-muted"
                        size="small"
                        aria-pressed={props.control.current() === option.id}
                        onClick={() => select(position())}
                      >
                        {option.label}
                      </Button>
                    )}
                  </For>
                </div>
                <div data-slot="effort-default">
                  <Button
                    variant="ghost-muted"
                    size="small"
                    aria-pressed={props.control.current() === "default"}
                    onClick={() => {
                      if (props.control.current() !== "default") props.control.onSelect("default")
                    }}
                  >
                    {defaultOption()?.label ?? "default"}
                  </Button>
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover>
        </Tooltip>
      )}
    </Show>
  )
}
