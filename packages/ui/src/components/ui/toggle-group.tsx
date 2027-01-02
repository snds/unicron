// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: Seeded in snds/unicron (2026-11 design direction: pressed is inverted ink; a joined outline group draws one hairline box with rules between, never a double edge; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

import { indicatorOnControl, type IndicatorProp } from "./indicator"
import { toggleVariants } from "./toggle"

// The outer ends of a joined bar: round, or the soft corner of the items' size (6, and 8 from 40 tall).
const ENDS = {
  round: "group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-full group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-full group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-full group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-full",
  sm: "group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-sm group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-sm group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-sm group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-sm",
  md: "group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-md",
}
type Look = VariantProps<typeof toggleVariants>
const cornerOf = (shape: Look["shape"], size: Look["size"]): keyof typeof ENDS => (shape !== "soft" ? "round" : size === "sm" ? "sm" : "md")

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  variant,
  size,
  shape,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-shape={shape ?? undefined}
      data-spacing={spacing}
      data-orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-full data-vertical:flex-col data-vertical:items-stretch",
        // Joined outline items: the group draws the one hairline box, the items a rule between them.
        "data-[spacing=0]:data-[variant=outline]:rule-box",
        shape === "soft" && (size === "sm" ? "rounded-sm" : "rounded-md"),
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, shape, spacing, orientation }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

/** `indicator` marks the item when something behind it wants the person: a dot in its corner, and the words in its name. */
function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  shape = "default",
  indicator,
  "aria-label": ariaLabel,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants> & { indicator?: IndicatorProp }) {
  const context = React.useContext(ToggleGroupContext)
  const on = indicatorOnControl(indicator, ariaLabel, children)
  const look = context.variant || variant
  const shapeHere = context.shape || shape
  const corner = cornerOf(shapeHere, context.size || size)
  // Joined outline items draw no box of their own: the group draws it, and each item after the
  // first a rule on its leading side. Two boxes side by side would draw a 2px seam.
  const joinedOutline = context.spacing === 0 && look === "outline"

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={look}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        // Colour only: an item of a joined bar never moves out of line with its neighbours.
        "shrink-0 transition-[color,background-color,box-shadow] focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:rounded-none",
        ENDS[corner],
        toggleVariants({
          variant: joinedOutline ? "default" : look,
          size: context.size || size,
          shape: shapeHere,
        }),
        joinedOutline && "group-data-horizontal/toggle-group:not-first:rule-l group-data-vertical/toggle-group:not-first:rule-t",
        on && "relative",
        className
      )}
      aria-label={on?.label ?? ariaLabel}
      {...props}
    >
      {children}
      {on ? " " : null}
      {on?.mark}
      {on?.words}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }
