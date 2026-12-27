import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { StatusStack, statusStackWords } from "./status-stack"

const kinds = (root: ParentNode) => [...root.querySelectorAll('[data-slot="status-dot"]')].map((d) => d.getAttribute("data-kind"))

describe("StatusStack", () => {
  it("draws three dots at most, what needs you first, and one pull request before them", () => {
    const { container } = render(
      <StatusStack items={[{ kind: "new" }, { kind: "scheduled" }, { kind: "needs-you" }, { kind: "working" }]} pulls={[{ state: "open" }, { state: "conflict" }]} />
    )
    expect(kinds(container)).toEqual(["needs-you", "working", "scheduled"])
    const marks = container.querySelectorAll('[data-slot="branch-mark"]')
    expect(marks).toHaveLength(1)
    expect(marks[0]).toHaveAttribute("data-state", "conflict")
    expect(marks[0]!.compareDocumentPosition(container.querySelector('[data-slot="status-stack-dots"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("lists everything in its tooltip, also what it had no room for", async () => {
    const { container } = render(<StatusStack items={[{ kind: "new", label: "2 new replies" }, { kind: "scheduled" }, { kind: "needs-you" }, { kind: "working" }]} pulls={[{ state: "open", label: "Pull request 206 is open" }]} />)
    await userEvent.hover(container.querySelector('[data-slot="status-stack"]')!)
    expect(await screen.findByText("2 new replies")).toBeInTheDocument()
    expect(screen.getByText("Pull request 206 is open")).toBeInTheDocument()
  })

  it("draws nothing when there is nothing to say", () => {
    const { container } = render(<StatusStack />)
    expect(container).toBeEmptyDOMElement()
  })

  it("gives its words in the order they are drawn", () => {
    expect(statusStackWords({ items: [{ kind: "new" }, { kind: "failed", label: "Weekly check couldn’t run" }], pulls: [{ state: "ready" }] })).toEqual(["Ready to merge", "Weekly check couldn’t run", "New reply"])
  })
})
