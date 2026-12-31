import { expect, test } from "@playwright/test"
import { provider } from "../utils/app"
import { openSession } from "../utils/workspace"

test("ordered reasoning presets have a keyboard-accessible desktop slider", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openSession(page, {
    name: "ComposerEffort",
    provider: provider({ id: "effort-model", name: "Effort Model", variants: { high: {}, low: {}, max: {} } }),
  })

  const button = page.getByRole("button", { name: "Choose model variant", exact: true })
  await page.mouse.move(0, 0)
  await expect(button).toHaveCSS("opacity", "1")
  await button.click()
  const panel = page.getByRole("dialog", { name: "Choose model variant", exact: true })
  const slider = panel.getByRole("slider")
  const defaultButton = panel.getByRole("button", { name: "default", exact: true })
  await expect(defaultButton).toHaveAttribute("aria-pressed", "true")
  await expect(slider).toBeHidden()
  await panel.getByRole("button", { name: "low", exact: true }).click()
  await expect(slider).toBeVisible()
  await panel.evaluate(() => { document.documentElement.dataset.motion = "reduce" })
  await expect(panel).toHaveCSS("animation-name", "none")
  await slider.focus()
  await slider.press("Home")
  await expect(slider).toHaveAttribute("aria-valuetext", "low")
  await slider.press("ArrowRight")
  await expect(slider).toHaveAttribute("aria-valuetext", "high")
  await slider.press("End")
  await expect(slider).toHaveAttribute("aria-valuetext", "max")
  await expect(panel.getByRole("button", { name: "max", exact: true })).toHaveAttribute("aria-pressed", "true")
  await slider.press("Escape")
  await expect(panel).toBeHidden()
  await expect(button).toBeFocused()
  await expect(button).toHaveText("max")
  await button.click()
  await defaultButton.click()
  await expect(defaultButton).toHaveAttribute("aria-pressed", "true")
  await expect(slider).toBeHidden()
  await defaultButton.press("Escape")
  await expect(button).toBeFocused()
  await expect(button).toHaveText("default")
})
