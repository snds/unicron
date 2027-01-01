// Owned component (not generated): one line of a notifications list: what happened, and the one thing to do about it.
// Promoted from: Seeded in snds/unicron (2026-12, Warpcore's approved notifications tray canvas; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "../../lib/utils"
import { Icon, type IconName } from "../icon"
import { IconButton } from "../icon-button"
import { IndicatorMark, type IndicatorSeverity } from "./indicator"
import { Spinner } from "./spinner"

/** The words the row says itself. The app writes the rest. */
export const notificationRowCopy = {
  unread: "Unread",
  markRead: "Mark as read",
  markUnread: "Mark as unread",
}

export type NotificationRowProps = Omit<useRender.ComponentProps<"li">, "title" | "children"> & {
  /** What it's about: a plug for a sign-in, a timer for an automation. */
  icon: IconName
  /** What happened, short enough to act on ("Linear signs out Friday"). Wraps; never cut. */
  title: string
  /** What it means, one line. */
  body?: React.ReactNode
  /** When it happened, or when it comes back, as the app writes it. */
  time?: React.ReactNode
  /** A machine-readable time: the time is then a `<time>` element. */
  dateTime?: string
  unread?: boolean
  /** The mark is a button that flips read and unread. Leave it out where that means nothing (a snoozed one). */
  onUnreadChange?: (unread: boolean) => void
  /** The unread mark's colour: `default` the count blue, `concerning` the yellow, `urgent` the red. */
  severity?: IndicatorSeverity
  /** The title is a button that opens what it's about. */
  onOpen?: () => void
  /** What to do about it: one secondary Button, then quiet ones (Snooze). */
  actions?: React.ReactNode
  /** The action is running: a spinner and these words stand where the actions were ("Finish in your browser"). */
  busy?: string
  /** The title's heading level. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * NotificationRow: one line of a notifications list. A mark, an icon, a title with its body and time,
 * and what to do about it, all in place: while the action runs its words replace the buttons, and
 * the result replaces the message, so the row never jumps to another page to say it worked.
 * A 1 px rule parts it from the row above, so a list needs none of its own.
 *
 * Unread is said three ways: the mark, the title's weight, and the word. The mark is a button in a
 * 24 target; on a read row it shows as a hollow dot under the pointer or the focus, and always on touch.
 */
function NotificationRow({
  icon,
  title,
  body,
  time,
  dateTime,
  unread = false,
  onUnreadChange,
  severity = "default",
  onOpen,
  actions,
  busy,
  headingLevel = 3,
  render,
  className,
  ...props
}: NotificationRowProps) {
  const flip = unread ? notificationRowCopy.markRead : notificationRowCopy.markUnread
  const mark = unread ? (
    <IndicatorMark indicator={{ kind: "unread", severity }} />
  ) : onUnreadChange ? (
    <span
      data-slot="notification-row-read-mark"
      aria-hidden="true"
      className="size-(--c-indicator-dot-size) rounded-full inset-ring inset-ring-text-label opacity-0 group-hover/notification:opacity-100 group-focus-visible/button:opacity-100 pointer-coarse:opacity-100"
    />
  ) : null
  const content = (
    <>
      <span data-slot="notification-row-mark" className="flex size-6 shrink-0 items-center justify-center">
        {onUnreadChange ? (
          <IconButton label={flip} aria-label={`${flip}: ${title}`} size="icon-sm" className="size-6" onClick={() => onUnreadChange(!unread)}>
            {mark}
          </IconButton>
        ) : (
          mark
        )}
      </span>
      <Icon name={icon} size="sm" aria-hidden="true" className="mt-1 shrink-0 text-text-label" />
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-0.5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="min-w-0 flex-1">
            <div
              role="heading"
              aria-level={headingLevel}
              data-slot="notification-row-title"
              className={cn("text-text-body wrap-break-word", unread ? "type-ui-emphasis" : "type-ui")}
            >
              {unread ? <><span className="sr-only">{notificationRowCopy.unread}:</span> </> : null}
              {onOpen ? (
                <ButtonPrimitive data-slot="notification-row-open" onClick={onOpen} className="hit-area rounded-sm text-start underline-offset-4 hover:underline">
                  {title}
                </ButtonPrimitive>
              ) : (
                title
              )}
            </div>
            {body ? (
              <p data-slot="notification-row-body" className="type-caption text-text-label">
                {body}
              </p>
            ) : null}
          </div>
          {time ? (
            dateTime ? (
              <time data-slot="notification-row-time" dateTime={dateTime} className="shrink-0 pt-0.5 type-meta">
                {time}
              </time>
            ) : (
              <span data-slot="notification-row-time" className="shrink-0 pt-0.5 type-meta">
                {time}
              </span>
            )
          ) : null}
        </div>
        {/* Always here, so the words are heard when the action starts. */}
        <div role="status" data-slot="notification-row-busy" className="flex h-control-s items-center gap-2 type-caption text-text-label empty:hidden">
          {busy ? (
            <>
              <Spinner aria-hidden="true" />
              {busy}
            </>
          ) : null}
        </div>
        {actions && !busy ? (
          <div data-slot="notification-row-actions" className="-ms-px flex flex-wrap items-center gap-1">
            {actions}
          </div>
        ) : null}
      </div>
    </>
  )
  return useRender({
    defaultTagName: "li",
    render,
    props: mergeProps<"li">(
      {
        "aria-busy": busy ? true : undefined,
        className: cn("group/notification flex min-w-0 list-none items-start gap-2 py-3 ps-2 pe-4 not-first:rule-t", className),
        children: content,
      },
      props
    ),
    state: { slot: "notification-row", unread: unread || undefined },
  })
}

export { NotificationRow }
