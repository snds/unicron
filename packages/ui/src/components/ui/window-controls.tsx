// Owned component (not generated): the Windows caption buttons, drawn by the app.
// Promoted from: Seeded in snds/unicron (Warpcore desktop, Sean 2026-12-22; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import { cn } from "../../lib/utils"
import { Icon, type IconName } from "../icon"

export type WindowControlsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The window fills the screen: the middle button restores it. */
  maximized?: boolean
  onMinimize: () => void
  onToggleMaximize: () => void
  onClose: () => void
}

/**
 * WindowControls: Minimize, Maximize (or Restore) and Close for a Windows app that draws its own title bar
 * (`AppFrame windowControls="windows"`). Fixed to the window's top end over every layer, so a dialog never takes
 * them away. 46 wide each, as Windows has them; 48 tall in the `TitleRow`, 32 in a phone-width window's strip.
 * A Mac draws its own, so it has no part here. Out of the Tab order, as Windows' own are: Alt+F4 and Win+arrows do it.
 */
function WindowControls({ maximized = false, onMinimize, onToggleMaximize, onClose, className, ...props }: WindowControlsProps) {
  const button = (label: string, icon: IconName, onClick: () => void, closes = false) => (
    <ButtonPrimitive
      aria-label={label}
      title={label}
      tabIndex={-1}
      onClick={onClick}
      className={cn(
        "flex h-full w-11.5 items-center justify-center text-text-secondary transition-[background-color] duration-(--motion-fast) ease-(--motion-ease)",
        closes ? "hover:bg-critical-fill hover:text-critical-on-fill active:bg-critical-fill-hover" : "hover:bg-state-hover hover:text-text-body active:bg-state-pressed"
      )}
    >
      <Icon name={icon} size="sm" />
    </ButtonPrimitive>
  )
  return (
    <div
      data-slot="window-controls"
      role="group"
      aria-label="Window"
      className={cn("fixed end-0 top-0 z-100 flex h-(--window-controls-height,--spacing(12))", className)}
      {...props}
    >
      {button("Minimize", "subtract", onMinimize)}
      {maximized ? button("Restore", "copy", onToggleMaximize) : button("Maximize", "checkbox", onToggleMaximize)}
      {button("Close", "close", onClose, true)}
    </div>
  )
}

export { WindowControls }
