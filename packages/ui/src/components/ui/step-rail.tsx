// Owned component (not generated): the steps of a setup, down the side of its window: a mark and a name, no numbers.
// Promoted from: Warpcore setup and first-run canvas (approved 2026-12-21; no Figma component yet; no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import { SpokenWords, spokenName } from "../../lib/spoken-name"
import { cn } from "../../lib/utils"
import { Icon, type IconName } from "../icon"
import type { StepStatus } from "./steps"

/** What a screen reader says after a step's name. Nothing for a step not reached yet. */
export const stepRailWords: Record<StepStatus, string | null> = {
  done: "done",
  current: null,
  upcoming: null,
  failed: "needs a fix",
}

// Each state has its own shape, so it reads without colour.
const MARK: Record<StepStatus, { icon: IconName; ink: string }> = {
  done: { icon: "checkmark--filled", ink: "text-success-foreground" },
  current: { icon: "radio-button--checked", ink: "text-primary" },
  upcoming: { icon: "radio-button", ink: "text-muted-foreground" },
  failed: { icon: "warning--filled", ink: "text-warning-text" },
}

export type StepRailProps = Omit<React.ComponentProps<"nav">, "aria-label"> & {
  /** Names the list ("Setup steps"). */
  "aria-label": string
}

/**
 * StepRail: where a setup is, as a column beside its page. For the few named steps of a first run;
 * `Steps` is the list for a flow whose steps carry detail, a state word or a number.
 */
function StepRail({ className, children, ...props }: StepRailProps) {
  return (
    <nav data-slot="step-rail" className={cn("min-w-0", className)} {...props}>
      <ol className="flex flex-col gap-1">{children}</ol>
    </nav>
  )
}

export type StepRailItemProps = Omit<React.ComponentProps<"li">, "onClick" | "title"> & {
  /** The step's name, one or two words ("Workspace"). */
  title: string
  /** Default `upcoming`. `failed` is the step showing whose page has something to fix. */
  status?: StepStatus
  /** This is the step showing. Defaults to true for `current` and `failed`. */
  current?: boolean
  /** Goes back to the step. Leave it out for one that can't be opened yet. */
  onClick?: React.MouseEventHandler<HTMLElement>
}

const ROW = "flex h-9 w-full min-w-0 items-center gap-2.5 rounded-lg px-3 text-left type-ui"

/** StepRailItem: one step. A button when it can be opened, plain text when it can't. */
function StepRailItem({ title, status = "upcoming", current, onClick, className, ...props }: StepRailItemProps) {
  const here = current ?? (status === "current" || status === "failed")
  const word = stepRailWords[status]
  const mark = MARK[status]
  const body = (
    <>
      <Icon name={mark.icon} size={20} aria-hidden="true" className={cn("shrink-0", mark.ink)} />
      <span className="truncate">{title}</span>
      {word && !onClick ? <SpokenWords>{word}</SpokenWords> : null}
    </>
  )
  return (
    <li data-slot="step-rail-item" data-status={status} className={cn("min-w-0", className)} {...props}>
      {onClick ? (
        <ButtonPrimitive
          onClick={onClick}
          aria-label={word ? spokenName(title, word) : undefined}
          aria-current={here ? "step" : undefined}
          className={cn(ROW, "text-foreground transition-colors", here ? "bg-surface-selected" : "hover:bg-surface-hover active:bg-surface-selected")}
        >
          {body}
        </ButtonPrimitive>
      ) : (
        <span aria-current={here ? "step" : undefined} className={cn(ROW, here ? "bg-surface-selected text-foreground" : "text-support-foreground")}>
          {body}
        </span>
      )}
    </li>
  )
}

export { StepRail, StepRailItem }
