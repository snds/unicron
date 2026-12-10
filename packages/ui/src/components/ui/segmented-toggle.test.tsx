import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { SegmentedToggle, SegmentedToggleItem } from "./segmented-toggle"

const classesOf = (el: Element) => el.className.split(/\s+/)

function View(props: { onValueChange?: (v: string) => void; size?: "default" | "sm" }) {
  return (
    <SegmentedToggle aria-label="View" defaultValue="list" {...props}>
      <SegmentedToggleItem value="list" icon="list">
        List
      </SegmentedToggleItem>
      <SegmentedToggleItem value="board">Board</SegmentedToggleItem>
    </SegmentedToggle>
  )
}

describe("SegmentedToggle", () => {
  it("is a named radio group with one segment chosen", () => {
    render(<View />)
    expect(screen.getByRole("radiogroup", { name: "View" })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "Board" })).toHaveAttribute("aria-checked", "false")
  })

  it("chooses on press and hands the value back as a string", () => {
    const onValueChange = vi.fn()
    render(<View onValueChange={onValueChange} />)
    fireEvent.click(screen.getByRole("radio", { name: "Board" }))
    expect(onValueChange).toHaveBeenCalledWith("board")
    expect(screen.getByRole("radio", { name: "Board" })).toHaveAttribute("aria-checked", "true")
  })

  it("draws a round sunken track, 32 tall with 2 in; the chosen segment is the popover surface with a hairline, no accent", () => {
    render(<View />)
    const track = screen.getByRole("radiogroup")
    expect(classesOf(track)).toEqual(expect.arrayContaining(["rounded-full", "bg-surface-sunken", "p-0.5", "h-control-m"]))
    const item = screen.getByRole("radio", { name: "List" })
    expect(classesOf(item)).toEqual(
      expect.arrayContaining(["type-ui", "h-control-s", "rounded-full", "text-text-secondary", "data-checked:bg-surface-popover", "data-checked:rule-box", "data-checked:text-text-body", "data-checked:type-ui-emphasis"])
    )
    expect(item.className).not.toMatch(/primary|accent/)
  })

  it("sm is 28 with 24 segments", () => {
    render(<View size="sm" />)
    expect(classesOf(screen.getByRole("radiogroup"))).toContain("h-control-s")
    expect(classesOf(screen.getByRole("radio", { name: "Board" }))).toContain("h-6")
  })
})
