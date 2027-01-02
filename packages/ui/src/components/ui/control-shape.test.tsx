// `shape="soft"` on every control that takes it, and the group that passes it down.
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IconButton } from "../icon-button"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { FilterToken } from "./filter-bar"
import { FilterChip, FilterChipGroup } from "./filter-chip"
import { SegmentedToggle, SegmentedToggleItem } from "./segmented-toggle"
import { SplitButton } from "./split-button"
import { Tabs, TabsList, TabsTrigger } from "./tabs"
import { Toggle } from "./toggle"
import { ToggleGroup, ToggleGroupItem } from "./toggle-group"

const classes = (el: Element) => el.className.split(/\s+/)

describe("shape", () => {
  it("IconButton passes it on, and shows a 20px spinner while loading", () => {
    const { container, rerender } = render(<IconButton icon="edit" label="Edit" shape="soft" />)
    expect(classes(screen.getByRole("button", { name: "Edit" }))).toContain("rounded-sm")
    rerender(<IconButton icon="edit" label="Edit" loading />)
    expect(screen.getByRole("button", { name: "Edit" }).getAttribute("aria-busy")).toBe("true")
    expect(container.querySelector('[data-slot="spinner"]')?.getAttribute("class")).toContain("size-icon")
  })

  it("beside words the spinner stays 16px", () => {
    const { container } = render(<Button loading>Save</Button>)
    expect(container.querySelector('[data-slot="spinner"]')?.getAttribute("class")).toContain("size-4")
  })

  it("SplitButton gives it to both halves", () => {
    render(
      <SplitButton shape="soft" menuLabel="Send later" menu={null}>
        Send
      </SplitButton>
    )
    for (const name of ["Send", "Send later"]) expect(screen.getByRole("button", { name }).getAttribute("data-shape")).toBe("soft")
  })

  it("ButtonGroup keeps a soft last button's own corner", () => {
    render(
      <ButtonGroup>
        <Button shape="soft">One</Button>
        <Button shape="soft">Two</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole("group").className).toContain("[data-shape=soft]")
  })

  it("Toggle is 6px at 32 tall and 8px from 40", () => {
    render(
      <>
        <Toggle shape="soft" size="sm" aria-label="Small" />
        <Toggle shape="soft" aria-label="Medium" />
        <Toggle aria-label="Round" />
      </>
    )
    expect(classes(screen.getByRole("button", { name: "Small" }))).toContain("rounded-sm")
    expect(classes(screen.getByRole("button", { name: "Medium" }))).toContain("rounded-md")
    expect(classes(screen.getByRole("button", { name: "Round" }))).toContain("rounded-full")
  })

  it("ToggleGroup, SegmentedToggle, and FilterChipGroup set it once for every item", () => {
    render(
      <>
        <ToggleGroup shape="soft" size="sm" spacing={0} aria-label="Tools">
          <ToggleGroupItem value="pen">Pen</ToggleGroupItem>
        </ToggleGroup>
        <SegmentedToggle shape="soft" defaultValue="list" aria-label="View">
          <SegmentedToggleItem value="list">List</SegmentedToggleItem>
        </SegmentedToggle>
        <FilterChipGroup shape="soft" label="Tasks">
          <FilterChip value="all">All</FilterChip>
          <FilterChip value="done" shape="pill">
            Done
          </FilterChip>
        </FilterChipGroup>
      </>
    )
    const pen = classes(screen.getByRole("button", { name: "Pen" }))
    expect(pen).toContain("rounded-sm")
    expect(pen.some((c) => c.endsWith("first:rounded-l-sm"))).toBe(true)
    expect(pen.some((c) => c.endsWith("-full"))).toBe(false)
    expect(classes(screen.getByRole("radiogroup", { name: "View" }))).toContain("rounded-md")
    expect(classes(screen.getByRole("radio", { name: "List" }))).toContain("rounded-sm")
    expect(classes(screen.getByRole("radio", { name: "All" }))).toContain("rounded-sm")
    expect(classes(screen.getByRole("radio", { name: "Done" }))).toContain("rounded-full")
  })

  it("TabsList and FilterToken take it", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList shape="soft">
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </Tabs>
    )
    expect(screen.getByRole("tablist").getAttribute("data-shape")).toBe("soft")
    expect(classes(screen.getByRole("tab", { name: "A" }))).toContain("group-data-[shape=soft]/tabs-list:rounded-sm")
    const { container } = render(
      <FilterToken shape="soft" onRemove={() => {}}>
        Lockdown
      </FilterToken>
    )
    expect(classes(container.querySelector('[data-slot="filter-token"]')!)).toContain("rounded-sm")
    expect(classes(container.querySelector('[data-slot="filter-token-remove"]')!)).toContain("rounded-xs")
  })
})
