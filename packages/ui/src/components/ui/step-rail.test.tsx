import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { StepRail, StepRailItem } from "./step-rail"

describe("StepRail", () => {
  it("lists the steps with no numbers, says which is showing, and says done and needs a fix", () => {
    render(
      <StepRail aria-label="Setup steps">
        <StepRailItem title="Welcome" status="done" />
        <StepRailItem title="Workspace" status="failed" />
        <StepRailItem title="Models" />
      </StepRail>
    )
    const rail = screen.getByRole("navigation", { name: "Setup steps" })
    expect(within(rail).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Welcome, done", "Workspace, needs a fix", "Models"])
    expect(rail.querySelectorAll("[aria-current=step]")).toHaveLength(1)
    expect(rail.querySelector("[aria-current=step]")).toHaveTextContent("Workspace")
  })

  it("a step that can be opened is a button; one that can't is not", async () => {
    const onClick = vi.fn()
    render(
      <StepRail aria-label="Setup steps">
        <StepRailItem title="Welcome" status="done" onClick={onClick} />
        <StepRailItem title="Workspace" status="current" />
      </StepRail>
    )
    await userEvent.click(screen.getByRole("button", { name: "Welcome, done" }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.queryByRole("button", { name: "Workspace" })).toBeNull()
  })
})
