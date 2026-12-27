// Owned component (not generated): how much of a limit is left, as a small ring in a chip or a short bar for each of several.
// Promoted from: Seeded in snds/unicron (Warpcore's Spending and budget chip canvas, 2026-12-26; no app PR, no DSA record)
"use client"

import * as React from "react"

import { cn } from "../../lib/utils"

/** How close to the limit. `ok`: plenty. `low`: say so. `out`: nearly out, or used up. */
export type LeftLevel = "ok" | "low" | "out"

/** At this percent left or under, a meter is `low`, then `out`, unless its owner says otherwise. */
export const leftLevels = { low: 20, out: 5 } as const

export function leftLevel(percent: number): LeftLevel {
  return percent <= leftLevels.out ? "out" : percent <= leftLevels.low ? "low" : "ok"
}

const clamp = (percent: number) => Math.min(100, Math.max(0, percent))

const FILL: Record<LeftLevel, string> = {
  ok: "text-(--c-left-meter-ok)",
  low: "text-(--c-left-meter-low)",
  out: "text-(--c-left-meter-out)",
}

export interface LeftRingProps extends Omit<React.ComponentProps<"svg">, "children"> {
  /** What is left, 0 to 100. Never what is used. */
  percent: number
  /** The owner's own warning, when it has one. Default: from `leftLevels`. */
  level?: LeftLevel
  /** Its words. Default "61% left"; `null` where the words stand beside it. */
  label?: string | null
}

const R = 6
const AROUND = 2 * Math.PI * R

/** LeftRing: 16px, for a chip or a line. Full is all left, empty is none. */
function LeftRing({ percent, level = leftLevel(percent), label, className, ...props }: LeftRingProps) {
  const left = clamp(percent)
  const words = label === undefined ? `${Math.round(left)}% left` : label
  return (
    <svg
      data-slot="left-ring"
      data-level={level}
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      strokeWidth="2.4"
      role={words ? "img" : undefined}
      aria-label={words ?? undefined}
      aria-hidden={words ? undefined : true}
      className={cn("shrink-0", FILL[level], className)}
      {...props}
    >
      <circle data-part="track" cx="8" cy="8" r={R} />
      {left > 0 ? <circle data-part="left" cx="8" cy="8" r={R} stroke="currentColor" strokeLinecap="round" strokeDasharray={`${(AROUND * left) / 100} ${AROUND}`} transform="rotate(-90 8 8)" /> : null}
    </svg>
  )
}

export interface LeftBarProps extends Omit<React.ComponentProps<"span">, "children"> {
  percent: number
  level?: LeftLevel
  /** A mark across the bar where something stops ("stops at 10%"). Say it in words too. */
  stopAt?: number
  /** Its words. Default "61% left"; `null` where the words stand beside it. */
  label?: string | null
}

/** LeftBar: 4px tall, as wide as its place. */
function LeftBar({ percent, level = leftLevel(percent), stopAt, label, className, ...props }: LeftBarProps) {
  const left = clamp(percent)
  const words = label === undefined ? `${Math.round(left)}% left` : label
  return (
    <span
      data-slot="left-bar"
      data-level={level}
      role={words ? "img" : undefined}
      aria-label={words ?? undefined}
      aria-hidden={words ? undefined : true}
      className={cn("relative block h-1 min-w-0 flex-1", FILL[level], className)}
      {...props}
    >
      <span data-part="track" className="block h-1 overflow-hidden rounded-xs">
        {/* What is left is data, not a design value: a share of the bar. */}
        <span data-part="left" className="block h-1 rounded-xs bg-current" style={{ width: `${left}%` }} />
      </span>
      {stopAt === undefined ? null : (
        <span data-part="stop" className="absolute top-1/2 h-(--c-progress-tick-height) w-(--stroke-emphasis) -translate-x-1/2 -translate-y-1/2 bg-text-body" style={{ left: `${clamp(stopAt)}%` }} />
      )}
    </span>
  )
}

export interface LeftBarsProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** One for each limit, in the order they are used. Leave out one that can't be read: no number, no bar. */
  items: readonly { id: string; name: string; percent: number; level?: LeftLevel }[]
}

/**
 * LeftBars: one short bar for each of several limits, side by side. There is no total, because percents
 * and dollars can't be added up. It is one image to assistive tech, with each name and its number.
 */
function LeftBars({ items, className, ...props }: LeftBarsProps) {
  if (items.length === 0) return null
  return (
    <span data-slot="left-bars" role="img" aria-label={items.map((i) => `${i.name}, ${Math.round(clamp(i.percent))}% left`).join("; ")} className={cn("flex h-4 w-21 items-center gap-1", className)} {...props}>
      {items.map((i) => (
        <LeftBar key={i.id} percent={i.percent} level={i.level} label={null} />
      ))}
    </span>
  )
}

export interface LeftMeterProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** What is left, in its own unit: "61% left, stops at 10%", "$3.80/$5". */
  value: React.ReactNode
  /** Without one there is no bar: no number, no bar. */
  percent?: number
  level?: LeftLevel
  stopAt?: number
  /** When it starts again, or when it was read: "Resets Monday, 9:00 AM". */
  caption?: React.ReactNode
}

/** LeftMeter: the words, the bar, and a caption, for a row's end or the top of a panel. As wide as its place. */
function LeftMeter({ value, percent, level, stopAt, caption, className, ...props }: LeftMeterProps) {
  return (
    <span data-slot="left-meter" className={cn("flex w-full min-w-0 flex-col gap-1.5 text-start whitespace-normal", className)} {...props}>
      <span data-slot="left-meter-value" className="type-ui text-text-body">
        {value}
      </span>
      {percent === undefined ? null : (
        <span className="flex">
          <LeftBar percent={percent} level={level} stopAt={stopAt} label={null} />
        </span>
      )}
      {caption ? (
        <span data-slot="left-meter-caption" className="type-caption text-text-secondary">
          {caption}
        </span>
      ) : null}
    </span>
  )
}

export { LeftRing, LeftBar, LeftBars, LeftMeter }
