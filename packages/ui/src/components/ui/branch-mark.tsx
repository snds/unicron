// Owned component (not generated): where a branch, or its pull request, stands: one trunk, with the state on its right.
// Promoted from: Seeded in snds/unicron (Warpcore's "Ask in a chat" canvas, 2026-12-26: one set of branch icons everywhere; no app PR, no DSA record)
"use client"

import * as React from "react"

import { cn } from "../../lib/utils"

/** Where a branch stands before it has a pull request. */
export type BranchState = "main" | "main-direct" | "branch" | "changed" | "unpushed" | "behind"
/** Where a pull request stands. */
export type PullRequestState = "conflict" | "failed" | "ready" | "checks" | "open" | "draft" | "merged" | "closed"
export type BranchMarkState = BranchState | PullRequestState

/** The words for each state: the accessible name, and the first words of a tooltip. */
export const branchMarkCopy: Record<BranchMarkState, string> = {
  main: "On main",
  "main-direct": "On main, and changes go straight to it",
  branch: "On its own branch",
  changed: "Has unsaved changes",
  unpushed: "Not on GitHub yet",
  behind: "Behind main",
  conflict: "Can’t merge yet",
  failed: "Checks failed",
  ready: "Ready to merge",
  checks: "Checks running",
  open: "Pull request open",
  draft: "Draft pull request",
  merged: "Merged",
  closed: "Closed",
}

/** The order that decides which pull request a row shows when it has several: the first of these. */
export const pullRequestOrder: readonly PullRequestState[] = ["conflict", "failed", "ready", "checks", "open", "draft", "merged", "closed"]

/** The pull request a row with several shows. */
export function mostUrgentPullRequest<T extends { state: PullRequestState }>(pulls: readonly T[]): T | undefined {
  return [...pulls].sort((a, b) => pullRequestOrder.indexOf(a.state) - pullRequestOrder.indexOf(b.state))[0]
}

const node = (cx: number, cy: number) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" />
const TRUNK = (
  <>
    {node(9, 25)}
    {node(9, 7)}
    <path d="M9 10v12" />
  </>
)
const MAIN = (
  <>
    <path d="M16 2v9M16 21v9" />
    <circle cx="16" cy="16" r="5" />
  </>
)
/** A pull request: the trunk, and its own branch's end at the lower right. */
const PULL = (
  <>
    {TRUNK}
    {node(23, 25)}
  </>
)
const line = (from: React.ReactNode, d: string) => (
  <>
    {from}
    <path d={d} />
  </>
)

const DRAWINGS: Record<BranchMarkState, React.ReactNode> = {
  main: MAIN,
  "main-direct": MAIN,
  branch: (
    <>
      {TRUNK}
      {node(23, 9)}
      <path d="M23 12v1.5a5 5 0 0 1-5 5H9" />
    </>
  ),
  changed: (
    <>
      {TRUNK}
      <circle cx="23" cy="8" r="4.2" fill="currentColor" stroke="none" />
      <path d="M23 13v1.5a5 5 0 0 1-5 5H9" />
    </>
  ),
  unpushed: line(TRUNK, "M23 16V4M18.5 8.5L23 4l4.5 4.5M23 16a5 5 0 0 1-5 4H9"),
  behind: line(TRUNK, "M23 4v11M18.5 10.5L23 15l4.5-4.5"),
  open: line(PULL, "M23 22v-9.5a5 5 0 0 0-5-5h-3M18.5 4L15 7.5l3.5 3.5"),
  failed: line(PULL, "M23 22v-7M19.5 4l7 7M26.5 4l-7 7"),
  draft: line(PULL, "M23 21.5v-2.5M23 14v-2.5M22 7.5h-3"),
  checks: (
    <>
      {TRUNK}
      <path d="M23 17.5v-5a5 5 0 0 0-5-5h-3M18.5 4L15 7.5l3.5 3.5" />
      <path data-slot="branch-mark-ring" d="M23 21a4.3 4.3 0 1 1-4.3 4.3" />
    </>
  ),
  conflict: line(PULL, "M23 22v-3M23 3.5v7M23 14.7v.1"),
  ready: line(PULL, "M23 22v-8M17.5 7l4 4 7-7"),
  closed: line(PULL, "M23 22v-11M18 7.5h10"),
  merged: (
    <>
      {TRUNK}
      {node(23, 19)}
      <path d="M9 10a9 9 0 0 0 9 9h2" />
    </>
  ),
}

const INK: Record<BranchMarkState, string> = {
  main: "text-(--c-branch-mark-quiet)",
  "main-direct": "text-(--c-branch-mark-caution)",
  branch: "text-(--c-branch-mark-quiet)",
  changed: "text-(--c-branch-mark-quiet)",
  unpushed: "text-(--c-branch-mark-quiet)",
  behind: "text-(--c-branch-mark-quiet)",
  conflict: "text-(--c-branch-mark-caution)",
  failed: "text-(--c-branch-mark-failed)",
  ready: "text-(--c-branch-mark-open)",
  checks: "text-(--c-branch-mark-checks)",
  open: "text-(--c-branch-mark-open)",
  draft: "text-(--c-branch-mark-quiet)",
  merged: "text-(--c-branch-mark-merged)",
  closed: "text-(--c-branch-mark-quiet)",
}

const SIZES = { sm: 16, md: 20 } as const

export interface BranchMarkProps extends Omit<React.ComponentProps<"svg">, "children" | "fill" | "stroke"> {
  state: BranchMarkState
  /** `sm` 16px (a chip, a sidebar row), `md` 20px (a list row, a head). */
  size?: keyof typeof SIZES
  /** `state` (default) takes the state's colour. `inherit` takes the text around it: in a tooltip, or in a chip that is all one ink. */
  tone?: "state" | "inherit"
  /** Other words for the state ("Pull request 204: 2 checks failed"). `null` hides it from assistive tech, where the words stand beside it. */
  label?: string | null
}

/**
 * BranchMark: one drawing per state, on the 32 grid the icons use, with one line weight. The trunk on
 * the left is always the same, so the eye reads only the right side: an arrow up is not on GitHub
 * yet, a cross is a failed check, a tick is ready. On main has its own shape, because it is the one
 * place where a change reaches everyone.
 *
 * Use it wherever a branch or a pull request is named: the chat box chip, sidebar rows, lists, cards.
 */
function BranchMark({ state, size = "sm", tone = "state", label, className, ...props }: BranchMarkProps) {
  const words = label === undefined ? branchMarkCopy[state] : label
  return (
    <svg
      data-slot="branch-mark"
      data-state={state}
      viewBox="0 0 32 32"
      width={SIZES[size]}
      height={SIZES[size]}
      fill="none"
      stroke="currentColor"
      strokeWidth={size === "sm" ? 2.8 : 2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={words ? "img" : undefined}
      aria-label={words ?? undefined}
      aria-hidden={words ? undefined : true}
      className={cn("shrink-0", tone === "state" && INK[state], className)}
      {...props}
    >
      {DRAWINGS[state]}
    </svg>
  )
}

export { BranchMark }
