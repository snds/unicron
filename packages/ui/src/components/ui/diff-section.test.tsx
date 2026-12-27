import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { parseUnifiedDiff } from "./diff-block"
import { DiffSection, diffLineKey } from "./diff-section"

const [FILE] = parseUnifiedDiff(
  [
    "diff --git a/src/settings/settings.css b/src/settings/settings.css",
    "--- a/src/settings/settings.css",
    "+++ b/src/settings/settings.css",
    "@@ -8,3 +8,3 @@",
    " .settings-label {",
    "-  color: var(--text-faint);",
    "+  color: var(--text-secondary);",
    " }",
    "@@ -23,2 +23,3 @@",
    " .settings-hint {",
    "-  opacity: 0.5;",
    "+  color: var(--text-secondary);",
    "+  opacity: 1;",
  ].join("\n")
)
const props = { path: FILE.path, state: FILE.state, lines: FILE.lines }
const lines = () => [...document.querySelectorAll<HTMLElement>('[data-slot="diff-section-line"]')]

afterEach(() => vi.useRealTimers())

describe("DiffSection", () => {
  it("names the file by its own name, then its folder, with its counts", () => {
    render(<DiffSection {...props} />)
    const section = screen.getByRole("region", { name: "Changes to src/settings/settings.css" })
    expect(within(section).getByRole("button", { expanded: true })).toHaveTextContent("settings.csssrc/settings")
    expect(section).toHaveTextContent("3 lines added, 2 removed")
  })

  it("counts what stayed the same between two parts, and numbers a removed line by its old number", () => {
    render(<DiffSection {...props} />)
    expect(document.querySelector('[data-slot="diff-section-same"]')).toHaveTextContent("12 lines the same")
    expect(lines().map((l) => l.dataset.line)).toEqual(["new:8", "old:9", "new:9", "new:10", "new:23", "old:24", "new:24", "new:25"])
  })

  it("opens what stayed the same", async () => {
    const onShowSame = vi.fn()
    render(<DiffSection {...props} onShowSame={onShowSame} />)
    await userEvent.click(screen.getByRole("button", { name: "12 lines the same" }))
    expect(onShowSame).toHaveBeenCalledWith({ after: 4, from: 11, count: 12 })
  })

  it("counts what stayed the same after a part that only takes lines out", () => {
    const [cut] = parseUnifiedDiff("diff --git a/a b/a\n--- a/a\n+++ b/a\n@@ -5,2 +4,0 @@\n-x\n-y\n@@ -20 +18 @@\n-z\n+w\n")
    render(<DiffSection path="a" state="modified" lines={cut.lines} />)
    expect(document.querySelector('[data-slot="diff-section-same"]')).toHaveTextContent("13 lines the same")
  })

  it("folds", async () => {
    render(<DiffSection {...props} />)
    await userEvent.click(screen.getByRole("button", { expanded: true }))
    expect(lines()).toHaveLength(0)
  })

  it("is one tab stop, and the arrow keys bring each line's controls", async () => {
    const reply = vi.fn()
    render(<DiffSection {...props} headless lineActions={(line) => <button onClick={() => reply(diffLineKey(line))}>Reply</button>} />)
    expect(screen.queryByRole("button", { name: "Reply" })).toBeNull()
    await userEvent.tab()
    expect(lines()[0]).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    expect(lines()[2]).toHaveFocus()
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    expect(reply).toHaveBeenCalledWith("new:9")
  })

  it("shows a line's controls while it is pointed at", () => {
    render(<DiffSection {...props} lineActions={() => <button>Reply</button>} />)
    fireEvent.pointerOver(lines()[3])
    expect(within(lines()[3]).getByRole("button", { name: "Reply" })).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: "Reply" })).toHaveLength(1)
  })

  it("puts before and after side by side, and a note once", () => {
    render(<DiffSection {...props} split markedLine="new:24" lineNote={(line) => (diffLineKey(line) === "new:24" ? <p>Stronger</p> : null)} />)
    const halves = [...document.querySelectorAll<HTMLElement>("[data-half]")]
    expect(halves.filter((h) => h.dataset.half === "left")).toHaveLength(5)
    expect(halves.filter((h) => h.dataset.half === "right")).toHaveLength(6)
    expect(screen.getAllByText("Stronger")).toHaveLength(1)
    expect(document.querySelectorAll("[data-marked]")).toHaveLength(1)
  })

  it("keeps a count of the same lines, and a note, as items of the lines' own list", () => {
    render(<DiffSection {...props} onShowSame={() => {}} lineActions={() => <button>Reply</button>} lineNote={(line) => (diffLineKey(line) === "new:24" ? <p>Stronger</p> : null)} />)
    const list = screen.getByRole("list")
    expect(within(list).getAllByRole("listitem")).toHaveLength(lines().length + document.querySelectorAll('[data-slot="diff-section-same"], [data-slot="diff-section-note"]').length)
    expect(screen.getByText("Stronger").closest('[role="listitem"]')).toHaveAttribute("data-slot", "diff-section-note")
  })

  it("asks what to do with a line held by a finger", () => {
    vi.useFakeTimers()
    const onLineHold = vi.fn()
    render(<DiffSection {...props} onLineHold={onLineHold} />)
    fireEvent.pointerDown(lines()[2], { pointerType: "touch" })
    vi.advanceTimersByTime(500)
    expect(onLineHold).toHaveBeenCalledWith(expect.objectContaining({ newNumber: 9 }))
    fireEvent.pointerDown(lines()[2], { pointerType: "touch" })
    fireEvent.pointerCancel(lines()[2], { pointerType: "touch" })
    vi.advanceTimersByTime(500)
    expect(onLineHold).toHaveBeenCalledTimes(1)
  })

  it("keeps a very long file behind a button", async () => {
    render(<DiffSection path="a" state="added" lines={Array.from({ length: 500 }, (_, i) => ({ kind: "added" as const, text: `${i}`, newNumber: i + 1 }))} />)
    expect(lines()).toHaveLength(400)
    await userEvent.click(screen.getByRole("button", { name: "Show 100 more lines" }))
    expect(lines()).toHaveLength(500)
  })
})
