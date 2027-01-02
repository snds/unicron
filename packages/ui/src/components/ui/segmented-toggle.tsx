// Owned component (not generated): one choice of two to five views (List or Board), as joined segments in a round track.
// Promoted from: Seeded in snds/unicron (Unicron visual QA 2026-12-10, Sean: "a new segmented toggle", apart from filters; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

import type { ControlShape } from "../../lib/control-shape"
import { cn } from "../../lib/utils"
import { Icon, type IconName } from "../icon"

export type SegmentedToggleSize = "default" | "sm"

const LookContext = React.createContext<{ size: SegmentedToggleSize; shape: ControlShape }>({ size: "default", shape: "default" })

export type SegmentedToggleProps = Omit<RadioGroupPrimitive.Props, "value" | "defaultValue" | "onValueChange"> & {
  /** The chosen segment's value. One is always chosen: a view switch never has none. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** `default`: 32 tall, segments 28. `sm`: 28 tall, segments 24, for a dense toolbar. */
  size?: SegmentedToggleSize
  /** The corners: fully round, or `soft` (segments 6, the track 8 around them). */
  shape?: ControlShape
}

/**
 * SegmentedToggle: picks how one set of things is shown (List / Board, Day / Week / Month). It
 * changes the view, never what is in it: narrowing a list is a filter (`FilterBar`), not a
 * segment. Two to five short segments, in sentence case.
 *
 * Anatomy: a round track (or soft, by `shape`) on the sunken surface, 2 in; each segment a round pill in `ui` and
 * secondary ink. The chosen segment is the popover surface (one step lighter than the track on
 * both grounds) with a hairline and `ui/emphasis` in body ink. No accent: the accent is for
 * actions, not for where you are.
 *
 * It is a radio group (Base UI): one Tab stop, the arrow keys move and choose, and each segment
 * says "radio, checked". Name the group (`aria-label="View"`).
 */
function SegmentedToggle({ className, value, defaultValue, onValueChange, size = "default", shape = "default", ...props }: SegmentedToggleProps) {
  const look = React.useMemo(() => ({ size, shape }), [size, shape])
  return (
    <LookContext.Provider value={look}>
      <RadioGroupPrimitive
        data-slot="segmented-toggle"
        data-size={size}
        data-shape={shape}
        value={value}
        defaultValue={defaultValue}
        // Base UI hands an `unknown`; the segments only carry strings.
        onValueChange={onValueChange ? (next) => onValueChange(String(next)) : undefined}
        className={cn(
          "inline-flex w-fit max-w-full shrink-0 items-center gap-0.5 rounded-full bg-surface-sunken p-0.5",
          size === "sm" ? "h-control-s" : "h-control-m",
          shape === "soft" && "rounded-md",
          className
        )}
        {...props}
      />
    </LookContext.Provider>
  )
}

export type SegmentedToggleItemProps = Omit<RadioPrimitive.Root.Props, "value"> & {
  value: string
  /** A leading icon. With no words, pass `aria-label` too. */
  icon?: IconName
}

/** One segment. Its words are the radio's name. */
function SegmentedToggleItem({ className, value, icon, children, ...props }: SegmentedToggleItemProps) {
  const { size, shape } = React.useContext(LookContext)
  return (
    <RadioPrimitive.Root
      data-slot="segmented-toggle-item"
      value={value}
      className={cn(
        "type-ui hit-area relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3 whitespace-nowrap text-text-secondary select-none",
        "transition-[color,background-color,box-shadow] duration-(--motion-fast) ease-(--motion-ease)",
        size === "sm" ? "h-6 px-2.5" : "h-control-s",
        shape === "soft" && "rounded-sm",
        "not-data-checked:hover:text-text-body focus-visible:z-10 data-disabled:pointer-events-none data-disabled:opacity-50",
        "data-checked:type-ui-emphasis data-checked:bg-surface-popover data-checked:text-text-body data-checked:rule-box",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {icon ? <Icon name={icon} size="sm" /> : null}
      {children}
    </RadioPrimitive.Root>
  )
}

export { SegmentedToggle, SegmentedToggleItem }
