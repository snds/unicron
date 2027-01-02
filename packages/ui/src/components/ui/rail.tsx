// Owned component (not generated): the collapsed rail (an icon over a count), and the one mark every navigation item carries.
// Promoted from: Seeded in snds/unicron (2026-11 design direction, Figma 259:32500; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { cva } from "class-variance-authority"

import { cn } from "../../lib/utils"
import { formatCount } from "../../lib/format"
import { Icon, type IconName } from "../icon"
import { Kbd } from "./kbd"
import { StatusOrb, statusOrbCopy, type StatusOrbState } from "./status-orb"
import { Tooltip, TooltipContent } from "./tooltip"

/* ── The mark ────────────────────────────────────────────────────────────────────────────────── */

/** `neutral`: a plain fact. `needs-you`: something there waits on the person (the purple). */
export type NavMarkTone = "neutral" | "needs-you"

/** How serious the newest things behind a square mark are, in Count Badge's colours: blue, yellow, red. */
export type NavMarkSeverity = "default" | "concerning" | "urgent"

/**
 * What a navigation item says about its place, beside its name. One shape for `TabBarItem`,
 * `TopTab`, `RailItem`, `NavItem` and `FloatButton`:
 *
 * - a number, or `{ count }`: how many (unread, items, waiting). Drawn as cross-app decisions §13
 *   writes counts: `7`, `12`, `248`, `1,204`; at an icon's corner `7`, stopping at `99+`.
 * - `{ square: true, label }`: something with no number (an update is ready). `label` says what.
 *   `severity` colours it by the worst thing behind it (a notifications bell), in place of `tone`.
 * - `{ keys }`: the key that reaches the place ("/" on Search, contract 5.1c C2), drawn as a `Kbd`
 *   after a label, or in the host's tooltip where the mark would sit on an icon. It is said through
 *   `aria-keyshortcuts` (`shortcut`, when the drawn keys are not the ARIA form: "⌘K" is "Meta+K"),
 *   not in the name, so the name stays the visible label a voice user says.
 *
 * - `{ state, label? }` (2.26): what the place is doing, as one mark in the trailing slot: a Status
 *   Mark (`StatusOrb`: needs you, working, failed …) or `"unread"`, a blue dot. A recent chat or
 *   task shows its worst state here (needs you, then failed, then working, then unread); the host
 *   picks which one.
 *
 * The words join the item's accessible name ("Inbox, 12 unread"): `label` when given, otherwise
 * the number, or "{n} waiting on you" in the needs-you tone. A count of 0 draws nothing.
 */
export type NavMarkProp =
  | number
  | { count: number; tone?: NavMarkTone; label?: string }
  | { square: true; tone?: NavMarkTone; severity?: NavMarkSeverity; label: string }
  | { keys: string; shortcut?: string; label?: string }
  | { state: NavMarkState; label?: string }

/** A state a place can show in its trailing slot: a Status Mark state, or unread (a blue dot). */
export type NavMarkState = StatusOrbState | "unread"

/** A mark, read once: what to draw and what to say. */
export interface NavMarkResolved {
  kind: "count" | "square" | "keys" | "state"
  /** The state, for a state mark. */
  state?: NavMarkState
  tone: NavMarkTone
  /** The severity, for a square that has one. */
  severity?: NavMarkSeverity
  /** The number, for a count. */
  count?: number
  /** The keys, for a key hint, as drawn. */
  keys?: string
  /** The same keys in `aria-keyshortcuts` form. */
  shortcut?: string
  /** What joins the item's name; empty for a key hint, which rides in `aria-keyshortcuts`. */
  words: string
}

/**
 * A count the way cross-app decisions §13 writes one: a plain number (`7`, `12`, `248`), a comma
 * from 1,000 (`1,204`). `cap` is for a mark at an icon's corner: a plain number (`7`), stopping at `99+`.
 */
export function formatNavCount(count: number, { cap = false }: { cap?: boolean } = {}): string {
  return formatCount(count, { cap })
}

/** Reads a mark prop. Null when there is nothing to draw (no mark, or a count of 0). */
export function resolveNavMark(mark: NavMarkProp | undefined | null): NavMarkResolved | null {
  if (mark === undefined || mark === null) return null
  if (typeof mark === "number") return resolveNavMark({ count: mark })
  if ("keys" in mark) {
    if (!mark.keys) return null
    return { kind: "keys", tone: "neutral", keys: mark.keys, shortcut: mark.shortcut ?? mark.keys, words: mark.label ?? "" }
  }
  if ("state" in mark) {
    const words = mark.label ?? (mark.state === "unread" ? "unread" : statusOrbCopy[mark.state].toLowerCase())
    return { kind: "state", tone: mark.state === "needs-you" ? "needs-you" : "neutral", state: mark.state, words }
  }
  if ("square" in mark) {
    return { kind: "square", tone: mark.tone ?? "neutral", severity: mark.severity, words: mark.label }
  }
  const n = Math.max(0, Math.floor(mark.count))
  if (n === 0) return null
  const tone = mark.tone ?? "neutral"
  const said = n.toLocaleString("en-US")
  return { kind: "count", tone, count: n, words: mark.label ?? (tone === "needs-you" ? `${said} waiting on you` : said) }
}

/** "Inbox, 12 unread": an item's name with its mark's words, and any words of its own after. */
export function nameWithMark(label: string, mark: NavMarkResolved | null, ...more: (string | false | null | undefined)[]): string {
  return [label, mark?.words, ...more].filter(Boolean).join(", ")
}

/**
 * What a host puts in `aria-keyshortcuts`: the mark's keys (a key hint), then any of the host's own
 * (a float button's long press). Undefined when there are none.
 */
export function markKeyShortcuts(mark: NavMarkResolved | null, ...more: (string | false | null | undefined)[]): string | undefined {
  const keys = [mark?.kind === "keys" ? mark.shortcut : undefined, ...more].filter(Boolean).join(" ")
  return keys || undefined
}

/**
 * A key hint in a host's tooltip: where the mark would sit on an icon (a float button, a rail item,
 * a tab), the keys show beside the name in the tooltip instead. Nothing for any other mark.
 */
export function NavMarkTooltipKeys({ mark }: { mark: NavMarkResolved | null }) {
  if (mark?.kind !== "keys") return null
  return <Kbd data-slot="nav-mark-keys">{mark.keys}</Kbd>
}

/** Where a host draws its mark. */
export type NavMarkPlacement = "inline" | "corner" | "below"

const SQUARE = {
  // An ink square: the strongest neutral there is, so a quiet "something new" still shows.
  neutral: "bg-foreground",
  // The purple at step 11, the step for a small mark: it shows on both grounds without an edge.
  "needs-you": "bg-needs-you-text",
} as const

const SEVERITY = {
  default: "bg-secondary-live",
  // The yellow itself, with an edge on stone, where yellow alone does not show.
  concerning: "bg-severity-concerning-fill outline-solid outline-(length:--stroke-rule) outline-(color:--c-indicator-concerning-edge)",
  urgent: "bg-critical-text",
} as const

/**
 * The mark itself, hidden from assistive tech: its words are in the host's name. The host passes
 * `className` for a count's ink (the overline and folio roles carry a default ink of their own, so
 * the colour has to sit on the same element).
 *
 * - `inline`: after a label, in the folio role (`NavItem`, `TopTab`).
 * - `corner`: at an icon's top right, an overline-high count (`TabBarItem`, `FloatButton`).
 * - `below`: a rail item's (`RailItem`, a collapsed `NavItem`). A count is a circle on the icon's
 *   top right, wider only for `99+`; a state or a dot sits under the icon.
 */
// Written out whole, so Tailwind sees each class.
const COUNT_TYPE = { folio: "type-folio", overline: "type-overline", caption: "type-caption" } as const

export function NavMark({
  mark,
  placement,
  type,
  className,
}: {
  mark: NavMarkResolved | null
  placement: NavMarkPlacement
  /** The type role of a count: folio inline, overline on an icon. A Pill Tab's count is caption (2.0). */
  type?: "folio" | "overline" | "caption"
  className?: string
}) {
  if (!mark) return null
  if (mark.kind === "keys") {
    // On an icon there is no room for a key: the host's tooltip shows it (NavMarkTooltipKeys).
    if (placement !== "inline") return null
    return (
      <Kbd data-kind="keys" aria-hidden="true">
        {mark.keys}
      </Kbd>
    )
  }
  if (mark.kind === "state") {
    const where = placement === "corner" ? "absolute top-0 right-0" : undefined
    if (mark.state === "unread") {
      // Unread: the blue dot every app's list uses (step 11, the step for a small mark), 8 across.
      return <span data-slot="nav-mark" data-kind="state" data-state="unread" aria-hidden="true" className={cn("inline-block size-2 shrink-0 rounded-full bg-secondary-live", where)} />
    }
    // The Status Mark itself, 12 across, so a sidebar row and a list row show a state the same way.
    return (
      // The host's ink (a count's) is not passed: the mark keeps its own colours (the purple for needs you).
      <StatusOrb data-kind="state" aria-hidden="true" state={mark.state ?? "idle"} size="xs" tooltip={false} className={where} />
    )
  }
  if (mark.kind === "square") {
    return (
      <span
        data-slot="nav-mark"
        data-kind="square"
        data-tone={mark.tone}
        data-severity={mark.severity}
        aria-hidden="true"
        className={cn(
          // A dot (Sean, 2026-11-30: everything is rounded now). At a corner it wears a ring of the ground, so it
          // stands out on a photo or a filled button as well as on the plain ground.
          "inline-block size-(--c-nav-mark-square) shrink-0 rounded-full",
          mark.severity ? SEVERITY[mark.severity] : SQUARE[mark.tone],
          placement === "corner" && "absolute top-0 right-0 ring-(length:--stroke-emphasis) ring-surface-ground",
          className
        )}
      />
    )
  }
  const needsYou = mark.tone === "needs-you"
  const text = formatNavCount(mark.count ?? 0, { cap: placement !== "inline" })
  if (placement !== "inline") {
    return (
      <span
        data-slot="nav-mark"
        data-kind="count"
        data-tone={mark.tone}
        aria-hidden="true"
        className={cn(
          "type-overline absolute inline-flex items-center justify-center rounded-full ring-(length:--stroke-emphasis)",
          placement === "corner"
            ? // One overline line high, the digits set tight: a count, not a badge with its own box rules.
              "-top-2 left-3 h-(--c-nav-mark-badge-height) min-w-(--c-nav-mark-badge-height) px-1 ring-surface-ground"
            : // Placed from the item's centre, where the icon is; 18 across, so two digits still sit in a
              // circle. Its ring is the ground the sidebar says it has, or the page's.
              cn("start-[calc(50%+--spacing(0.5))] top-[calc(50%-(--spacing(4.75)))] h-4.5 min-w-4.5 ring-[var(--nav-ground,var(--surface-ground))]", text.length > 2 && "px-1"),
          // Inverted ink, as a current float button is; the purple when it waits on the person.
          needsYou ? "bg-needs-you-fill text-needs-you-on-fill" : "bg-foreground text-background",
          // A rail item's own ink is for a mark with no fill, so only a corner takes the host's.
          placement === "corner" && className
        )}
      >
        {text}
      </span>
    )
  }
  return (
    <span
      data-slot="nav-mark"
      data-kind="count"
      data-tone={mark.tone}
      aria-hidden="true"
      className={cn(
        COUNT_TYPE[type ?? "folio"],
        "shrink-0",
        // Waiting on the person: the purple behind the number, its own ink on it (any ink the host passed gives way).
        needsYou ? "rounded-full bg-needs-you-fill px-1.5 text-needs-you-on-fill" : className
      )}
    >
      {text}
    </span>
  )
}

/* ── Roving focus, shared by the bars ────────────────────────────────────────────────────────── */

/**
 * The next item for an arrow key along an orientation, wrapping at the ends; Home and End jump.
 * Undefined for any other key. `items` are in document order.
 */
export function rovingTarget<T extends HTMLElement>(
  items: readonly T[],
  current: T | null,
  key: string,
  orientation: "horizontal" | "vertical"
): T | undefined {
  if (items.length === 0) return undefined
  const next = orientation === "vertical" ? "ArrowDown" : "ArrowRight"
  const prev = orientation === "vertical" ? "ArrowUp" : "ArrowLeft"
  const at = current ? items.indexOf(current) : -1
  if (key === "Home") return items[0]
  if (key === "End") return items[items.length - 1]
  if (key === next) return items[(at + 1 + items.length) % items.length]
  if (key === prev) return items[(at - 1 + items.length) % items.length]
  return undefined
}

/* ── Rail ────────────────────────────────────────────────────────────────────────────────────── */

export type RailItemState = "default" | "active" | "live"

const RailContext = React.createContext<{ tooltipSide: "left" | "right" }>({ tooltipSide: "left" })

/**
 * The collapsed form of a panel or a sidebar: a column of `RailItem`s, 8px apart. It is a toolbar,
 * so it is one stop in the tab order and the arrow keys move along it (Home, End). Needs an
 * `aria-label`. `edge` is the side of the screen it sits on, so the items' tooltips open away from
 * it: `right` (Warpcore's context panel, the default) or `left` (a sidebar).
 */
function Rail({
  edge = "right",
  className,
  onKeyDown,
  children,
  ...props
}: React.ComponentProps<"div"> & { edge?: "left" | "right" }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const context = React.useMemo(() => ({ tooltipSide: edge === "right" ? ("left" as const) : ("right" as const) }), [edge])

  // One stop in the tab order: the active item, or the first. Kept true after every render.
  React.useLayoutEffect(() => {
    const items = railItems(ref.current)
    if (items.length === 0) return
    const focused = items.find((el) => el === document.activeElement)
    const stop = focused ?? items.find((el) => el.dataset.state === "active") ?? items[0]
    for (const el of items) el.tabIndex = el === stop ? 0 : -1
  })

  return (
    <RailContext.Provider value={context}>
      <div
        ref={ref}
        data-slot="rail"
        role="toolbar"
        aria-orientation="vertical"
        className={cn("flex w-(--c-rail-item-width) shrink-0 flex-col items-center gap-2", className)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          const items = railItems(ref.current)
          const target = rovingTarget(items, document.activeElement as HTMLElement | null, event.key, "vertical")
          if (!target) return
          event.preventDefault()
          for (const el of items) el.tabIndex = el === target ? 0 : -1
          target.focus()
        }}
        {...props}
      >
        {children}
      </div>
    </RailContext.Provider>
  )
}

function railItems(root: HTMLElement | null): HTMLElement[] {
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>('[data-slot="rail-item"]:not([disabled])'))
}

/**
 * A rail item's classes, for something drawn as one (NavItem in a collapsed NavSection). Figma
 * 259:32500: 48 × 56, the icon in the middle with its count on its top right, on the 2px corner.
 * `active` is the soft primary tile with the icon in primary text; `live` puts the icon in the live ink.
 * Hover and pressed are the contract's washes (§6).
 */
const railItemCva = cva(
  "group/rail-item relative inline-flex h-(--c-rail-item-height) w-(--c-rail-item-width) shrink-0 flex-col items-center justify-center gap-1 rounded-sm select-none transition-[color,background-color] duration-(--motion-fast) ease-(--motion-ease) hover:bg-surface-hover active:bg-surface-selected disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      state: {
        default: "text-foreground",
        active: "bg-primary-soft text-primary-text hover:bg-primary-soft active:bg-primary-soft",
        live: "text-secondary-live",
      },
    },
    defaultVariants: { state: "default" },
  }
)

/** Merged, so the active tile's own hover and pressed fills replace the washes. */
function railItemVariants({ state = "default", className }: { state?: RailItemState | null; className?: string } = {}): string {
  return cn(railItemCva({ state }), className)
}

export type RailItemProps = Omit<TooltipPrimitive.Trigger.Props, "children" | "render" | "className"> & {
  /** The place or panel it stands for. Its accessible name and its tooltip. */
  label: string
  icon: IconName
  /**
   * `default`; `active`: the panel or place showing (says `aria-current`, `true` unless you pass
   * `aria-current="page"`); `live`: something there is running now (Figma calls it Alert).
   */
  state?: RailItemState
  /** The count on the icon, or a square under it, in the mark API every navigation item shares. */
  mark?: NavMarkProp
  /** Shorthand for `mark={count}`. */
  count?: number
  /** Words for the live state, joined to the name. Default "live". */
  liveLabel?: string
  className?: string
}

/**
 * RailItem: an icon with its count on it, 48 × 56. A button with a name; the label shows as a tooltip,
 * away from the screen's edge. Inside a `Rail` the arrow keys move between items.
 */
function RailItem({
  label,
  icon,
  state = "default",
  mark,
  count,
  liveLabel = "live",
  className,
  "aria-current": ariaCurrent,
  ...props
}: RailItemProps) {
  const { tooltipSide } = React.useContext(RailContext)
  const resolved = resolveNavMark(mark ?? count)
  const name = nameWithMark(label, resolved, state === "live" && liveLabel)
  return (
    <Tooltip>
      <TooltipPrimitive.Trigger
        render={<ButtonPrimitive />}
        data-slot="rail-item"
        data-state={state}
        aria-label={name}
        aria-keyshortcuts={markKeyShortcuts(resolved)}
        aria-current={ariaCurrent ?? (state === "active" ? "true" : undefined)}
        className={railItemVariants({ state, className })}
        {...props}
      >
        <Icon name={icon} />
        <NavMark mark={resolved} placement="below" />
      </TooltipPrimitive.Trigger>
      <TooltipContent side={tooltipSide}>
        {label}
        <NavMarkTooltipKeys mark={resolved} />
      </TooltipContent>
    </Tooltip>
  )
}

export { Rail, RailItem, railItemVariants }
