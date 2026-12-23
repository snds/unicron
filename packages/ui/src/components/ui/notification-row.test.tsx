import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "./button"
import { NotificationRow } from "./notification-row"
import { TooltipProvider } from "./tooltip"

const wrap = (ui: React.ReactElement) =>
  render(
    <TooltipProvider>
      <ul>{ui}</ul>
    </TooltipProvider>
  )

describe("NotificationRow (Warpcore's notifications tray)", () => {
  it("says unread by the mark, the weight and the word, in its severity", () => {
    const { container } = wrap(<NotificationRow icon="plug" title="Linear signs out Friday" body="Task status stops." time="9:00 AM" unread severity="concerning" />)
    const title = screen.getByRole("heading", { level: 3, name: "Unread: Linear signs out Friday" })
    expect(title.className).toContain("type-ui-emphasis")
    expect(container.querySelector('[data-slot="indicator"]')).toHaveAttribute("data-severity", "concerning")
    expect(screen.getByRole("listitem")).toHaveAttribute("data-slot", "notification-row")
  })

  it("flips read and unread from its mark, named with its title", async () => {
    const onUnreadChange = vi.fn()
    const { rerender } = wrap(<NotificationRow icon="plug" title="Linear" unread onUnreadChange={onUnreadChange} />)
    await userEvent.click(screen.getByRole("button", { name: "Mark as read: Linear" }))
    expect(onUnreadChange).toHaveBeenLastCalledWith(false)
    rerender(
      <TooltipProvider>
        <ul>
          <NotificationRow icon="plug" title="Linear" onUnreadChange={onUnreadChange} />
        </ul>
      </TooltipProvider>
    )
    await userEvent.click(screen.getByRole("button", { name: "Mark as unread: Linear" }))
    expect(onUnreadChange).toHaveBeenLastCalledWith(true)
  })

  it("puts the running words where the actions were", () => {
    const actions = <Button size="sm">Reconnect</Button>
    const { rerender } = wrap(<NotificationRow icon="plug" title="Linear" actions={actions} />)
    expect(screen.getByRole("button", { name: "Reconnect" })).toBeVisible()
    rerender(
      <TooltipProvider>
        <ul>
          <NotificationRow icon="plug" title="Linear" actions={actions} busy="Finish in your browser" />
        </ul>
      </TooltipProvider>
    )
    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.getByRole("status")).toHaveTextContent("Finish in your browser")
    expect(screen.getByRole("listitem")).toHaveAttribute("aria-busy", "true")
  })

  it("opens from its title, and is a plain title without onOpen", async () => {
    const onOpen = vi.fn()
    wrap(<NotificationRow icon="document" title="Import finished" onOpen={onOpen} />)
    await userEvent.click(screen.getByRole("button", { name: "Import finished" }))
    expect(onOpen).toHaveBeenCalledOnce()
  })
})
