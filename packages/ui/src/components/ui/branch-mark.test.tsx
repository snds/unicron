import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { BranchMark, branchMarkCopy, mostUrgentPullRequest, type BranchMarkState } from "./branch-mark"

describe("BranchMark", () => {
  it("draws every state, each named by its words", () => {
    for (const state of Object.keys(branchMarkCopy) as BranchMarkState[]) {
      const { unmount } = render(<BranchMark state={state} />)
      expect(screen.getByRole("img", { name: branchMarkCopy[state] }).querySelector("path, circle")).not.toBeNull()
      unmount()
    }
  })

  it("takes other words, or none where they stand beside it", () => {
    const { container, rerender } = render(<BranchMark state="failed" label="2 checks failed" />)
    expect(screen.getByRole("img", { name: "2 checks failed" })).toBeInTheDocument()
    rerender(<BranchMark state="failed" label={null} />)
    expect(screen.queryByRole("img")).toBeNull()
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("takes the text's color when asked", () => {
    const { container } = render(<BranchMark state="failed" tone="inherit" />)
    expect(container.querySelector("svg")!.getAttribute("class")).not.toContain("--c-branch-mark")
  })

  it("picks the pull request that needs a look first", () => {
    expect(mostUrgentPullRequest([{ state: "open" }, { state: "failed" }, { state: "draft" }])?.state).toBe("failed")
    expect(mostUrgentPullRequest([])).toBeUndefined()
  })
})
