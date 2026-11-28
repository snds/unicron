import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { StatusLabel } from "./status-label"

describe("StatusLabel (Warpcore page review: one style, a small dot and a word)", () => {
  it("is the 12px Status Mark, then the word in the meta role", () => {
    render(<StatusLabel state="done">Connected</StatusLabel>)
    const label = screen.getByText("Connected").closest('[data-slot="status-label"]') as HTMLElement
    expect(label).toHaveAttribute("data-state", "done")
    expect(label.className.split(/\s+/)).toEqual(expect.arrayContaining(["type-meta", "text-text-secondary", "inline-flex", "gap-1.5"]))
    const mark = label.querySelector('[data-slot="status-orb"]') as HTMLElement
    expect(mark).toHaveAttribute("data-size", "xs")
    expect(mark).toHaveAttribute("data-state", "done")
  })

  it("is said once, as its word: the mark is hidden from assistive tech", () => {
    render(<StatusLabel state="failed">Paused</StatusLabel>)
    expect(screen.queryByRole("img")).toBeNull()
    expect(screen.getByText("Paused")).toBeVisible()
  })
})
