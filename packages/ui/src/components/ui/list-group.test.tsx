import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { ListGroup } from "./list-group"
import { ListRow } from "./list-row"

describe("ListGroup (Unicron visual QA: the Needs-you list)", () => {
  it("is a heading holding one button named by its label and count; the count is neutral ink", () => {
    render(
      <ListGroup state="needs-you" count={3}>
        <ListRow title="Approve the vault migration" />
      </ListGroup>
    )
    const heading = screen.getByRole("heading", { level: 3 })
    const button = screen.getByRole("button", { name: "Needs you, 3" })
    expect(heading).toContainElement(button)
    expect(button).toHaveAttribute("aria-expanded", "true")
    expect(button.className).toContain("bg-surface-hover")
    const count = button.querySelector('[data-slot="list-group-count"]')!
    expect(count.className).toContain("text-text-label")
    expect(button.querySelector('[data-slot="status-orb"]')).not.toBeNull()
  })

  it("folds its rows away and back", async () => {
    render(
      <ListGroup label="Done" state="done" count={1}>
        <ListRow title="Ship the sidebar" />
      </ListGroup>
    )
    const button = screen.getByRole("button", { name: "Done, 1" })
    expect(screen.getByText("Ship the sidebar")).toBeVisible()
    await userEvent.click(button)
    expect(button).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("Ship the sidebar")).toBeNull()
    await userEvent.click(button)
    expect(screen.getByText("Ship the sidebar")).toBeVisible()
  })

  it("can start shut, take another heading level, and go without a mark", () => {
    render(
      <ListGroup label="Archived" defaultOpen={false} headingLevel={2}>
        <ListRow title="Old task" />
      </ListGroup>
    )
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Archived" })).toHaveAttribute("aria-expanded", "false")
    expect(document.querySelector('[data-slot="status-orb"]')).toBeNull()
  })
})
