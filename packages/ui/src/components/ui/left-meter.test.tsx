import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { LeftBar, LeftBars, LeftMeter, LeftRing, leftLevel } from "./left-meter"

describe("LeftRing, LeftBar, LeftBars", () => {
  it("turns low at 20% and out at 5%", () => {
    expect([100, 21, 20, 6, 5, 0].map(leftLevel)).toEqual(["ok", "ok", "low", "low", "out", "out"])
  })

  it("says what is left, and its owner's own warning wins", () => {
    render(<LeftRing percent={60.6} level="low" />)
    expect(screen.getByRole("img", { name: "61% left" })).toHaveAttribute("data-level", "low")
  })

  it("draws no filled arc when nothing is left", () => {
    const { container } = render(<LeftRing percent={0} />)
    expect(container.querySelector('[data-part="left"]')).toBeNull()
  })

  it("marks where something stops", () => {
    const { container } = render(<LeftBar percent={61} stopAt={10} />)
    expect(container.querySelector<HTMLElement>('[data-part="stop"]')!.style.left).toBe("10%")
  })

  it("is one image for several limits, and nothing for none", () => {
    const { container, rerender } = render(<LeftBars items={[{ id: "a", name: "Claude plan", percent: 61 }, { id: "b", name: "ChatGPT plan", percent: 4 }]} />)
    expect(screen.getAllByRole("img")).toHaveLength(1)
    expect(screen.getByRole("img", { name: "Claude plan, 61% left; ChatGPT plan, 4% left" })).toBeInTheDocument()
    rerender(<LeftBars items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it("says it in words beside the bar, and draws no bar without a number", () => {
    const { container, rerender } = render(<LeftMeter value="61% left, stops at 10%" percent={61} stopAt={10} caption="Resets Monday" />)
    expect(container).toHaveTextContent("61% left, stops at 10%Resets Monday")
    expect(screen.queryByRole("img")).toBeNull()
    expect(container.querySelector("[data-slot=left-bar]")).not.toBeNull()
    rerender(<LeftMeter value="Unavailable" />)
    expect(container.querySelector("[data-slot=left-bar]")).toBeNull()
  })
})
