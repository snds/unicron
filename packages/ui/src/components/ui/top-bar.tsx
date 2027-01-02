// Owned component (not generated): the top row of a phone detail screen: back, a small title, up to two actions.
// Promoted from: Seeded in snds/unicron (2026-11 design direction, drawn on every app's phone detail screens, no Figma component; no app PR, no DSA record)
"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { Icon } from "../icon"
import { Button } from "./button"
import { FloatButton } from "./float-button"

export type TopBarAlign = "leading" | "centred"

export type TopBarProps = Omit<React.ComponentProps<"div">, "title"> & {
  /**
   * The small title (nav-title role, 17/24). Leave it out while the page's own head shows the
   * title; the frame passes it once that head has scrolled away.
   */
  title?: React.ReactNode
  /** The title's element. `p` by default, since the page head below is the page's `h1`; `h1` for a screen with no head (a full-screen form). */
  titleAs?: "p" | "h1" | "h2"
  /** Go back. Draws the back button: a plain chevron (`leading`) or the back float button (`centred`). */
  onBack?: () => void
  /** The back button's name. Default "Back". */
  backLabel?: string
  /** Something else in the back button's place (a close button on a full-screen form). Wins over `onBack`. */
  start?: React.ReactNode
  /** Up to two neutral buttons at the end (edit, more), 8px apart. */
  actions?: React.ReactNode
  /**
   * `leading` (the default since ui 2.20): a plain chevron back, the title just after it at the
   * start, actions at the end (page review, 2026-11-29: every app's pushed screens, like the phone
   * frames). `centred`: the round back float button and the title centred on the row.
   */
  align?: TopBarAlign
}

/**
 * TopBar: a phone detail screen's top row, 48 high (the phone frames: back at the start, edit and
 * more at the end, 8px apart, 16px from the screen's edges, which the frame owns). The title sits
 * just after the back chevron (`leading`) or centred on the row (`centred`), cut with an ellipsis
 * before it reaches the actions either way.
 */
function TopBar({ title, titleAs = "p", onBack, backLabel = "Back", start, actions, align = "leading", className, ...props }: TopBarProps) {
  const Title = titleAs
  const leading = align === "leading"
  const back =
    start ??
    (onBack ? (
      leading ? (
        // A plain chevron: no raised disc, the 44 touch target kept (page review: pushed screens).
        <Button data-slot="top-bar-back" variant="ghost" size="icon-lg" aria-label={backLabel} onClick={onBack} className="-ms-2.5">
          <Icon name="chevron--left" />
        </Button>
      ) : (
        <FloatButton label={backLabel} icon="arrow--left" size="l" onClick={onBack} />
      )
    ) : null)
  const titled = title ? (
    <Title data-slot="top-bar-title" className={cn("type-nav-title motion-pop min-w-0 truncate text-text-body", leading ? "text-start" : "text-center")}>
      {title}
    </Title>
  ) : (
    <span aria-hidden="true" />
  )
  return (
    <div
      data-slot="top-bar"
      data-align={align}
      className={cn(
        "grid h-control min-w-0 items-center gap-2",
        // Leading: back, then the title taking what is left, then the actions. Centred: the ends size to what
        // they hold and share what is left; the middle takes at most its text.
        leading
          ? "grid-cols-[max-content_minmax(0,1fr)_max-content]"
          : "grid-cols-[minmax(max-content,1fr)_minmax(0,max-content)_minmax(max-content,1fr)]",
        className
      )}
      {...props}
    >
      <div data-slot="top-bar-start" className="flex items-center justify-start gap-2">
        {back}
      </div>
      {titled}
      <div data-slot="top-bar-actions" className="flex items-center justify-end gap-2">
        {actions}
      </div>
    </div>
  )
}

export { TopBar }
