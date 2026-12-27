import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ListRow } from "./list-row"
import { SortableList, moveItem, sortableTarget } from "./sortable-list"

const start = ["Claude", "ChatGPT", "Copilot"].map((name) => ({ id: name.toLowerCase(), name }))

function Agents() {
  const [items, setItems] = useState(start)
  return (
    <SortableList aria-label="Agents" items={items} onReorder={(ids) => setItems(ids.map((id) => items.find((it) => it.id === id)!))}>
      {(item, { handle, index }) => <ListRow leading={handle} title={item.name} meta={`${index + 1}`} />}
    </SortableList>
  )
}
const order = () => screen.getAllByRole("listitem").map((row) => row.textContent)
const handle = (name: string) => screen.getByRole("button", { name: `Move ${name}` })

/** Rows of 60, one under another: this DOM has no layout. */
const measured = () =>
  screen.getAllByRole("listitem").forEach((row, at) => (row.getBoundingClientRect = () => ({ top: at * 60, height: 60 }) as DOMRect))

describe("SortableList", () => {
  it("moves with the arrows, keeps the focus, and says where it went", () => {
    render(<Agents />)
    handle("Claude").focus()
    fireEvent.keyDown(handle("Claude"), { key: "ArrowDown" })
    expect(order()).toEqual(["ChatGPT1", "Claude2", "Copilot3"])
    expect(handle("Claude")).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("Claude, 2 of 3")
    fireEvent.keyDown(handle("ChatGPT"), { key: "ArrowUp" })
    expect(order()[0]).toBe("ChatGPT1")
  })

  it("drags to where it is let go", () => {
    render(<Agents />)
    measured()
    fireEvent.pointerDown(handle("Claude"), { button: 0, clientY: 30 })
    fireEvent.pointerMove(handle("Claude"), { clientY: 130 })
    fireEvent.pointerUp(handle("Claude"))
    expect(order()).toEqual(["ChatGPT1", "Copilot2", "Claude3"])
  })

  it("puts it back on Escape", () => {
    render(<Agents />)
    measured()
    fireEvent.pointerDown(handle("Copilot"), { button: 0, clientY: 150 })
    fireEvent.pointerMove(handle("Copilot"), { clientY: 0 })
    fireEvent.keyDown(window, { key: "Escape" })
    fireEvent.pointerUp(handle("Copilot"))
    expect(order()).toEqual(["Claude1", "ChatGPT2", "Copilot3"])
  })

  it("goes past a neighbour once it covers half of it", () => {
    const rows = [0, 60, 120].map((top) => ({ top, height: 60 }))
    expect([29, 31, 89, 91].map((by) => sortableTarget(rows, 0, by))).toEqual([0, 1, 1, 2])
    expect([-29, -31, -91].map((by) => sortableTarget(rows, 2, by))).toEqual([2, 1, 0])
    expect(moveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"])
  })
})
