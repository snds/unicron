// Owned component (not generated): a status said one way everywhere, a small mark and a word.
// Promoted from: Warpcore page review, 2026-11-28 ("Status in many styles": one style, a small dot and a word)
import * as React from "react"

import { cn } from "../../lib/utils"
import { StatusOrb, type StatusOrbState } from "./status-orb"

export type StatusLabelProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The mark's state, from the Status Mark's set. Purple (`needs-you`) only when something waits on the person. */
  state: StatusOrbState
  /** The word ("Connected", "Paused"). It is what a screen reader says; the mark is not said again. */
  children: React.ReactNode
}

/**
 * StatusLabel: the one way a status reads in a row, a header or a card. The 12px Status Mark, then the
 * word in the meta role. In place of a coloured pill, plain words in a colour, or a fill: a status is
 * never a button and never a block (Warpcore page review, 2026-11-28).
 */
function StatusLabel({ state, className, children, ...props }: StatusLabelProps) {
  return (
    <span data-slot="status-label" data-state={state} className={cn("inline-flex min-w-0 items-center gap-1.5 type-meta text-text-secondary", className)} {...props}>
      {/* The word says it; the mark is drawn only. */}
      <StatusOrb state={state} size="xs" tooltip={false} aria-hidden="true" />
      <span className="truncate">{children}</span>
    </span>
  )
}

export { StatusLabel }
