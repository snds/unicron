import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { FilterBar, FilterButton, FilterClear, FilterToken } from "./filter-bar"

const classesOf = (el: Element) => el.className.split(/\s+/)

describe("FilterBar", () => {
  it("is a group named for what it narrows", () => {
    render(<FilterBar label="Tasks" />)
    expect(screen.getByRole("group", { name: "Filters for Tasks" })).toHaveClass("flex-wrap")
  })

  it("FilterButton: a ghost button; how many are on joins its name and shows as a neutral count", () => {
    const { rerender } = render(<FilterButton />)
    expect(screen.getByRole("button", { name: "Filter" })).toHaveAttribute("data-variant", "ghost")
    expect(document.querySelector('[data-slot="filter-button-count"]')).toBeNull()
    rerender(<FilterButton count={2} />)
    expect(screen.getByRole("button", { name: "Filter, 2 on" })).toHaveAttribute("data-on")
    expect(document.querySelector('[data-slot="filter-button-count"]')).toHaveTextContent("2")
  })

  it("FilterToken: a 24-tall round token on the wash, no line; the field in label ink; remove takes it off", () => {
    const onRemove = vi.fn()
    render(
      <FilterToken field="Project" onRemove={onRemove}>
        Lockdown
      </FilterToken>
    )
    const token = document.querySelector('[data-slot="filter-token"]')!
    expect(classesOf(token)).toEqual(expect.arrayContaining(["h-6", "rounded-full", "bg-surface-hover", "type-ui", "text-text-body"]))
    expect(token.className).not.toMatch(/rule-box|inset-ring|border/)
    expect(document.querySelector('[data-slot="filter-token-field"]')).toHaveClass("text-text-label")
    fireEvent.click(screen.getByRole("button", { name: "Remove Project Lockdown" }))
    expect(onRemove).toHaveBeenCalledOnce()
  })

  it("a token with no onRemove has no button", () => {
    render(<FilterToken>Open</FilterToken>)
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("FilterClear is a quiet text button", () => {
    render(<FilterClear />)
    expect(screen.getByRole("button", { name: "Clear" })).toHaveAttribute("data-variant", "ghost-muted")
  })
})
