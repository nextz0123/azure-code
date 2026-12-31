import { expect, test } from "@playwright/test"
import { openDraft, openSession } from "../utils/workspace"

test.use({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } })

test("the home uses the clean brand and retains the original interactive wordmark", async ({ page }) => {
  await openDraft(page, { name: "BrandedDraft" })
  const brand = page.locator('[data-slot="azure-home-brand"]')
  const mascot = page.locator('[data-component="composer-mascot"]')
  const toggle = page.getByRole("button", { name: "Wordmark game", exact: true })

  await expect(brand).toBeVisible()
  await expect(brand).toHaveText("Azure Code")
  await expect(mascot).toBeVisible()
  await expect(mascot).toHaveAttribute("aria-hidden", "true")
  await expect(mascot).toHaveCSS("pointer-events", "none")

  // The app setting can override the OS setting. A reduced-motion user can reveal the static pins or return to the logo.
  await page.evaluate(() => { document.documentElement.dataset.motion = "reduce" })
  await expect(mascot.locator('[data-slot="mascot-body"]')).toHaveCSS("animation-name", "none")
  await toggle.press("Enter")
  await expect(brand).toHaveCount(0)
  const grip = page.getByRole("button", { name: "Interact with the wordmark mascot or start the game" })
  await expect(grip).toBeVisible()
  await grip.press("Space")
  await expect(page.locator('[data-slot="new-session-pins"]')).toBeAttached()
  await page.getByRole("button", { name: "Back to logo", exact: true }).press("Enter")
  await expect(brand).toBeVisible()
  await expect(page.locator('[data-slot="new-session-pins"]')).toHaveCount(0)
})

test("the same non-interactive companion remains present on chat follow-ups", async ({ page }) => {
  const { editor } = await openSession(page, { name: "BrandedChat" })
  const mascot = page.locator('[data-component="composer-mascot"]')
  await expect(mascot).toBeVisible()
  await expect(mascot).toHaveCSS("pointer-events", "none")
  await editor.fill("Continue from here")
  await expect(editor).toHaveText("Continue from here")
})
