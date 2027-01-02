import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import { act, fireEvent, render, screen } from "@testing-library/react"
import type * as React from "react"
import { compile } from "tailwindcss"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Command, CommandDialog, CommandInput, CommandList } from "./command"
import {
  Dialog,
  DialogAction,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverline,
  DialogTitle,
  dialogSizeName,
} from "./dialog"

// The strip a desktop app renders so its window stays draggable while a dialog is open (issue #7).
const strip = <div aria-hidden data-testid="drag-strip" className="fixed inset-x-0 top-0 z-50 h-13" data-tauri-drag-region="deep" />

const overlay = () => document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
const popup = () => document.querySelector('[data-slot="dialog-content"]') as HTMLElement

function Subject({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent beforeContent={strip}>
        <DialogHeader>
          <DialogTitle>Delete thread?</DialogTitle>
          <DialogDescription>This cannot be undone.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}

describe("DialogContent beforeContent", () => {
  it("renders the slot between the backdrop and the popup, in document order", () => {
    render(<Subject />)
    const slot = screen.getByTestId("drag-strip")
    expect(slot).toHaveAttribute("data-tauri-drag-region", "deep")
    // Backdrop → slot → popup: at the same z-index the later element paints on top.
    expect(overlay().compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(slot.compareDocumentPosition(popup()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // Outside the popup, so it is not part of the dialog's content.
    expect(popup().contains(slot)).toBe(false)
    expect(slot.parentElement).toBe(popup().parentElement)
  })

  it("a press on the slot does not dismiss; a press on the backdrop does", () => {
    const onOpenChange = vi.fn()
    render(<Subject onOpenChange={onOpenChange} />)
    fireEvent.click(screen.getByTestId("drag-strip"))
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.click(overlay())
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("renders nothing extra when the slot is empty", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Plain</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    // Between the backdrop and the popup there is only Base UI's own focus guard.
    const children = Array.from(popup().parentElement!.children)
    const between = children.slice(children.indexOf(overlay()) + 1, children.indexOf(popup()))
    expect(between.every((el) => el.hasAttribute("data-base-ui-focus-guard"))).toBe(true)
  })

  it("CommandDialog threads the slot through to its DialogContent", () => {
    render(
      <CommandDialog open beforeContent={strip}>
        <Command>
          <CommandInput placeholder="Type a command" />
          <CommandList />
        </Command>
      </CommandDialog>
    )
    const slot = screen.getByTestId("drag-strip")
    expect(overlay().compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(slot.compareDocumentPosition(popup()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(popup().contains(slot)).toBe(false)
  })
})

describe("DialogContent size", () => {
  // Sizes by name (cross-app decisions §14, contract §5.1b row 15). Each is a range between two
  // knobs; both are the drawn width by default.
  const tokens = JSON.parse(
    readFileSync(resolve(import.meta.dirname, "../../../../tokens/tokens/component/overlays.json"), "utf8")
  )
  it.each([
    // The side inset it reads, then its floor and its cap.
    ["question", "xl", "25rem", "35rem"],
    ["review", "xl", "30rem", "45rem"],
    ["form", "l", "35rem", "60rem"],
    ["compose", "m", "40rem", "70rem"],
    ["viewer", "s", "50rem", "100%"],
  ] as const)("%s is its share of the window (inset-side-%s), from %s to %s, read from its three knobs", (size, side, min, max) => {
    render(
      <Dialog open>
        <DialogContent size={size}>
          <DialogTitle>Sized</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const cls = popup().className.split(" ")
    expect(popup()).toHaveAttribute("data-size", size)
    expect(cls).toContain(`[--dialog-min-width:var(--c-dialog-${size}-min-width)]`)
    expect(cls).toContain(`[--dialog-max-width:var(--c-dialog-${size}-max-width)]`)
    expect(cls).toContain(`[--dialog-width:var(--c-dialog-${size}-width)]`)
    expect(tokens.dialog[size].width.$value).toBe(`round((1 - 2 * {inset-side-${side}}) * 100%, 8px)`)
    expect(tokens.dialog[size]["min-width"].$value).toBe(min)
    expect(tokens.dialog[size]["max-width"].$value).toBe(max)
  })

  it("never outgrows the screen less --c-dialog-margin on each side, at any width (Synapse SNA5)", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Capped</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const cls = popup().className.split(" ")
    expect(cls).toEqual(
      expect.arrayContaining([
        "[--dialog-edge:var(--c-dialog-margin)]",
        "w-(--dialog-width)",
        "min-w-[min(var(--dialog-min-width),calc(100%-2*var(--dialog-edge)))]",
        "max-w-[min(var(--dialog-max-width),calc(100%-2*var(--dialog-edge)))]",
        "max-h-[calc(100%-2*var(--dialog-edge)-var(--c-dialog-titlebar-inset))]",
      ])
    )
    // Not only from sm up: a phone keeps the margin too.
    expect(cls.some((c) => c.startsWith("sm:"))).toBe(false)
    expect(tokens.dialog.margin.$value).toBe("clamp(1.5rem, round({inset-fluid-m} * 100cqmin, 4px), 4rem)")
  })

  it("full takes the whole window less the margin, both ways", () => {
    render(
      <Dialog open>
        <DialogContent size="full">
          <DialogTitle>Kit page</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const cls = popup().className.split(" ")
    expect(cls).toEqual(
      expect.arrayContaining([
        "[--dialog-width:100%]",
        "[--dialog-min-width:100%]",
        "[--dialog-max-width:100%]",
        "h-[calc(100%-2*var(--dialog-edge)-var(--c-dialog-titlebar-inset))]",
        // Asked for by name it keeps the margin; only a dialog that no longer fits goes edge to edge.
        "[--dialog-edge:var(--c-dialog-margin)]",
      ])
    )
  })

  it("is form by default", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Default</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(popup()).toHaveAttribute("data-size", "form")
  })

  it.each([
    ["xs", "question"],
    ["sm", "question"],
    ["md", "review"],
    ["lg", "form"],
    ["xl", "compose"],
    ["2xl", "viewer"],
  ] as const)("the old name %s takes %s", (old, name) => {
    expect(dialogSizeName(old)).toBe(name)
    render(
      <Dialog open>
        <DialogContent size={old}>
          <DialogTitle>Old</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const all = document.querySelectorAll<HTMLElement>('[data-slot="dialog-content"]')
    expect(all[all.length - 1]).toHaveAttribute("data-size", name)
  })

  it("CommandDialog takes the size's width, whatever its results, and keeps its margin in a narrow window", () => {
    render(
      <CommandDialog open size="review">
        <Command>
          <CommandInput placeholder="Type a command" />
          <CommandList />
        </Command>
      </CommandDialog>
    )
    const cls = popup().className.split(" ")
    expect(cls).toEqual(expect.arrayContaining(["w-(--dialog-width)", "[--dialog-width:var(--c-dialog-review-width)]", "[--dialog-edge:var(--c-dialog-margin)]", "rounded-lg"]))
    expect(cls).not.toContain("w-max")
  })
})

describe("Dialog closeOnOutsideClick", () => {
  function Editor(props: React.ComponentProps<typeof Dialog>) {
    return (
      <Dialog open {...props}>
        <DialogContent>
          <DialogTitle>Edit note</DialogTitle>
        </DialogContent>
      </Dialog>
    )
  }

  it("closes on a backdrop click by default", () => {
    const onOpenChange = vi.fn()
    render(<Editor onOpenChange={onOpenChange} />)
    fireEvent.click(overlay())
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("stays open on a backdrop click when turned off (unsaved work, a destructive step)", () => {
    const onOpenChange = vi.fn()
    render(<Editor closeOnOutsideClick={false} onOpenChange={onOpenChange} />)
    fireEvent.click(overlay())
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("still closes on Escape when turned off", () => {
    const onOpenChange = vi.fn()
    render(<Editor closeOnOutsideClick={false} onOpenChange={onOpenChange} />)
    fireEvent.keyDown(popup(), { key: "Escape" })
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("Base UI's disablePointerDismissal, if passed, wins", () => {
    const onOpenChange = vi.fn()
    render(<Editor closeOnOutsideClick disablePointerDismissal onOpenChange={onOpenChange} />)
    fireEvent.click(overlay())
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("CommandDialog passes it through", () => {
    const onOpenChange = vi.fn()
    render(
      <CommandDialog open closeOnOutsideClick={false} onOpenChange={onOpenChange}>
        <Command>
          <CommandInput placeholder="Type a command" />
          <CommandList />
        </Command>
      </CommandDialog>
    )
    fireEvent.click(overlay())
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe("DialogFooter sticky", () => {
  const footer = () => document.querySelector('[data-slot="dialog-footer"]') as HTMLElement

  it("is not sticky by default: the actions at the right, 16 apart, no fill and no rule (as drawn)", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Plain</DialogTitle>
          <DialogFooter>Actions</DialogFooter>
        </DialogContent>
      </Dialog>
    )
    const cls = footer().className.split(" ")
    expect(footer()).not.toHaveAttribute("data-sticky")
    expect(cls).not.toContain("sticky")
    // A band of its own (2.0 Dialog): a rule edge to edge, the actions 12 apart, no fill.
    expect(cls).toEqual(expect.arrayContaining(["flex", "justify-end", "gap-3", "rule-t", "py-4"]))
    expect(cls.some((c) => c.startsWith("bg-") || c.startsWith("border"))).toBe(false)
  })

  it("pins to the popup's bottom edge, over its padding, opaque, with a hairline above", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Long</DialogTitle>
          <DialogFooter sticky>Actions</DialogFooter>
        </DialogContent>
      </Dialog>
    )
    const cls = footer().className.split(" ")
    expect(footer()).toHaveAttribute("data-sticky", "true")
    expect(cls).toEqual(expect.arrayContaining(["sticky", "-bottom-(--c-dialog-padding-top)", "bg-surface-popover", "rule-t"]))
  })

  it("DialogActions takes it too", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Long</DialogTitle>
          <DialogActions sticky>
            <DialogAction>Save</DialogAction>
          </DialogActions>
        </DialogContent>
      </Dialog>
    )
    expect(footer()).toHaveAttribute("data-sticky", "true")
  })
})

describe("Dialog padding (--c-dialog-padding)", () => {
  // A sticky footer reaches out by the content's padding to run edge to edge. Both read one
  // variable, so a dialog that changes it keeps its footer flush. jsdom applies no Tailwind, so
  // compile each element's classes with Tailwind itself and resolve the variable the way the
  // browser would: the popup's own override, else the token.
  const require = createRequire(import.meta.url)
  const tokens = JSON.parse(
    readFileSync(resolve(import.meta.dirname, "../../../../tokens/tokens/component/overlays.json"), "utf8")
  )
  const utilities = readFileSync(require.resolve("tailwindcss/utilities.css"), "utf8")

  /** The declarations an element's unconditional classes set (no sm:, data-open: and so on). */
  async function declarations(el: HTMLElement) {
    const out = new Map<string, string>()
    for (const c of el.className.split(" ").filter((c) => c && !/^[\w-]+:/.test(c))) {
      // A fresh compiler per class: build() keeps every class it has seen and returns them all.
      const tw = await compile('@import "tailwindcss/utilities";', {
        loadStylesheet: async (_id, base) => ({ path: "utilities.css", base, content: utilities }),
      })
      for (const [, prop, value] of tw.build([c]).matchAll(/^\s*([-\w]+): ([^;]+);$/gm)) out.set(prop, value)
    }
    return out
  }

  async function measure(className?: string) {
    render(
      <Dialog open>
        <DialogContent className={className}>
          <DialogTitle>Padded</DialogTitle>
          <DialogFooter sticky>Actions</DialogFooter>
        </DialogContent>
      </Dialog>
    )
    // The newest popup: the last test's may still be in the portal, closing.
    const el = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="dialog-content"]')).at(-1)!
    const popupCss = await declarations(el)
    const scrollCss = await declarations(el.querySelector('[data-slot="dialog-scroll"]') as HTMLElement)
    const footerCss = await declarations(el.querySelector('[data-slot="dialog-footer"]') as HTMLElement)
    const pad = popupCss.get("--c-dialog-padding") ?? tokens.dialog.padding.$value
    const top = popupCss.get("--c-dialog-padding-top") ?? tokens.dialog["padding-top"].$value
    const value = (v?: string) =>
      v?.replaceAll("var(--c-dialog-padding-top)", top).replaceAll("var(--c-dialog-padding)", pad).replace(/^calc\((.+) \* -1\)$/, "-$1")
    return {
      pad,
      top,
      content: { inline: value(scrollCss.get("padding-inline")), block: value(scrollCss.get("padding-block")) },
      footer: {
        marginInline: value(footerCss.get("margin-inline")),
        marginBottom: value(footerCss.get("margin-bottom")),
        paddingInline: value(footerCss.get("padding-inline")),
        bottom: value(footerCss.get("bottom")),
      },
    }
  }

  it("is 1.5rem at the sides by default, the 24 Figma's dialogs draw, with 1.25rem above, below and between the bands", async () => {
    expect(tokens.dialog.padding.$value).toBe("1.5rem")
    expect(tokens.dialog["padding-top"].$value).toBe("1.25rem")
    expect(await measure()).toEqual({
      pad: "1.5rem",
      top: "1.25rem",
      content: { inline: "1.5rem", block: "1.25rem" },
      footer: { marginInline: "-1.5rem", marginBottom: "-1.25rem", paddingInline: "1.5rem", bottom: "-1.25rem" },
    })
  })

  it.each(["1rem", "0px", "2rem"])("an override to %s keeps the footer's bleed equal to the padding", async (pad) => {
    const m = await measure(`[--c-dialog-padding:${pad}] [--c-dialog-padding-top:${pad}]`)
    expect(m.content).toEqual({ inline: pad, block: pad })
    expect(m.footer).toEqual({ marginInline: `-${pad}`, marginBottom: `-${pad}`, paddingInline: pad, bottom: `-${pad}` })
  })
})

describe("Dialog motion", () => {
  // The 2026-10-28 review moved the dialog off Tailwind's 100ms onto a motion role (120ms both
  // ways). On 2026-11-12 Sean set the entrance to 200ms in, 120ms out; the 1.0 look (2026-11-13)
  // has it fade in place, with no zoom. The timing lives in the fade recipe (styles/motion.css),
  // not in a duration class here, and the browser checks (apps/playground/tests) measure it.
  it("fades in place on the fade recipe, with no zoom and no raw duration", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Timed</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    for (const el of [overlay(), popup()]) {
      const cls = el.className.split(" ")
      expect(cls).toContain("motion-fade")
      // The full fade, not the short one: 200ms in.
      expect(cls).not.toContain("motion-fade-fast")
      expect(cls.some((c) => c.includes("zoom") || c.startsWith("motion-pop"))).toBe(false)
      expect(cls.some((c) => /^duration-/.test(c))).toBe(false)
      // Transitions, not keyframes: dismissed mid-open, it turns round instead of restarting.
      expect(cls.some((c) => c.includes("animate-in") || c.includes("animate-out"))).toBe(false)
    }
  })
})

describe("Dialog anatomy (2026-11: Lockdown D05, D09; Vale D02)", () => {
  function NewLogin({ onOpenChange, showCloseButton }: { onOpenChange?: (open: boolean) => void; showCloseButton?: boolean }) {
    return (
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={showCloseButton}>
          <DialogHeader>
            <DialogOverline>New login // personal vault</DialogOverline>
            <DialogTitle>github.com</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <label>
              Website
              <input defaultValue="github.com" />
            </label>
          </DialogBody>
          <DialogActions>
            <DialogAction kind="cancel">Cancel</DialogAction>
            <DialogAction icon="checkmark">Save login</DialogAction>
          </DialogActions>
        </DialogContent>
      </Dialog>
    )
  }

  it("is named by its title, with the overline above it in the overline role", () => {
    render(<NewLogin />)
    expect(screen.getByRole("dialog", { name: "github.com" })).toBeInTheDocument()
    expect(screen.getByText("New login // personal vault").className.split(" ")).toEqual(
      expect.arrayContaining(["type-overline", "text-text-label"])
    )
    expect(screen.getByRole("heading", { name: "github.com" }).className.split(" ")).toEqual(
      expect.arrayContaining(["type-title", "text-text-body"])
    )
  })

  it("is solid: the popover surface under the dialog's edge shadow, 12px corners, a 1px rule drawn over the content, no blur", () => {
    render(<NewLogin />)
    const cls = popup().className.split(" ")
    expect(cls).toEqual(expect.arrayContaining(["surface-dialog", "rounded-lg"]))
    expect(cls.some((c) => /blur|^shadow|ring-|bg-/.test(c))).toBe(false)
    const rule = popup().querySelector('[data-slot="dialog-rule"]') as HTMLElement
    expect(rule.className.split(" ")).toEqual(expect.arrayContaining(["rule-box", "absolute", "inset-0", "pointer-events-none", "rounded-lg"]))
    expect(rule).toHaveAttribute("aria-hidden")
    expect(overlay().className.split(" ")).toContain("scrim-dialog")
  })

  it("closes from a ghost icon button named Close, centred on the title at the header's right, and the header keeps clear of it", () => {
    const onOpenChange = vi.fn()
    render(<NewLogin onOpenChange={onOpenChange} />)
    const close = screen.getByRole("button", { name: "Close" })
    expect(close).toHaveAttribute("data-slot", "dialog-close")
    expect(close).toHaveAttribute("data-variant", "ghost")
    expect(close.querySelector('[data-icon-name="close"]')).not.toBeNull()
    expect(close.parentElement!.className.split(" ")).toEqual(expect.arrayContaining(["absolute", "right-4.5", "items-center"]))
    const header = document.querySelector('[data-slot="dialog-header"]') as HTMLElement
    expect(header.className.split(" ")).toEqual(expect.arrayContaining(["rule-b", "pb-5", "pr-[calc(var(--c-dialog-padding)+--spacing(12))]"]))
    fireEvent.click(close)
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("without a close button, the header takes the full width", () => {
    render(<NewLogin showCloseButton={false} />)
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull()
    const header = document.querySelector('[data-slot="dialog-header"]') as HTMLElement
    expect(header.className.split(" ")).not.toContain("pr-[calc(var(--c-dialog-padding)+--spacing(12))]")
  })

  it("starts focus in the content, not on the close button, which comes last in the tab order", async () => {
    render(<NewLogin />)
    const close = screen.getByRole("button", { name: "Close" })
    const save = screen.getByRole("button", { name: "Save login" })
    expect(save.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await vi.waitFor(() => expect(screen.getByRole("textbox")).toHaveFocus())
  })

  it("with focus on Close, one Escape closes the dialog: the close button has no tooltip to take it first", async () => {
    const onOpenChange = vi.fn()
    function Live() {
      return (
        <Dialog defaultOpen onOpenChange={(open) => onOpenChange(open)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add a login</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      )
    }
    render(<Live />)
    const close = screen.getByRole("button", { name: "Close" })
    await act(async () => {
      close.focus()
      await new Promise((r) => setTimeout(r, 50))
    })
    // No tooltip opened for it, so nothing stands between Escape and the dialog.
    expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull()
    await act(async () => {
      fireEvent.keyDown(close, { key: "Escape" })
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("actions keep their words at every width; an icon comes before them, at 16", () => {
    render(<NewLogin />)
    const save = screen.getByRole("button", { name: "Save login" })
    expect(save).toHaveAttribute("data-kind", "confirm")
    expect(save).toHaveAttribute("data-variant", "default")
    expect(save.querySelector('[data-icon-name="checkmark"]')).not.toBeNull()
    expect(save.className).not.toMatch(/max-sm:|sr-only/)
    const cancel = screen.getByRole("button", { name: "Cancel" })
    expect(cancel).toHaveAttribute("data-variant", "secondary")
    expect(cancel.querySelector("svg")).toBeNull()
  })

  it("the content scrolls inside the rule, 24 at the sides and 20 above, below and between the bands", () => {
    render(<NewLogin />)
    const scroll = popup().querySelector('[data-slot="dialog-scroll"]') as HTMLElement
    expect(scroll.className.split(" ")).toEqual(
      expect.arrayContaining(["overflow-y-auto", "px-(--c-dialog-padding)", "py-(--c-dialog-padding-top)", "gap-(--c-dialog-padding-top)"])
    )
    expect(popup().className.split(" ")).toContain("overflow-hidden")
  })

  it("out of height, the body is what scrolls: right inside the content, never squeezed under one line; the bands keep their size", () => {
    render(<NewLogin />)
    const body = popup().querySelector('[data-slot="dialog-body"]') as HTMLElement
    expect(body.parentElement).toHaveAttribute("data-slot", "dialog-scroll")
    const inside = (c: string) => `[:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:${c}`
    expect(body.className.split(" ")).toEqual(
      expect.arrayContaining(["overflow-y-auto", "flex-auto", "fade-y", "min-h-[calc(2*var(--c-dialog-padding-top)+--spacing(6))]"].map(inside))
    )
    expect(popup().querySelector('[data-slot="dialog-header"]')!.className.split(" ")).toContain("shrink-0")
    expect(popup().querySelector('[data-slot="dialog-footer"]')!.className.split(" ")).toContain("shrink-0")
    // When even that does not fit the whole content scrolls, and its fade stays off the actions.
    expect((popup().querySelector('[data-slot="dialog-scroll"]') as HTMLElement).className.split(" ")).toContain("has-[>[data-slot=dialog-footer]]:[--fade-y-end:0px]")
  })

  it("a form around the parts draws no box, so they lay out as if right inside the content; a hidden form stays hidden", () => {
    render(
      <Dialog open>
        <DialogContent>
          <form aria-label="New login">
            <DialogHeader>
              <DialogTitle>github.com</DialogTitle>
            </DialogHeader>
            <DialogBody>Website</DialogBody>
            <DialogFooter>Save</DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    )
    const scroll = screen.getByRole("form", { name: "New login" }).parentElement!
    expect(scroll).toHaveAttribute("data-slot", "dialog-scroll")
    expect(scroll.className.split(" ")).toEqual(
      expect.arrayContaining(["[&>form:not([hidden]):has(>[data-slot=dialog-body])]:contents", "has-[>form>[data-slot=dialog-footer]]:[--fade-y-end:0px]"])
    )
  })

  it("a description is the caption note Figma draws under a review's rows, in secondary ink, and describes the dialog", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Steam on a Windows PC</DialogTitle>
          </DialogHeader>
          <DialogDescription>Not you? Deny, and Lockdown locks this login until you change the password.</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    const dialog = screen.getByRole("dialog", { name: "Steam on a Windows PC" })
    expect(dialog).toHaveAccessibleDescription("Not you? Deny, and Lockdown locks this login until you change the password.")
    const classes = screen.getByText(/Not you/).className.split(" ")
    expect(classes).toEqual(expect.arrayContaining(["type-caption", "text-text-secondary"]))
    expect(classes).not.toContain("type-body")
  })

  it('size="body" keeps the body role, for a question whose sentence is its content', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Steam for good?</DialogTitle>
          </DialogHeader>
          <DialogDescription size="body">It can't be brought back from Recently deleted.</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    const classes = screen.getByText(/brought back/).className.split(" ")
    // A paragraph stays readable in a wide dialog.
    expect(classes).toEqual(expect.arrayContaining(["type-body", "text-text-secondary", "max-w-(--c-dialog-text-max-width)"]))
    expect(classes).not.toContain("type-caption")
  })
})

describe("DialogContent fits the window: below a size's floor it goes edge to edge (contract 5.1c C10, Synapse SNA5)", () => {
  // The knobs as the stylesheet sets them; jsdom has no stylesheet, so the test sets them on :root.
  const knobs: Record<string, string> = {
    "--c-dialog-margin": "1.5rem",
    "--c-dialog-question-min-width": "25rem",
    "--c-dialog-form-min-width": "35rem",
    "--c-dialog-viewer-min-width": "50rem",
  }
  const width = (px: number) => Object.defineProperty(window, "innerWidth", { configurable: true, value: px })
  beforeEach(() => {
    for (const [k, v] of Object.entries(knobs)) document.documentElement.style.setProperty(k, v)
  })
  afterEach(() => {
    for (const k of Object.keys(knobs)) document.documentElement.style.removeProperty(k)
    width(1024)
    window.dispatchEvent(new Event("resize"))
  })

  it.each([
    // The size's floor plus 24 on each side is the least window that holds it.
    [1440, "viewer", "viewer"],
    [848, "viewer", "viewer"],
    [847, "viewer", "full"],
    [800, "form", "form"],
    [608, "form", "form"],
    [607, "form", "full"],
    [600, "question", "question"],
    // One sentence doesn't need the whole screen: it narrows, and keeps its margin.
    [390, "question", "question"],
  ] as const)("at %ipx, %s draws %s", (px, size, drawn) => {
    width(px)
    render(
      <Dialog open>
        <DialogContent size={size}>
          <DialogTitle>Merge two notes</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(popup()).toHaveAttribute("data-size", drawn)
    // The name it was asked for stays readable when it had to draw full.
    if (drawn === "full") expect(popup()).toHaveAttribute("data-size-asked", size)
    else expect(popup()).not.toHaveAttribute("data-size-asked")
    // Then it meets all four edges, square; else it keeps its margin.
    expect(popup().className.split(" ")).toContain(drawn === "full" ? "[--dialog-edge:0px]" : "[--dialog-edge:var(--c-dialog-margin)]")
    expect(popup().className.split(" ")).toContain(drawn === "full" ? "rounded-none" : "rounded-lg")
  })

  it("follows the window as it is resized, both ways", () => {
    width(1440)
    render(
      <Dialog open>
        <DialogContent size="viewer">
          <DialogTitle>Review the diff</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(popup()).toHaveAttribute("data-size", "viewer")
    act(() => {
      width(800)
      window.dispatchEvent(new Event("resize"))
    })
    expect(popup()).toHaveAttribute("data-size", "full")
    act(() => {
      width(1280)
      window.dispatchEvent(new Event("resize"))
    })
    expect(popup()).toHaveAttribute("data-size", "viewer")
  })

  it("measures the container it opens in, when it is given one", () => {
    width(1440)
    const stage = document.createElement("div")
    Object.defineProperty(stage, "clientWidth", { configurable: true, value: 700 })
    document.body.appendChild(stage)
    render(
      <Dialog open>
        <DialogContent size="form" container={stage}>
          <DialogTitle>New login</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    // 700 − 48 = 652 ≥ 640: the form fits the stage, whatever the window.
    expect(popup()).toHaveAttribute("data-size", "form")
    stage.remove()
  })

  it("keeps the size it was given without the knobs (no stylesheet)", () => {
    for (const k of Object.keys(knobs)) document.documentElement.style.removeProperty(k)
    width(400)
    render(
      <Dialog open>
        <DialogContent size="viewer">
          <DialogTitle>Plain</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(popup()).toHaveAttribute("data-size", "viewer")
  })

  it("forwards a ref to the popup", () => {
    const ref = { current: null as HTMLDivElement | null }
    render(
      <Dialog open>
        <DialogContent ref={ref}>
          <DialogTitle>Ref</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(ref.current).toBe(popup())
  })
})

describe("DialogContent notice (contract 5.1c C19)", () => {
  it("draws a line across the top, outside the scroll, and moves the close button under it", () => {
    render(
      <Dialog open>
        <DialogContent notice={<div data-testid="line">Sign-in request</div>}>
          <DialogTitle>New login</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const notice = document.querySelector('[data-slot="dialog-notice"]') as HTMLElement
    expect(notice).toContainElement(screen.getByTestId("line"))
    // Before the scroll area, so it never scrolls away.
    expect(notice.compareDocumentPosition(document.querySelector('[data-slot="dialog-scroll"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const anchor = document.querySelector('[data-slot="dialog-close-anchor"]') as HTMLElement
    expect(anchor.className).toContain("top-[calc(var(--size-control)+var(--spacing)*5)]")
    expect(anchor.className.split(" ")).not.toContain("top-5")
  })
})
