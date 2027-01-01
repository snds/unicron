import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { useState } from "react"

import { AppFrame, AppFrameAccessory, AppFrameBottomRow, AppFrameColumn, AppFrameMain, toastPlacementFor } from "./app-frame"
import { stripStateFor } from "./app-frame-context"
import { Button } from "./button"
import { toast, toastDurations, Toaster, toasterVisibleToasts, toasterVisibleToastsPhone, waitingToasts } from "./sonner"
import { TabBar, TabBarItem } from "./tab-bar"

const list = () => document.querySelector("[data-sonner-toaster]") as HTMLElement
const toasts = () => Array.from(document.querySelectorAll<HTMLElement>("[data-sonner-toast]"))

afterEach(() => {
  act(() => {
    toast.dismiss()
  })
  vi.useRealTimers()
})

async function settle() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0))
  })
}

describe("Toaster", () => {
  it("sits at the bottom left, offset from the frame's variables, or the knob without them", async () => {
    render(<Toaster />)
    act(() => {
      toast("Saved Steam")
    })
    await settle()
    expect(list()).toHaveAttribute("data-x-position", "left")
    expect(list()).toHaveAttribute("data-y-position", "bottom")
    expect(list().style.getPropertyValue("--offset-left")).toBe("var(--frame-toast-left, var(--c-toaster-offset))")
    expect(list().style.getPropertyValue("--offset-bottom")).toBe("var(--frame-toast-bottom, var(--c-toaster-offset))")
    expect(list().style.getPropertyValue("--mobile-offset-bottom")).toBe("var(--frame-toast-bottom, var(--c-toaster-offset-compact))")
    expect(list().style.getPropertyValue("--offset-top")).toBe("var(--frame-toast-top, var(--c-toaster-offset))")
    expect(list().style.getPropertyValue("--mobile-offset-top")).toBe("var(--frame-toast-top, var(--c-toaster-offset-compact))")
    // On a phone the frame gives the strip's width (5.1c C6); elsewhere the knob.
    expect(list().style.getPropertyValue("--width")).toBe("var(--frame-toast-width, var(--c-toaster-width))")
  })

  it("is announced politely", async () => {
    render(<Toaster />)
    act(() => {
      toast("Archived Budget for audits")
    })
    await settle()
    expect(document.querySelector("section[aria-live='polite']")).toContainElement(screen.getByText("Archived Budget for audits"))
  })

  it("a neutral toast is solid and square: the raised surface, a 1px rule, the 2px corner; title ui-emphasis, body caption", async () => {
    render(<Toaster />)
    act(() => {
      toast("Copied the password for Steam", { description: "Clears in 30 s" })
    })
    await settle()
    const el = toasts()[0]!
    expect(el).toHaveAttribute("data-styled", "false")
    expect(el.className.split(" ")).toEqual(expect.arrayContaining(["bg-surface-raised", "rule-box", "rounded", "text-text-body", "[&_[data-description]]:text-text-secondary"]))
    expect(el.className).not.toMatch(/shadow|blur|rounded-2xl/)
    // A toast is a tab stop: it must keep the stylesheet's focus ring (the browser check
    // "a focused toast" in tests/foundations.spec.ts holds the drawn ring).
    expect(el.className.split(" ")).not.toContain("outline-none")
    expect(screen.getByText("Copied the password for Steam").className.split(" ")).toContain("type-ui-emphasis")
    expect(screen.getByText("Clears in 30 s").className.split(" ")).toEqual(expect.arrayContaining(["type-caption", "text-inherit"]))
  })

  it("shows three at most", async () => {
    render(<Toaster />)
    expect(toasterVisibleToasts).toBe(3)
    act(() => {
      toast("Archived Steam")
      toast("Archived Spotify")
      toast("Archived Stripe")
      toast("Archived Synology")
    })
    await settle()
    const shown = toasts().filter((el) => el.getAttribute("data-visible") === "true")
    expect(shown).toHaveLength(3)
  })

  it("each kind is soft: its tone's background, edge, glyph and ink, never the full solid", async () => {
    render(<Toaster />)
    act(() => {
      toast.error("Couldn't move Steam")
      toast.success("Saved Steam")
      toast("Review the diff", { tone: "needs-you" })
    })
    await settle()
    const el = (t: string) => screen.getByText(t).closest("[data-sonner-toast]") as HTMLElement
    for (const [title, tone, glyph] of [["Couldn't move Steam", "critical", "critical-text"], ["Saved Steam", "success", "success-foreground"], ["Review the diff", "needs-you", "needs-you-text"]]) {
      const classes = el(title!).className.split(" ")
      expect(classes).toEqual(expect.arrayContaining([`bg-message-${tone}`, `text-message-${tone}-ink`, "inset-ring", `inset-ring-message-${tone}-edge`, `[&_[data-icon]]:text-${glyph}`]))
      expect(classes).not.toContain("rule-box")
      expect(classes.some((c) => /^bg-.*-fill$/.test(c))).toBe(false)
    }
    expect(el("Couldn't move Steam").querySelector('[data-icon-name="misuse--outline"]')).not.toBeNull()
  })

  it("info and warning have their own tones, and a toast's own tone wins over its kind's", async () => {
    render(<Toaster />)
    act(() => {
      toast.info("Syncing Steam")
      toast.warning("Steam is nearly full")
      toast.info("Saved", { tone: "neutral" })
    })
    await settle()
    const el = (t: string) => screen.getByText(t).closest("[data-sonner-toast]") as HTMLElement
    expect(el("Syncing Steam").className).toContain("bg-message-info")
    expect(el("Steam is nearly full").className).toContain("bg-message-warning")
    expect(el("Saved").className).toContain("bg-surface-raised")
  })
})

describe("toast()", () => {
  it("stays 4 s without an action and 6 s with one", async () => {
    expect(toastDurations).toEqual({ plain: 4000, action: 6000 })
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(<Toaster />)
    act(() => {
      toast("Unpinned Budget for audits")
      toast("Archived Budget for audits", { action: { label: "Undo", onClick: () => {} } })
    })
    await act(async () => {
      vi.advanceTimersByTime(4600)
    })
    expect(screen.queryByText("Unpinned Budget for audits")).toBeNull()
    expect(screen.getByText("Archived Budget for audits")).toBeInTheDocument()
    await act(async () => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.queryByText("Archived Budget for audits")).toBeNull()
  })

  it("holds one action, a ghost button; pressing it runs it and dismisses the toast", async () => {
    const undo = vi.fn()
    render(<Toaster />)
    act(() => {
      toast("Moved Steam to Recently deleted", { action: { label: "Undo", onClick: undo } })
    })
    await settle()
    const button = screen.getByRole("button", { name: "Undo" })
    expect(button).toHaveAttribute("data-slot", "toast-action")
    expect(button).toHaveAttribute("data-variant", "ghost")
    expect(button.closest("[data-sonner-toast]")!.querySelectorAll("button")).toHaveLength(1)
    fireEvent.click(button)
    expect(undo).toHaveBeenCalledOnce()
    await vi.waitFor(() => expect(screen.queryByText("Moved Steam to Recently deleted")).toBeNull())
  })

  it("takeFocus moves focus to the action, and hands it back when the toast leaves", async () => {
    render(
      <>
        <ul aria-label="Chats" tabIndex={-1} data-testid="list" />
        <Toaster />
      </>
    )
    const listEl = screen.getByTestId("list")
    act(() => {
      toast("Archived Budget for audits", { action: { label: "Undo", onClick: () => {} }, takeFocus: true, returnFocus: () => listEl })
    })
    await settle()
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus())
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    await vi.waitFor(() => expect(listEl).toHaveFocus())
  })

  it("without takeFocus, a toast never moves focus", async () => {
    render(
      <>
        <button type="button">Archive</button>
        <Toaster />
      </>
    )
    const archive = screen.getByRole("button", { name: "Archive" })
    archive.focus()
    act(() => {
      toast("Archived Budget for audits", { action: { label: "Undo", onClick: () => {} } })
    })
    await settle()
    expect(archive).toHaveFocus()
  })
})

describe("the phone's status-strip slot (contract 5.1c C6)", () => {
  it("places a toast by the strip's state: the slot, above the strip, or waiting; content on a desktop; never under the top row", () => {
    expect(toastPlacementFor(false, "needs-you")).toBe("content")
    expect(toastPlacementFor(true, "none")).toBe("strip")
    expect(toastPlacementFor(true, "live")).toBe("above-strip")
    expect(toastPlacementFor(true, "live-action")).toBe("wait")
    expect(toastPlacementFor(true, "needs-you")).toBe("above-strip")
    // A strip's state from its tone and its action: critical is held like needs-you.
    expect(stripStateFor("live", true)).toBe("live-action")
    expect(stripStateFor("live", false)).toBe("live")
    expect(stripStateFor("neutral", false)).toBe("live")
    expect(stripStateFor("needs-you", true)).toBe("needs-you")
    expect(stripStateFor("critical", true)).toBe("needs-you")
    // An app can override: a shortcut action never holds toasts, an explicit hold always does.
    expect(stripStateFor("neutral", true, false)).toBe("live")
    expect(stripStateFor("needs-you", false, true)).toBe("live-action")
  })

  const tabs = (
    <TabBar label="Sections" value="mail">
      <TabBarItem value="mail" icon="email" label="Mail" />
      <TabBarItem value="calendar" icon="calendar" label="Calendar" />
    </TabBar>
  )

  type Strip = "none" | "sending" | "syncing" | "sign-in"

  function Phone({ strip }: { strip: Strip }) {
    return (
      <AppFrame layout="phone">
        <AppFrameMain>
          <AppFrameColumn>Inbox</AppFrameColumn>
        </AppFrameMain>
        {strip === "sending" ? (
          <AppFrameAccessory tone="live" meta="Sending" countdown={8} title="Board games for the cabin" action={{ label: "Undo", onClick: () => {} }} />
        ) : strip === "syncing" ? (
          <AppFrameAccessory tone="live" meta="Syncing // Personal + Work" title="Checking 2 accounts" />
        ) : strip === "sign-in" ? (
          <AppFrameAccessory tone="needs-you" meta="Sign-in request // 01" title="Chrome on Windows" action={<Button variant="needs-you" size="sm">Review</Button>} />
        ) : null}
        <AppFrameBottomRow tabs={tabs} />
        <Toaster />
      </AppFrame>
    )
  }

  const frame = () => document.querySelector('[data-slot="app-frame"]') as HTMLElement
  const accessory = () => document.querySelector('[data-slot="accessory"]') as HTMLElement

  it("with no strip, a toast takes the strip's slot above the bottom row; the frame gives the place", async () => {
    render(<Phone strip="none" />)
    act(() => {
      toast("Archived Budget for audits")
    })
    await settle()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
    // The frame says where: 16 from the sides, as wide as the strip, the bottom over the row's bar.
    expect(frame().style.getPropertyValue("--frame-toast-left")).toMatch(/px$/)
    expect(frame().style.getPropertyValue("--frame-toast-bottom")).toMatch(/px$/)
    expect(frame().style.getPropertyValue("--frame-toast-width")).toMatch(/px$/)
    expect(frame()).not.toHaveAttribute("data-strip")
  })

  it("a live strip without an action (offline, a sync) stays shown while the toast shows (Vale 15)", async () => {
    render(<Phone strip="syncing" />)
    expect(frame()).toHaveAttribute("data-strip", "live")
    act(() => {
      toast("Archived Budget for audits")
    })
    await settle()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
    expect(accessory()).not.toHaveAttribute("data-yield")
    expect(accessory()).not.toHaveClass("invisible")
    expect(accessory()).not.toHaveAttribute("aria-hidden")
    expect(accessory()).not.toHaveAttribute("inert")
  })

  it("the toast stacks just above a strip that shows, measured from the strip's top (Synapse 10, Vale 15)", async () => {
    const box = (top: number, height: number) =>
      ({ top, bottom: top + height, left: 0, right: 390, width: 390, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect
    const proto = HTMLElement.prototype
    const real = proto.getBoundingClientRect
    proto.getBoundingClientRect = function (this: HTMLElement) {
      const slot = this.getAttribute("data-slot")
      if (slot === "app-frame") return box(0, 844)
      if (slot === "app-frame-bottom-row-bar") return box(780, 48)
      if (slot === "accessory") return box(724, 48)
      return real.call(this)
    }
    try {
      const { unmount } = render(<Phone strip="sign-in" />)
      // 844 - 724 + the 8 gap: just above the strip, not above the row's bar (844 - 780 + 8 = 72).
      expect(frame().style.getPropertyValue("--frame-toast-bottom")).toBe("128px")
      unmount()
      render(<Phone strip="none" />)
      expect(frame().style.getPropertyValue("--frame-toast-bottom")).toBe("72px")
    } finally {
      proto.getBoundingClientRect = real
    }
  })

  it("a live strip with an action (undo send) is never covered: the toast waits until it ends", async () => {
    function Sending() {
      const [sending, setSending] = useState(true)
      return (
        <>
          <Phone strip={sending ? "sending" : "none"} />
          <button type="button" onClick={() => setSending(false)}>
            End the window
          </button>
        </>
      )
    }
    render(<Sending />)
    expect(frame()).toHaveAttribute("data-strip", "live-action")
    act(() => {
      toast("Archived Budget for audits")
    })
    await settle()
    expect(toasts()).toHaveLength(0)
    expect(waitingToasts()).toBe(1)
    expect(accessory()).not.toHaveAttribute("data-yield")
    fireEvent.click(screen.getByRole("button", { name: "End the window" }))
    await settle()
    expect(waitingToasts()).toBe(0)
    expect(toasts()).toHaveLength(1)
    expect(screen.getByText("Archived Budget for audits")).toBeInTheDocument()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
  })

  it("toasts already up when an undo-send strip arrives stay at the bottom, above it; none covers it", async () => {
    function Later() {
      const [sending, setSending] = useState(false)
      return (
        <>
          <Phone strip={sending ? "sending" : "none"} />
          <button type="button" onClick={() => setSending(true)}>
            Send
          </button>
        </>
      )
    }
    render(<Later />)
    act(() => {
      toast("Archived Budget for audits")
    })
    await settle()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
    fireEvent.click(screen.getByRole("button", { name: "Send" }))
    await settle()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
  })

  it("a needs-you strip stays shown: the toast stacks above it, never under the top row (Synapse 10)", async () => {
    render(<Phone strip="sign-in" />)
    expect(frame()).toHaveAttribute("data-strip", "needs-you")
    act(() => {
      toast("Copied the password for Steam")
    })
    await settle()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
    expect(accessory()).not.toHaveAttribute("data-yield")
    expect(accessory()).not.toHaveClass("invisible")
  })

  it("one toast at a time on a phone, so the bottom never holds three bars; the rest wait and come in order", async () => {
    // A toast on its way out is still in the page for its exit; `up` is what stands in the slot.
    const up = () => toasts().filter((t) => t.getAttribute("data-removed") !== "true")
    const wait = () =>
      act(async () => {
        await new Promise((r) => setTimeout(r, 120))
      })
    render(<Phone strip="none" />)
    const ids: (string | number)[] = []
    act(() => {
      for (const name of ["Archived Budget for audits", "Copied the password for Steam", "Saved Steam"]) ids.push(toast(name))
    })
    await settle()
    expect(toasterVisibleToastsPhone).toBe(1)
    expect(up().map((t) => t.textContent)).toEqual(["Archived Budget for audits"])
    expect(waitingToasts()).toBe(2)
    // The first leaves: the second takes the slot, the third still waits.
    act(() => {
      toast.dismiss(ids[0])
    })
    await wait()
    expect(up().map((t) => t.textContent)).toEqual(["Copied the password for Steam"])
    expect(waitingToasts()).toBe(1)
    act(() => {
      toast.dismiss(ids[1])
    })
    await wait()
    expect(up().map((t) => t.textContent)).toEqual(["Saved Steam"])
    expect(waitingToasts()).toBe(0)
  })

  it("a strip stays shown through a queue of toasts, one after another above it", async () => {
    render(<Phone strip="syncing" />)
    const ids: (string | number)[] = []
    act(() => {
      ids.push(toast("Archived Budget for audits"), toast("Saved Steam"))
    })
    await settle()
    expect(accessory()).not.toHaveAttribute("data-yield")
    act(() => {
      toast.dismiss(ids[0])
    })
    for (let i = 0; i < 6; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 60))
      })
      expect(accessory()).not.toHaveClass("invisible")
    }
    expect(screen.getByText("Saved Steam")).toBeInTheDocument()
  })

  it("a toast that is up is changed in place, never queued behind itself", async () => {
    render(<Phone strip="none" />)
    act(() => {
      toast("Saving Steam", { id: "save" })
    })
    await settle()
    act(() => {
      toast.success("Saved Steam", { id: "save" })
    })
    await settle()
    expect(waitingToasts()).toBe(0)
    expect(toasts()).toHaveLength(1)
    expect(screen.getByText("Saved Steam")).toBeInTheDocument()
  })

  it("dismissing a waiting toast takes it out of the queue", async () => {
    render(<Phone strip="sending" />)
    let id: string | number = ""
    act(() => {
      id = toast("Archived Budget for audits")
    })
    expect(waitingToasts()).toBe(1)
    act(() => {
      toast.dismiss(id)
    })
    expect(waitingToasts()).toBe(0)
  })

  it("on a desktop the place is unchanged: the bottom left of the content, three at most", async () => {
    render(
      <AppFrame layout="expanded">
        <AppFrameMain>
          <AppFrameColumn>Overview</AppFrameColumn>
        </AppFrameMain>
        <Toaster />
      </AppFrame>
    )
    act(() => {
      for (let i = 1; i <= 4; i++) toast(`Saved ${i}`)
    })
    await settle()
    expect(list()).toHaveAttribute("data-y-position", "bottom")
    expect(list()).toHaveAttribute("data-x-position", "left")
    expect(frame().style.getPropertyValue("--frame-toast-left")).toMatch(/px$/)
    expect(frame().style.getPropertyValue("--frame-toast-width")).toBe("")
    // A desktop frame keeps the toast's own width even in a window sonner treats as a phone.
    expect(toasts()[0].className.split(/\s+/)).toContain("w-(--width)!")
    expect(toasts().filter((t) => t.getAttribute("data-visible") === "true").length).toBeLessThanOrEqual(toasterVisibleToasts)
  })
})
