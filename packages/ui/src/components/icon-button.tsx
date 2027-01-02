// Promoted from: snds/mailbird · PR snds/unicron#2 · DSA 503c2fad12b5, b6400588fc4c
import * as React from "react"
import type { VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Icon, type IconName } from "./icon"
import { Button, type buttonVariants } from "./ui/button"
import { indicatorOnControl, type IndicatorProp } from "./ui/indicator"
import { Kbd } from "./ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

// Pass-through props land on the trigger, which merges them into whatever renders.
export type IconButtonProps = Omit<React.ComponentProps<typeof TooltipTrigger>, "children" | "render"> &
  Pick<VariantProps<typeof buttonVariants>, "variant" | "size" | "shape"> & {
  /** What the button does, in a few words. It is both the accessible name and the tooltip. */
  label: string
  /** The icon, by its Carbon name. Omit it and pass children instead to size or tint the icon yourself. */
  icon?: IconName
  /** Longer tooltip text, when the label alone undersells the action. Defaults to `label`. */
  tooltip?: React.ReactNode
  /** Keyboard shortcut shown in the tooltip, e.g. "E" or "⌘⇧L". */
  shortcut?: string
  /**
   * The control to render, Base UI style. Defaults to a ghost icon `Button`. Pass a
   * `Toggle` for an on/off tool, or nest this inside `DropdownMenuTrigger render={…}` to
   * open a menu: props and ref pass through to whatever renders.
   */
  render?: React.ReactElement
  children?: React.ReactNode
  /** The action is running: a spinner takes the icon's place, and the button takes no presses. Not with `render`. */
  loading?: boolean
  /** Something behind it wants the person: a dot in the corner, and the words after the label. */
  indicator?: IndicatorProp
}

/**
 * An icon-only control with its label said twice: to assistive tech (aria-label) and to
 * sighted pointer users (tooltip), from one prop, so the two never drift apart and no icon
 * button ships without a name.
 */
export function IconButton({
  label,
  icon,
  tooltip,
  shortcut,
  render,
  variant = "ghost",
  size = "icon",
  shape,
  loading,
  children,
  disabled,
  indicator,
  className,
  ...props
}: IconButtonProps) {
  const on = indicatorOnControl(indicator, label)
  // TooltipTrigger's own `disabled` only stops the tooltip opening; it never reaches the element.
  // So the control gets it through `render`, and the tooltip stays shut while it is disabled.
  const control = render
    ? React.cloneElement(render as React.ReactElement<{ disabled?: boolean }>, { disabled })
    : <Button variant={variant} size={size} shape={shape} loading={loading} disabled={disabled} />
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={on?.label ?? label}
        render={control}
        disabled={disabled}
        className={on && typeof className !== "function" ? cn("relative", className) : className}
        {...props}
      >
        {children ?? (icon && <Icon name={icon} />)}
        {on?.mark}
      </TooltipTrigger>
      <TooltipContent>
        {tooltip ?? label}
        {shortcut && <Kbd className="ml-1">{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}
