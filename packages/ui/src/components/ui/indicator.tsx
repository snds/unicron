// Promoted from: hand-raised from the Mercury review (none)
// Promoted from: Seeded in snds/unicron (2026-11 design direction: square marks, unread in ink, attention in the purple, counts as decisions §13 writes them; contract 5.1; no app PR, no DSA record)
import * as React from "react"

import { SpokenWords, spokenName } from "../../lib/spoken-name"
import { cn } from "../../lib/utils"
import { formatCount } from "../../lib/format"

/**
 * Where the person is wanted, on a nav item, a row, or a control (Button, IconButton,
 * ToggleGroupItem). `attention`: something waits on them (a
 * question, an approval). `unread`: something new. Count only what the person can reach from here.
 */
export interface Indicator {
  kind: "attention" | "unread"
  count?: number
  /** What a screen reader hears when the kind's own words don't fit ("update ready"). */
  said?: string
  /**
   * How serious the new thing is, for a mark that stands for a mixed list (a notifications bell).
   * It colours an `unread` mark: `default` the count blue, `concerning` the yellow, `urgent` the red
   * (Count Badge's names). Colour is never the only sign: put what it means in the words.
   */
  severity?: IndicatorSeverity
}

export type IndicatorSeverity = "default" | "concerning" | "urgent"

/** One indicator, or both kinds. Attention wins what's drawn; both are said. */
export type IndicatorProp = Indicator | readonly Indicator[]

/** The words a screen reader hears. Hosts pass only the kind and the count. */
export const indicatorCopy = {
  attention: (count?: number) => (count ? `${count} waiting for you` : "Waiting for you"),
  unread: (count?: number) => (count ? `${count} unread` : "Unread"),
}

/** Normalised, attention first; empty when nothing is wanted (a count of 0 is nothing). */
export function indicatorsOf(indicator: IndicatorProp | undefined): Indicator[] {
  if (!indicator) return []
  const list = (Array.isArray(indicator) ? indicator : [indicator]) as Indicator[]
  return list
    .filter((i) => i.count === undefined || i.count > 0)
    .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "attention" ? -1 : 1))
}

/** "Conversations, 2 waiting for you, 5 unread": what's said, attention first. */
export function indicatorLabel(indicator: IndicatorProp | undefined): string {
  return indicatorsOf(indicator)
    .map((i) => i.said ?? indicatorCopy[i.kind](i.count))
    .join(", ")
}

/**
 * A count as the four apps write it on a mark at an icon's corner (cross-app decisions §13):
 * a plain number ("7", "14"), capped at "99+" (2.0: no zero padding).
 */
export function indicatorCount(count: number): string {
  return formatCount(count, { cap: true })
}

/**
 * What a control needs to carry an indicator: the mark in its top-right corner, and the words in its
 * name ("Tasks, 2 waiting for you"). With an `aria-label`, or `children` whose words are known, they
 * join it; otherwise they ride in an sr-only span after the control's own text. Null when nothing is wanted.
 */
export function indicatorOnControl(indicator: IndicatorProp | undefined, ariaLabel?: string, children?: React.ReactNode) {
  const said = indicatorLabel(indicator)
  if (!said) return null
  const label = ariaLabel ? `${ariaLabel}, ${said}` : spokenName(children, said)
  return {
    mark: <IndicatorMark indicator={indicator} data-placement="corner" className="absolute top-1 right-1" />,
    label,
    words: label ? null : <SpokenWords>{said}</SpokenWords>,
  }
}

/**
 * The mark itself, drawn from @unicron/ui's styles by `data-kind` and `data-shape`. `dot` is a
 * round dot at the top right of what it marks: unread is 6px in the count blue, attention the
 * needs-you purple. `badge` is the count on the same two fills, in
 * mono (a dot when there's no count). Its words are said by the host (`indicatorLabel`), so the
 * mark is hidden from screen readers.
 */
export function IndicatorMark({
  indicator,
  shape = "dot",
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & { indicator: IndicatorProp | undefined; shape?: "dot" | "badge" }) {
  const [top] = indicatorsOf(indicator)
  if (!top) return null
  const badge = shape === "badge" && top.count !== undefined
  return (
    <span
      data-slot="indicator"
      data-kind={top.kind}
      data-shape={badge ? "badge" : "dot"}
      data-severity={top.kind === "unread" && top.severity && top.severity !== "default" ? top.severity : undefined}
      aria-hidden
      className={cn(
        badge && "[font-family:var(--type-overline-family)]",
        className
      )}
      {...props}
    >
      {badge ? indicatorCount(top.count!) : null}
    </span>
  )
}
