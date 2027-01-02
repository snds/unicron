// Owned component (not generated): the row that narrows a list: a Filter button with how many are on, the filters on as removable tokens, and Clear.
// Promoted from: Seeded in snds/unicron (Unicron visual QA 2026-12-10, Sean: "treat filters as just that, filters instead of chips"; no app PR, no DSA record)
"use client"

import * as React from "react"

import type { ControlShape } from "../../lib/control-shape"
import { SpokenWords, spokenName } from "../../lib/spoken-name"
import { cn } from "../../lib/utils"
import { Icon } from "../icon"
import { Button } from "./button"
import { CountBadge } from "./count-badge"

export type FilterBarProps = React.ComponentProps<"div"> & {
  /** What the filters narrow, for the group's name ("Tasks"): read as "Filters for Tasks". */
  label?: string
}

/**
 * FilterBar: the row over a list that narrows it. Lead with the view's own menus (a status menu,
 * "Open ▾", as a ghost `Button` with a chevron in a `DropdownMenu`) and a `FilterButton`; then a
 * `FilterToken` for each filter that is on; then `FilterClear` once any is on. A filter is never a
 * segment: changing how the list is drawn is a `SegmentedToggle`.
 *
 * It wraps on a narrow screen; the tokens follow the buttons.
 */
function FilterBar({ label, className, children, ...props }: FilterBarProps) {
  return (
    <div
      data-slot="filter-bar"
      role="group"
      aria-label={label ? `Filters for ${label}` : "Filters"}
      className={cn("flex min-w-0 flex-wrap items-center gap-2", className)}
      {...props}
    >
      {children}
    </div>
  )
}

export type FilterButtonProps = Omit<React.ComponentProps<typeof Button>, "variant" | "size" | "children"> & {
  /** How many filters are on. Over 0 it shows as a count after the word, and joins the name ("Filter, 2 on"). */
  count?: number
  /** The word. Default "Filter". */
  children?: React.ReactNode
}

/**
 * FilterButton: opens the filters (as the `render` of a `PopoverTrigger` or `DropdownMenuTrigger`).
 * A ghost button, the `filter` glyph, the word, and how many are on as a neutral count.
 */
function FilterButton({ count = 0, children = "Filter", className, ...props }: FilterButtonProps) {
  const on = count > 0
  const name = on ? spokenName(children, `${count} on`) : undefined
  return (
    <Button aria-label={name} data-slot="filter-button" data-on={on || undefined} variant="ghost" size="sm" className={cn("gap-1.5", className)} {...props}>
      <Icon name="filter" size="sm" />
      {children}
      {on ? (
        <>
          {" "}
          <CountBadge data-slot="filter-button-count" aria-hidden="true" count={count} severity="minor" />
          {name ? null : <SpokenWords>{`${count} on`}</SpokenWords>}
        </>
      ) : null}
    </Button>
  )
}

export type FilterTokenProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** What is filtered on, when the value alone would not say ("Project"). Drawn in the label ink. */
  field?: string
  /** The value the list is narrowed to ("Lockdown"). */
  children: React.ReactNode
  /** Takes the filter off. Without it the token cannot be removed (a filter the view always has). */
  onRemove?: () => void
  /** The remove button's name. Default "Remove <field> <value>" from the words. */
  removeLabel?: string
  /** The corner: fully round, or `soft` (6px, the remove button 4 inside it). */
  shape?: ControlShape
}

/**
 * FilterToken: one filter that is on. A round 24-tall token on the 5% wash (no line), `ui` in body
 * ink, the field before it in the label ink, and a small remove button at its end.
 */
function FilterToken({ field, children, onRemove, removeLabel, shape = "default", className, ...props }: FilterTokenProps) {
  const words = [field, typeof children === "string" ? children : null].filter(Boolean).join(" ")
  return (
    <span
      data-slot="filter-token"
      data-shape={shape}
      className={cn(
        "type-ui inline-flex h-6 max-w-full min-w-0 shrink-0 items-center gap-1 rounded-full bg-surface-quiet ps-2.5 text-text-body",
        onRemove ? "pe-0.5" : "pe-2.5",
        shape === "soft" && "rounded-sm",
        className
      )}
      {...props}
    >
      {field ? (
        <span data-slot="filter-token-field" className="text-text-label">
          {field}
        </span>
      ) : null}
      <span data-slot="filter-token-value" className="min-w-0 truncate">
        {children}
      </span>
      {onRemove ? (
        <button
          type="button"
          data-slot="filter-token-remove"
          aria-label={removeLabel ?? `Remove ${words || "filter"}`}
          onClick={onRemove}
          className={cn(
            "hit-area inline-flex size-5 shrink-0 items-center justify-center rounded-full text-text-label transition-colors duration-(--motion-fast) hover:bg-surface-quiet-strong hover:text-text-body",
            shape === "soft" && "rounded-xs"
          )}
        >
          <Icon name="close" size="sm" />
        </button>
      ) : null}
    </span>
  )
}

/** FilterClear: takes every filter off. Show it only while one is on. */
function FilterClear({ children = "Clear", className, ...props }: Omit<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <Button data-slot="filter-clear" variant="ghost-muted" size="sm" className={className} {...props}>
      {children}
    </Button>
  )
}

export { FilterBar, FilterButton, FilterToken, FilterClear }
