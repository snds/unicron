import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button, buttonVariants } from "./button"

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "ghost-muted",
  "destructive",
  "ghost-destructive",
  "link",
  "needs-you",
  "needs-you-outline",
  "needs-you-text",
] as const
const NEEDS_YOU = ["needs-you", "needs-you-outline", "needs-you-text"] as const
const BOXED_SIZES = ["default", "sm", "lg", "xs"] as const
const classesOf = (props: Parameters<typeof buttonVariants>[0]) => buttonVariants(props).split(/\s+/)

// A link drawn as a button takes buttonVariants' classes straight into className, with no merge of
// its own. They arrive merged, so a caller's class replaces the variant's instead of sitting beside it.
describe("buttonVariants", () => {
  it("draws an outlined kind's edge inside the box, with no border of its own", () => {
    const classes = classesOf({ variant: "secondary" })
    expect(classes).toEqual(expect.arrayContaining(["inset-ring", "inset-ring-line-field", "text-text-body"]))
    expect(classes.some((c) => c === "border" || c.startsWith("border-"))).toBe(false)
  })

  it("keeps a caller's class over the variant's", () => {
    const classes = classesOf({ variant: "secondary", className: "inset-ring-input" })
    expect(classes).toContain("inset-ring-input")
    expect(classes).not.toContain("inset-ring-line-field")
  })
})

describe("Button kinds (2026-11 direction, Figma 15:478)", () => {
  it("Primary is the primary fill with its on-fill label", () => {
    expect(classesOf({})).toEqual(expect.arrayContaining(["bg-primary", "text-primary-foreground"]))
  })

  it("outline is secondary under its older name", () => {
    expect(buttonVariants({ variant: "outline" })).toBe(buttonVariants({ variant: "secondary" }))
  })

  it("ghost is text only: no fill and no edge at rest, and the same padding as a boxed kind", () => {
    const classes = classesOf({ variant: "ghost" })
    expect(classes).toContain("text-foreground")
    expect(classes.some((c) => c.startsWith("bg-") || c.startsWith("inset-ring"))).toBe(false)
    expect(classes).toEqual(expect.arrayContaining(["h-control-m", "px-3"]))
  })

  it("destructive is the critical fill with its on-fill label", () => {
    expect(classesOf({ variant: "destructive" })).toEqual(expect.arrayContaining(["bg-critical-fill", "text-critical-on-fill"]))
  })

  it("the needs-you kinds: one solid purple, and two in the message's ink", () => {
    expect(classesOf({ variant: "needs-you" })).toEqual(expect.arrayContaining(["bg-needs-you-fill", "text-needs-you-on-fill"]))
    expect(classesOf({ variant: "needs-you-outline" })).toEqual(
      expect.arrayContaining(["inset-ring", "inset-ring-message-needs-you-edge", "text-message-needs-you-ink"])
    )
    const text = classesOf({ variant: "needs-you-text" })
    expect(text).toContain("text-message-needs-you-ink")
    expect(text.some((c) => c.startsWith("bg-") || c.startsWith("inset-ring"))).toBe(false)
    // The same padding as the solid one, so the two line up side by side.
    for (const size of ["default", "sm"] as const) {
      const padding = (variant: (typeof NEEDS_YOU)[number]) => classesOf({ variant, size }).filter((c) => /^(h|px|py)-/.test(c))
      expect(padding("needs-you-text")).toEqual(padding("needs-you"))
    }
    for (const variant of NEEDS_YOU) {
      const classes = classesOf({ variant })
      expect(classes.some((c) => /(^|:)(text|inset-ring)-foreground/.test(c))).toBe(false)
    }
  })

  it("every kind names its own label ink (the overline role would otherwise make it label grey)", () => {
    for (const variant of VARIANTS) expect(classesOf({ variant }).some((c) => c.startsWith("text-"))).toBe(true)
  })
})

describe("Button sizes", () => {
  it("M is 32 tall and S 28, both 12 in; L is 40 and 16 in (Figma Button 2.0)", () => {
    expect(classesOf({ size: "default" })).toEqual(expect.arrayContaining(["h-control-m", "px-3", "py-1.5"]))
    expect(classesOf({ size: "sm" })).toEqual(expect.arrayContaining(["h-control-s", "px-3", "py-1"]))
    expect(classesOf({ size: "lg" })).toEqual(expect.arrayContaining(["h-control-l", "px-4", "py-2.5"]))
  })

  it("the icon sizes are squares of the same heights", () => {
    expect(classesOf({ size: "icon" })).toContain("size-control-m")
    expect(classesOf({ size: "icon-sm" })).toContain("size-control-s")
    expect(classesOf({ size: "icon-lg" })).toContain("size-control-l")
  })

  it("older size names still work, as the nearest of the three", () => {
    expect(buttonVariants({ size: "xs" })).toBe(buttonVariants({ size: "sm" }))
    expect(buttonVariants({ size: "icon-xs" })).toBe(buttonVariants({ size: "icon-sm" }))
  })

  it("the label is ui/emphasis in sentence case (control/strong at L), 6px from a 20px icon", () => {
    for (const size of BOXED_SIZES) {
      const classes = classesOf({ size })
      expect(classes).toEqual(expect.arrayContaining([size === "lg" ? "type-control-strong" : "type-ui-emphasis", "gap-1.5", "[&_svg:not([class*='size-'])]:size-icon"]))
    }
  })

  it("every size is under 44px, so each widens its touch target on a coarse pointer", () => {
    for (const size of ["default", "sm", "xs", "lg", "icon", "icon-sm", "icon-xs", "icon-lg"] as const) expect(classesOf({ size })).toContain("hit-area")
  })

  it("an inline text action keeps the sentence's own type, and is underlined at rest", () => {
    const classes = classesOf({ variant: "link", size: "inline" })
    expect(classes).toContain("underline")
    expect(classes).not.toContain("type-overline")
    expect(classes).not.toContain("hit-area")
  })

  it("a pressed link takes the body ink, underlined, and never a dimmed ink", () => {
    const classes = classesOf({ variant: "link" })
    expect(classes).toEqual(expect.arrayContaining(["text-primary-text", "hover:underline", "active:underline", "active:text-text-body"]))
    // Dimmed to 80% the ink fell under the label floor on graphite (Lc 43 to 45), unseen by the gate.
    expect(classes.some((name) => /^active:text-\S+\/\d+$/.test(name))).toBe(false)
  })

  it("the corner is fully round (Sean, 2026-11-28), and shape=\"pill\" changes nothing", () => {
    expect(classesOf({})).toContain("rounded-full")
    const pill = classesOf({ shape: "pill" })
    expect(pill).toContain("rounded-full")
    expect(buttonVariants({ shape: "pill", size: "sm" })).toBe(buttonVariants({ size: "sm" }))
  })

  it("shape=\"soft\" is the 6px corner, and 8px on the large sizes", () => {
    for (const size of ["default", "sm", "icon", "icon-sm"] as const) expect(classesOf({ shape: "soft", size })).toContain("rounded-sm")
    for (const size of ["lg", "icon-lg"] as const) expect(classesOf({ shape: "soft", size })).toContain("rounded-md")
    for (const size of ["default", "lg", "icon"] as const) expect(classesOf({ shape: "soft", size })).not.toContain("rounded-full")
  })

  it("block stretches to the container", () => {
    expect(classesOf({ block: true })).toEqual(expect.arrayContaining(["flex", "w-full"]))
    expect(classesOf({})).not.toContain("w-full")
  })

  it("wrap lets a long label take a second line: the height follows the text, never under the size's", () => {
    const wrapped = classesOf({ block: true, wrap: true })
    expect(wrapped).toEqual(expect.arrayContaining(["h-auto", "min-h-control-m", "whitespace-normal", "text-center"]))
    expect(wrapped).not.toContain("h-control-m")
    expect(wrapped).not.toContain("whitespace-nowrap")
    expect(classesOf({ wrap: true, size: "sm" })).toEqual(expect.arrayContaining(["h-auto", "min-h-control-s"]))
    expect(classesOf({ wrap: true, size: "lg" })).toEqual(expect.arrayContaining(["h-auto", "min-h-control-l"]))
    // Off by default: a label stays on one line at the size's height.
    expect(classesOf({})).toEqual(expect.arrayContaining(["h-control-m", "whitespace-nowrap"]))
    expect(classesOf({})).not.toContain("h-auto")
  })
})

describe("Button focus and invalid edges", () => {
  // The ring is one rule in the stylesheet for every control (:focus-visible, 2px solid --ring,
  // 2px clear). A control gets it by not resetting it.
  it("no kind resets the shared focus ring or draws one of its own", () => {
    for (const variant of VARIANTS) {
      const classes = classesOf({ variant })
      expect(classes.some((c) => /(^|:)outline-(none|hidden)$/.test(c))).toBe(false)
      expect(classes.some((c) => c.startsWith("focus-visible:"))).toBe(false)
    }
  })

  it("on a needs-you message the ring takes its ink", () => {
    for (const variant of NEEDS_YOU) expect(classesOf({ variant })).toContain("on-needs-you")
    for (const variant of VARIANTS.filter((v) => !v.startsWith("needs-you"))) expect(classesOf({ variant })).not.toContain("on-needs-you")
  })

  it("an invalid button takes a 2px inside edge in the invalid line role, as an invalid field does (Unicron 17)", () => {
    expect(classesOf({})).toEqual(expect.arrayContaining(["aria-invalid:inset-ring-2", "aria-invalid:inset-ring-(--line-invalid)"]))
  })

  it("no primitive draws the pre-1.0 invalid ring (nothing measures it any more)", () => {
    // The pre-1.0 fields drew aria-invalid:ring-destructive/80 (stone) and dark:…/50 (graphite),
    // gated by a temporary contrast file (recipes/legacy-fields.mjs). Round 2 restyled every field
    // to the 2px critical inside edge, and that file is gone, so a ring that came back would be
    // unmeasured.
    const dir = import.meta.dirname
    const found = readdirSync(dir)
      .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
      .flatMap((f) => readFileSync(resolve(dir, f), "utf8").match(/\S*ring-destructive\/\d+/g) ?? [])
    expect(found).toEqual([])
  })
})

describe("Button states", () => {
  const SOLID = ["default", "destructive", "needs-you"] as const

  it.each(VARIANTS.filter((v) => !(SOLID as readonly string[]).includes(v)))("%s has a pressed fill or ink that differs from its hover", (variant) => {
    const classes = classesOf({ variant })
    const hover = classes.filter((c) => /^hover:(bg|text)-/.test(c)).map((c) => c.slice("hover:".length))
    const active = classes.filter((c) => /^active:(bg|text)-/.test(c)).map((c) => c.slice("active:".length))
    expect(active.length).toBeGreaterThan(0)
    expect(active.some((a) => !hover.includes(a))).toBe(true)
  })

  it("solid kinds take the palette's next step, hovered and pressed; the press itself is the push", () => {
    // Radix gives a solid two steps, 9 and 10. An opacity or a mix would draw a colour that is in no palette.
    for (const [variant, fill] of [["default", "primary"], ["destructive", "critical"], ["needs-you", "needs-you"]] as const) {
      expect(classesOf({ variant })).toEqual(expect.arrayContaining([`hover:bg-${fill}-fill-hover`, `active:bg-${fill}-fill-hover`, "motion-push"]))
    }
    expect(classesOf({ variant: "ghost-destructive" })).toContain("active:bg-critical-fill-hover")
    for (const variant of VARIANTS) expect(classesOf({ variant }).some((c) => /bg-.*\/\d+$/.test(c))).toBe(false)
  })

  it("transparent kinds take the hover and pressed washes", () => {
    for (const variant of ["secondary", "outline", "ghost", "ghost-muted"] as const) {
      expect(classesOf({ variant })).toEqual(expect.arrayContaining(["hover:bg-state-hover", "active:bg-state-pressed"]))
    }
  })

  it("ghost-destructive becomes the critical fill under the pointer, so it shows on any surface", () => {
    const classes = classesOf({ variant: "ghost-destructive" })
    expect(classes).toEqual(expect.arrayContaining(["text-destructive", "hover:bg-critical-fill", "hover:text-critical-on-fill"]))
    expect(classes).not.toContain("hover:bg-state-hover")
  })

  it("disabled is half strength and takes no pointer", () => {
    expect(classesOf({})).toEqual(expect.arrayContaining(["disabled:pointer-events-none", "disabled:opacity-50"]))
  })

  it("presses with the motion-push recipe (1px down, on the motion roles), not transition-all", () => {
    const classes = classesOf({})
    expect(classes).not.toContain("transition-all")
    expect(classes).toContain("motion-push")
    expect(classes.some((c) => c.includes("translate-y"))).toBe(false)
  })
})

describe("Button", () => {
  it("is a button named by its label, and says its kind and size", async () => {
    const onClick = vi.fn()
    render(
      <Button variant="secondary" size="sm" onClick={onClick}>
        Review diff
      </Button>
    )
    const button = screen.getByRole("button", { name: "Review diff" })
    expect(button).toHaveAttribute("data-slot", "button")
    expect(button).toHaveAttribute("data-variant", "secondary")
    expect(button).toHaveAttribute("data-size", "sm")
    expect(button).toHaveAttribute("type", "button")
    await userEvent.setup().click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("runs from the keyboard with Enter and with Space", async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(<Button onClick={onClick}>Review diff</Button>)
    await user.tab()
    expect(screen.getByRole("button", { name: "Review diff" })).toHaveFocus()
    await user.keyboard("{Enter}")
    await user.keyboard(" ")
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it("disabled takes no press", () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Review diff
      </Button>
    )
    const button = screen.getByRole("button", { name: "Review diff" })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("loading says it is busy, takes no press, and keeps its label and a spinner", () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Review diff
      </Button>
    )
    // The name stays the label: the spinner is decoration, aria-busy says the rest.
    const button = screen.getByRole("button", { name: "Review diff" })
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveAttribute("aria-disabled", "true")
    const spinner = button.querySelector('[data-slot="button-spinner"]')!
    expect(spinner).toHaveAttribute("aria-hidden", "true")
    expect(spinner.querySelector('[data-slot="spinner"]')).toBeInTheDocument()
    expect(button.firstElementChild).toBe(spinner)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("loading keeps the button in the tab order, so focus is not lost when it goes busy", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Button>Review diff</Button>)
    await user.tab()
    const button = screen.getByRole("button", { name: "Review diff" })
    expect(button).toHaveFocus()
    rerender(<Button loading>Review diff</Button>)
    expect(button).toHaveFocus()
    expect(button).not.toHaveAttribute("disabled")
    // Busy is not dimmed (it is not unavailable); its own icon gives way to the spinner.
    expect(button.className).toContain("aria-disabled:not-aria-busy:opacity-50")
    expect(button.className).toContain("aria-busy:[&>svg]:hidden")
  })

  it("a button that is not loading says nothing about busy", () => {
    render(<Button>Review diff</Button>)
    const button = screen.getByRole("button", { name: "Review diff" })
    expect(button).not.toHaveAttribute("aria-busy")
    expect(button.querySelector('[data-slot="button-spinner"]')).toBeNull()
  })

  it("block and a caller's className reach the element", () => {
    render(
      <Button block className="mt-2">
        Compose
      </Button>
    )
    const classes = screen.getByRole("button", { name: "Compose" }).className.split(/\s+/)
    expect(classes).toEqual(expect.arrayContaining(["w-full", "mt-2"]))
  })
})

describe("Button disabledReason (contract 5.1b #37)", () => {
  it("disabled with a reason stays in the tab order, shows the line and is described by it", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled disabledReason="Fix or remove the address in red." onClick={onClick}>
        Send
      </Button>
    )
    const send = screen.getByRole("button", { name: "Send" })
    expect(send).toHaveAttribute("aria-disabled", "true")
    expect(send).not.toHaveAttribute("disabled")
    expect(send).toHaveAccessibleDescription("Fix or remove the address in red.")
    expect(screen.getByText("Fix or remove the address in red.")).toHaveAttribute("data-slot", "disabled-reason")
    await userEvent.tab()
    expect(send).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    fireEvent.click(send)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("the reason shows only while the button is disabled", () => {
    render(<Button disabledReason="Offline.">Share</Button>)
    expect(screen.getByRole("button", { name: "Share" })).not.toHaveAttribute("aria-disabled")
    expect(screen.queryByText("Offline.")).toBeNull()
  })

  it("keeps its own description beside the reason", () => {
    render(
      <>
        <span id="cost">Costs about $0.40.</span>
        <Button disabled disabledReason="Over today's budget." aria-describedby="cost">
          Start
        </Button>
      </>
    )
    expect(screen.getByRole("button", { name: "Start" })).toHaveAccessibleDescription("Costs about $0.40. Over today's budget.")
  })
})
