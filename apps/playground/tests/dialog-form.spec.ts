// A dialog whose parts sit inside a <form>: the body still scrolls between a fixed header and fixed
// actions (Vale, 2027-01-01). jsdom lays nothing out, so this runs in a real browser.
import { expect, test } from "@playwright/test"

for (const around of ["the header, the body and the footer", "the body and the footer"] as const) {
  test(`a form around ${around} keeps the title and the actions in view while the body scrolls`, async ({ page }) => {
    await page.goto("/?view=dialog&theme=vale&ground=stone&chrome=0")
    await expect(page.locator('[data-slot="playground-view"]')).toHaveAttribute("data-view-state", "ready")
    const dialog = page.locator('[data-slot="dialog-content"]', { has: page.locator("form") })
    await expect(dialog).toHaveCount(1)
    if (around === "the body and the footer") {
      await dialog.evaluate((el) => {
        const form = el.querySelector("form")!
        form.before(form.querySelector('[data-slot="dialog-header"]')!)
      })
    }
    const body = dialog.locator('[data-slot="dialog-body"]')
    expect(await body.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(100)
    for (const at of [0, 0.5, 1]) {
      const seen = await body.evaluate((el, share) => {
        el.scrollTop = share * (el.scrollHeight - el.clientHeight)
        const popup = el.closest('[data-slot="dialog-content"]')!
        const box = (slot: string) => popup.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect()
        const edge = popup.getBoundingClientRect()
        const outer = popup.querySelector('[data-slot="dialog-scroll"]')!
        return {
          header: Math.round(box("dialog-header").top - edge.top),
          headerToBody: Math.round(el.getBoundingClientRect().top - box("dialog-header").bottom),
          bodyToFooter: Math.round(box("dialog-footer").top - el.getBoundingClientRect().bottom),
          footer: Math.round(edge.bottom - box("dialog-footer").bottom),
          outerScroll: outer.scrollHeight - outer.clientHeight,
          outerFade: getComputedStyle(outer).getPropertyValue("--fade-bottom"),
        }
      }, at)
      // As with no form: the header under the dialog's own 20, the body against both rules, the footer at the edge.
      expect(seen, `scrolled ${at * 100}%`).toEqual({ header: 20, headerToBody: 0, bodyToFooter: 0, footer: 0, outerScroll: 0, outerFade: "0px" })
    }
  })
}

test("the form still submits from its button and from Enter in a field", async ({ page }) => {
  await page.goto("/?view=dialog&theme=vale&ground=stone&chrome=0")
  await expect(page.locator('[data-slot="playground-view"]')).toHaveAttribute("data-view-state", "ready")
  const form = page.locator('[data-slot="dialog-content"] form')
  await form.evaluate((el) => el.addEventListener("submit", () => el.setAttribute("data-sent", String(Number(el.getAttribute("data-sent") ?? 0) + 1))))
  await form.getByRole("button", { name: "Save login" }).click()
  await expect(form).toHaveAttribute("data-sent", "1")
  await form.locator("input").first().press("Enter")
  await expect(form).toHaveAttribute("data-sent", "2")
})
