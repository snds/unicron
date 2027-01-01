// At twice the text size in a small window a sheet's header and footer can be taller than the sheet.
// Its buttons must still be reachable: the whole sheet scrolls then. A unit test lays nothing out, so
// this runs in a real browser, on the built playground.
import { expect, test, type Page } from "@playwright/test"

async function open(page: Page, name: string, width: number, height: number, text: number) {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width, height })
  await page.goto(`/?view=${name}&theme=vale&ground=stone&chrome=0`)
  await expect(page.locator('[data-slot="playground-view"]')).toHaveAttribute("data-view-state", "ready")
  await page.evaluate(
    async ({ width, height, text }) => {
      await document.fonts.ready
      document.documentElement.style.fontSize = `${text}px`
      // A stage is the screen its sheet opens in: give it the window's size.
      for (const stage of document.querySelectorAll<HTMLElement>("[data-stage]")) Object.assign(stage.style, { width: `${width}px`, height: `${height}px`, maxWidth: "none" })
      for (let i = 0; i < 4; i++) await new Promise((done) => requestAnimationFrame(done))
    },
    { width, height, text }
  )
}

/** Each footer button of each open sheet: can it be scrolled fully inside its sheet? And is the body at least a line tall? */
const reach = (page: Page) =>
  page.evaluate(() => {
    const popups = [...document.querySelectorAll<HTMLElement>('[data-slot="sheet-content"], [data-slot="review-frame"]')]
    return popups.flatMap((popup) => {
      const title = popup.querySelector("h2")?.textContent ?? ""
      const body = popup.querySelector<HTMLElement>('[data-slot="sheet-body"], [data-slot="review-body"]')
      const style = body ? getComputedStyle(body) : null
      const line = body && style ? body.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) : Infinity
      return [...popup.querySelectorAll<HTMLElement>('[data-slot="sheet-footer"] button, [data-slot="review-footer"] button')].map((button) => {
        button.scrollIntoView({ block: "nearest" })
        const box = button.getBoundingClientRect()
        const edge = popup.getBoundingClientRect()
        const inside = box.top >= edge.top - 1 && box.bottom <= edge.bottom + 1
        // A tall label in a very short sheet: its end can be scrolled to, which is as much as can be asked.
        const ok = (inside || box.height > edge.height) && line >= 19
        return { name: `${title}: ${button.textContent}`, ok }
      })
    })
  })

for (const view of ["sheet", "approval-sheet", "confirm-dialog", "adaptive"]) {
  test(`every button in a sheet's footer can be reached at twice the text size in a small window (${view})`, async ({ page }) => {
    for (const [width, height] of [[390, 700], [320, 568], [700, 500], [1280, 400]]) {
      await open(page, view, width, height, 32)
      const seen = await reach(page)
      expect(seen.length, `${width}x${height}`).toBeGreaterThan(0)
      expect(seen.filter((b) => !b.ok), `${width}x${height}`).toEqual([])
    }
  })
}

test("at the normal text size a sheet's own box does not scroll: only its body does", async ({ page }) => {
  for (const view of ["sheet", "approval-sheet"]) {
    await open(page, view, 390, 844, 16)
    const over = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-slot="sheet-content"], [data-slot="review-frame"]')].map((el) => el.scrollHeight - el.clientHeight)
    )
    expect(over.length).toBeGreaterThan(0)
    expect(Math.max(...over), view).toBeLessThanOrEqual(0)
  }
})
