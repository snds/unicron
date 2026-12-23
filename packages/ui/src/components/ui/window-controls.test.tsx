import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AppFrame } from "./app-frame"
import { AppFrameSidebar } from "./app-frame-desktop"
import { TitleRow } from "./title-row"
import { TooltipProvider } from "./tooltip"
import { WindowControls } from "./window-controls"

const setWidth = (width: number) => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width })
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 900 })
}
const row = () => document.querySelector('[data-slot="title-row"]')!
const Shell = ({ controls, collapsed = false }: { controls?: "mac" | "windows"; collapsed?: boolean }) => (
  <TooltipProvider>
    <AppFrame windowControls={controls}>
      <AppFrameSidebar flush collapsed={collapsed} onCollapsedChange={() => {}} />
      <TitleRow current="Home" />
    </AppFrame>
  </TooltipProvider>
)
afterEach(() => setWidth(1024))

describe("WindowControls", () => {
  it("minimizes, maximizes, restores and closes, out of the Tab order", async () => {
    const on = { onMinimize: vi.fn(), onToggleMaximize: vi.fn(), onClose: vi.fn() }
    const { rerender } = render(<WindowControls {...on} />)
    await userEvent.click(screen.getByRole("button", { name: "Minimize" }))
    await userEvent.click(screen.getByRole("button", { name: "Maximize" }))
    await userEvent.click(screen.getByRole("button", { name: "Close" }))
    rerender(<WindowControls {...on} maximized />)
    await userEvent.click(screen.getByRole("button", { name: "Restore" }))
    expect(on.onMinimize).toHaveBeenCalledTimes(1)
    expect(on.onToggleMaximize).toHaveBeenCalledTimes(2)
    expect(on.onClose).toHaveBeenCalledTimes(1)
    for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("tabindex", "-1")
  })
})

describe("AppFrame windowControls", () => {
  it("mac: the sidebar holds the buttons' room, and the title row takes them once it is the rail", () => {
    setWidth(1440)
    const { rerender, unmount } = render(<Shell controls="mac" />)
    expect(document.querySelector('[data-slot="app-frame-sidebar-window-buttons"]')).not.toBeNull()
    expect(row()).toHaveClass("ps-5")
    expect(document.documentElement).toHaveAttribute("data-window-controls", "mac")
    rerender(<Shell controls="mac" collapsed />)
    expect(row()).toHaveClass("ps-22")
    unmount()
    expect(document.documentElement).not.toHaveAttribute("data-window-controls")
  })

  it("windows: the title row ends before the three buttons", () => {
    setWidth(1440)
    render(<Shell controls="windows" />)
    expect(row()).toHaveClass("pe-37.5")
    expect(document.querySelector('[data-slot="app-frame-sidebar-window-buttons"]')).toBeNull()
  })

  it("on the web, nothing moves", () => {
    setWidth(1440)
    render(<Shell />)
    expect(row()).toHaveClass("ps-5", "pe-3")
    expect(document.documentElement).not.toHaveAttribute("data-window-controls")
  })
})
