// Owned component (not generated): what a sidebar row's place is doing, as up to three overlapping dots and a pull request's mark.
// Promoted from: Seeded in snds/unicron (Warpcore's "Sidebar indicators" canvas, 2026-12-26; no app PR, no DSA record)
"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { BranchMark, branchMarkCopy, mostUrgentPullRequest, pullRequestOrder, type PullRequestState } from "./branch-mark"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/** What a dot can say. In the order they show: what needs you first. */
export type StatusDotKind = "needs-you" | "failed" | "working" | "scheduled" | "paused" | "new"

export const statusDotOrder: readonly StatusDotKind[] = ["needs-you", "failed", "working", "scheduled", "paused", "new"]

export const statusDotCopy: Record<StatusDotKind, string> = {
  "needs-you": "Needs you",
  failed: "Failed",
  working: "Working",
  scheduled: "Has an automation",
  paused: "Automation paused",
  new: "New reply",
}

export interface StatusStackItem {
  kind: StatusDotKind
  /** The tooltip's line for it ("2 questions for you", "Runs Monday, 8:40 AM"). Default: the kind's own words. */
  label?: string
}

export interface StatusStackPull {
  state: PullRequestState
  /** "Pull request 204: 2 checks failed". Default: the state's own words. */
  label?: string
}

/** Most dots a row draws. The tooltip lists the rest. */
export const STATUS_STACK_MAX = 3

/**
 * One dot. A strong fill says look at it, a pale one is good to know. The edge says the kind without
 * colour: solid stays, a gap turning is running, dashes are a schedule, a hole in the middle is broken.
 */
function StatusDot({ kind, className, ...props }: { kind: StatusDotKind } & Omit<React.ComponentProps<"svg">, "children">) {
  return (
    <svg data-slot="status-dot" data-kind={kind} viewBox="0 0 12 12" aria-hidden="true" focusable="false" className={cn("size-(--c-status-stack-size) shrink-0", className)} {...props}>
      {kind === "new" ? (
        <circle cx="6" cy="6" r="5.9" fill="currentColor" />
      ) : (
        <>
          <circle data-part="core" cx="6" cy="6" r={kind === "failed" ? 2.6 : 5.2} />
          <circle data-part="edge" cx="6" cy="6" r="5.1" fill="none" strokeWidth="1.7" />
        </>
      )}
    </svg>
  )
}

const byOrder = (a: StatusStackItem, b: StatusStackItem) => statusDotOrder.indexOf(a.kind) - statusDotOrder.indexOf(b.kind)

/** Everything the row says, in the order it is drawn: what joins a row's accessible name. */
export function statusStackWords({ items = [], pulls = [] }: Pick<StatusStackProps, "items" | "pulls">): string[] {
  return [
    ...[...pulls].sort((a, b) => pullRequestOrder.indexOf(a.state) - pullRequestOrder.indexOf(b.state)).map((p) => p.label ?? branchMarkCopy[p.state]),
    ...[...items].sort(byOrder).map((i) => i.label ?? statusDotCopy[i.kind]),
  ]
}

export interface StatusStackProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** What is going on there, one item per kind. Any order: it sorts them, draws three, and lists all in the tooltip. */
  items?: readonly StatusStackItem[]
  /** Its pull requests. The most urgent one is drawn, before the dots, never as a dot. */
  pulls?: readonly StatusStackPull[]
  /** A first line for the tooltip: the row's full name, when motion is off and it can't scroll. */
  title?: string
  /** `false` inside something that says these words itself. */
  tooltip?: boolean
}

/**
 * StatusStack: the end of a sidebar row. The pull request's mark says where the work is; the dots say
 * what is happening. They change on their own, so a row can show both. Pointing at it opens a tooltip
 * with one line for each, at once; it holds nothing that can be pressed.
 *
 * It is hidden from assistive tech, because its host joins `statusStackWords()` to its own name.
 */
function StatusStack({ items = [], pulls = [], title, tooltip = true, className, ...props }: StatusStackProps) {
  const pull = mostUrgentPullRequest(pulls)
  const sorted = [...items].sort(byOrder)
  const shown = sorted.slice(0, STATUS_STACK_MAX)
  if (!pull && shown.length === 0) return null
  const stack = (
    <span data-slot="status-stack" aria-hidden="true" className={cn("inline-flex shrink-0 items-center gap-1.5", className)} {...props}>
      {pull ? <BranchMark state={pull.state} label={null} /> : null}
      {shown.length ? (
        <span data-slot="status-stack-dots" className="isolate inline-flex items-center">
          {shown.map((item) => (
            <StatusDot key={item.kind} kind={item.kind} />
          ))}
        </span>
      ) : null}
    </span>
  )
  if (!tooltip) return stack
  return (
    <Tooltip>
      <TooltipTrigger render={stack} />
      <TooltipContent side="bottom" align="end">
        <StatusStackLines items={sorted} pulls={pulls} title={title} />
      </TooltipContent>
    </Tooltip>
  )
}

/** The tooltip's lines: a mark and its words, one for each. */
function StatusStackLines({ items = [], pulls = [], title }: Pick<StatusStackProps, "items" | "pulls" | "title">) {
  const sorted = [...pulls].sort((a, b) => pullRequestOrder.indexOf(a.state) - pullRequestOrder.indexOf(b.state))
  return (
    <span data-slot="status-stack-lines" className="[--stack-ground:var(--text-body)] flex min-w-0 flex-col gap-1">
      {title ? <span className="type-label">{title}</span> : null}
      {sorted.map((p, i) => (
        <span key={`${p.state}-${i}`} className="flex items-center gap-2">
          <BranchMark state={p.state} label={null} tone="inherit" />
          {p.label ?? branchMarkCopy[p.state]}
        </span>
      ))}
      {[...items].sort(byOrder).map((item) => (
        <span key={item.kind} className="flex items-center gap-2">
          <span className="inline-flex w-4 shrink-0 justify-center">
            <StatusDot kind={item.kind} />
          </span>
          {item.label ?? statusDotCopy[item.kind]}
        </span>
      ))}
    </span>
  )
}

export { StatusStack, StatusStackLines, StatusDot }
