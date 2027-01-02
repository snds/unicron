// Owned component (not generated): a list's rows grouped under one header that folds them away (the Needs-you list).
// Promoted from: Seeded in snds/unicron (Unicron visual QA vs Macro, v2 "Needs-you list anatomy", Sean 2026-12-10; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"

import { spokenName } from "../../lib/spoken-name"
import { cn } from "../../lib/utils"
import { Icon } from "../icon"
import { StatusOrb, statusOrbCopy, type StatusOrbState } from "./status-orb"

export type ListGroupProps = Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> & {
  /** The group's words ("Needs you"). Defaults to the state's own word when `state` is given. */
  label?: React.ReactNode
  /** The Status Mark every row in the group shares, drawn once in the header. */
  state?: StatusOrbState
  /** How many rows the group holds, in neutral ink after the label. Its colour never carries urgency: the mark does. */
  count?: number
  /** Open at first. Default true. */
  defaultOpen?: boolean
  /** Controlled open state, with `onOpenChange`. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The header's heading level. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** The rows: `ListRow`s (or anything list-like). */
  children?: React.ReactNode
}

/**
 * ListGroup: rows grouped under one header (Unicron visual QA, the Needs-you list). The header is a
 * 32 tall band on the 5% wash: a chevron, the group's Status Mark, its label and a neutral count. It
 * is a heading holding one button that folds the rows away. The rows keep their own state mark,
 * which stays when a row is selected, so a row never depends on its group to say what it is.
 *
 * Order a list of groups by what the person must do first: Needs you, Failed, Working, Queued, Done.
 */
function ListGroup({
  label,
  state,
  count,
  defaultOpen = true,
  open,
  onOpenChange,
  headingLevel = 3,
  className,
  children,
  ...props
}: ListGroupProps) {
  const words = label ?? (state ? statusOrbCopy[state] : undefined)
  return (
    <CollapsiblePrimitive.Root
      data-slot="list-group"
      data-state={state}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      render={<section />}
      className={cn("flex flex-col gap-1", className)}
      {...props}
    >
      <div role="heading" aria-level={headingLevel} data-slot="list-group-heading">
        <CollapsiblePrimitive.Trigger
          data-slot="list-group-header"
          aria-label={count === undefined ? undefined : spokenName(words, String(count))}
          className="flex h-8 w-full items-center gap-2 rounded-md bg-surface-quiet px-2 text-left transition-colors duration-(--motion-fast) select-none hover:bg-surface-quiet-strong"
        >
          <Icon
            name="chevron--down"
            size="sm"
            aria-hidden="true"
            className="shrink-0 text-text-label transition-transform duration-(--motion-fast) -rotate-90 in-data-panel-open:rotate-0 motion-reduce:transition-none"
          />
          {state ? <StatusOrb state={state} size="xs" tooltip={false} aria-hidden="true" /> : null}
          <span data-slot="list-group-label" className="min-w-0 truncate type-ui-emphasis text-text-body">
            {words}
          </span>
          {/* Never drawn: it keeps the label and its count two words. */}
          {count !== undefined ? " " : null}
          {count !== undefined ? (
            <span data-slot="list-group-count" className="shrink-0 type-ui text-text-label tabular-nums">
              {count}
            </span>
          ) : null}
        </CollapsiblePrimitive.Trigger>
      </div>
      <CollapsiblePrimitive.Panel data-slot="list-group-rows" className="motion-collapse flex flex-col">
        {children}
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  )
}

export { ListGroup }
