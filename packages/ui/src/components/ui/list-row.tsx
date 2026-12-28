// Owned component (not generated): one row for every list in Unicron: inline (indexed items) and message (mail, notifications).
// Promoted from: Seeded in snds/unicron (2026-11 design direction, Figma 9:181; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva } from "class-variance-authority"

import { cn } from "../../lib/utils"
import { formatCount } from "../../lib/format"
import { Icon, type IconName } from "../icon"
import { Button } from "./button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu"
import { Progress, type ProgressTone } from "./progress"
import { SwipeRowMenuItems, useSwipeRowActions } from "./swipe-row"

export type ListRowLayout = "inline" | "message"
export type ListRowTone = "neutral" | "live"
export type ListRowMetaStyle = "label" | "plain"
export type ListRowSize = "default" | "compact"
export type ListRowStatusMarkTone = "neutral" | "live" | "needs-you" | "critical"

/**
 * A status shown as a mark instead of words, for a narrow column (Warpcore's 270px chat list): a
 * 16px glyph in the tone's ink, with its word said as part of the row's description.
 */
export interface ListRowStatusMark {
  /** The glyph (Carbon name). Pick one whose meaning holds without the word. */
  icon: IconName
  /** The status word ("Waiting on you", "Running"): what a screen reader says, never drawn. */
  label: string
  /**
   * `neutral` label ink, `live` the live ink, `critical` the critical text, `needs-you` the glyph on
   * a yellow tile in its own ink (the yellow alone barely shows on stone, so it is a shape too).
   */
  tone?: ListRowStatusMarkTone
}

const STATUS_MARK_TONE: Record<ListRowStatusMarkTone, string> = {
  neutral: "text-muted-foreground",
  live: "text-secondary-live",
  critical: "text-critical-text",
  "needs-you": "on-needs-you rounded-sm bg-needs-you-fill px-0.5 text-needs-you-on-fill",
}

/** A row's progress: a share from 0 to 1, or a value between `min` and `max` (a count of 32, steps of 7). */
export interface ListRowProgress {
  value: number | null
  min?: number
  max?: number
  /** Default: the segmented bar's own default, the live colour. */
  tone?: ProgressTone
  /** Default 32, as Figma draws it. */
  segments?: number
}

/**
 * A count as decisions §13 writes it: a plain number (`7`, `12`, `146`), a comma from 1,000
 * (`1,204`) (Unicron 13). Shared by the data parts that show a count (SectionHeader, FilterChip, ListRow).
 */
export function formatListCount(count: number): string {
  return formatCount(count)
}

const ROW = cva(
  // 2.0: no dividers. Rows sit inset in their list with an 8px rounded fill; selected is the 8%
  // fill (surface/selected) with the inset bar, drawn as its own part. Text keeps its default colours.
  "group/list-row relative flex w-full min-w-0 rounded-md text-text-body",
  {
    variants: {
      layout: {
        // 12 at the sides, so the selected bar (2 wide, 2 in) keeps 8 clear of the words; 12 between columns,
        // children on the text baseline.
        inline: "gap-3 px-3",
        // Figma Message: 12 at the sides, 10 at the top and bottom, 10 between columns.
        message: "gap-2.5 px-3",
      },
      size: { default: "", compact: "" },
      metaStyle: { label: "", plain: "" },
      selected: { true: "bg-surface-selected", false: "" },
      interactive: {
        // The 5% hover fill while the pointer is on the row's main control, the 8% while pressed;
        // a selected row keeps its 8%. The stylesheet's ring is redrawn on the row.
        true: "has-[[data-slot=list-row-main]:hover]:not-data-selected:bg-surface-hover has-[[data-slot=list-row-main]:active]:bg-surface-selected has-[[data-slot=list-row-main]:focus-visible]:outline-solid has-[[data-slot=list-row-main]:focus-visible]:outline-(length:--stroke-emphasis) has-[[data-slot=list-row-main]:focus-visible]:outline-ring has-[[data-slot=list-row-main]:focus-visible]:outline-offset-[calc(var(--stroke-emphasis)*-1)]",
        false: "",
      },
      disabled: { true: "pointer-events-none opacity-50", false: "" },
    },
    compoundVariants: [
      // Label: 8 + 20 + 4 + 16 + 8 = 56. Plain: 8 + 20 + 6 + 16 + 2 + 8 = 60; on touch the
      // trailing column stacks the state over the controls, so the body holds 52 there and the row is 68.
      // On touch the trailing column stacks the status over the controls; 60 keeps that on the 4px grid.
      { layout: "inline", size: "default", metaStyle: "label", className: "items-baseline py-2 pointer-coarse:min-h-15" },
      { layout: "inline", size: "default", metaStyle: "plain", className: "items-baseline py-2" },
      // Compact (Lockdown's popup and sheets, Vale's summary rows): 8 + 20 + 4 + 16 + 8 = 56.
      { layout: "inline", size: "compact", className: "min-h-14 items-center py-2" },
      { layout: "inline", size: "compact", metaStyle: "plain", className: "py-1.5" },
      // Message: 10 + 20 + 4 + 20 + 4 + 16 + 10 = 84 with one preview line.
      { layout: "message", size: "default", className: "items-start py-2.5" },
      // A collapsed message: one line, 12 + 20 + 12 = 44.
      { layout: "message", size: "compact", className: "items-center py-3" },
    ],
    defaultVariants: {
      layout: "inline",
      size: "default",
      metaStyle: "label",
      selected: false,
      interactive: false,
      disabled: false,
    },
  }
)

// The main control's text stays the row's text; its hit area is stretched over the whole row by an
// ::after, and the parts that are their own controls (action, menu) sit above it. The focus ring
// is drawn on the row instead of around the words, inset so a scroller never clips it.
const MAIN =
  "cursor-pointer rounded-none text-left [color:inherit] [font:inherit] outline-none after:absolute after:inset-0 after:content-[''] aria-disabled:cursor-default"

// A box one text line tall, with the line's own baseline (an invisible letter in the same type
// role), so a control or a mark sits centred on the title line and still lines up on the baseline.
const ON_LINE =
  "inline-flex shrink-0 items-center before:invisible before:w-0 before:overflow-hidden before:content-['x']"

type MainRender = useRender.RenderProp

export type ListRowProps = Omit<React.HTMLAttributes<HTMLElement>, "title" | "onClick" | "children"> & {
  /** `inline` (indexed items: tasks, vault items) or `message` (mail, notifications). */
  layout?: ListRowLayout
  /** The 8% fill (surface/selected) with the 2px inset bar; the main control says `aria-current`. */
  selected?: boolean
  /** The `aria-current` value a selected row says. Default `true`; a link to a page may say `page`. */
  current?: "page" | "step" | "location" | "date" | "time" | "true"
  /** @deprecated 2.0 retires Tone=Live: put a working `StatusOrb` in `leading`. `live` still colours the status in the working ink. */
  tone?: ListRowTone
  /** `compact` (56; a collapsed message 44) for popups, sheets and summary rows. */
  size?: ListRowSize
  /** Dimmed, and its main control says `aria-disabled` and does nothing; a reason may be shown. */
  disabled?: boolean
  /** A visible line saying why the row is unavailable, tied to its main control by `aria-describedby`. */
  disabledReason?: React.ReactNode
  /** In place of the index: a Checkbox, an Initial Tile S, an 8 px swatch square, a status mark. */
  leading?: React.ReactNode
  /** Small marks after the title (inline) or the sender (message): a star, a crown-jewel mark. */
  marks?: React.ReactNode
  /** One trailing control (FILL, OPEN, Answer): a Button `size="sm"`. Sits above the row's own click. */
  action?: React.ReactNode
  /** The row's menu: `DropdownMenuItem`s. Shown as an overflow button (always on touch, on hover and focus with a mouse), and on the Menu key, Shift+F10 and a right click. A SwipeRow around the row adds its actions here. */
  menu?: React.ReactNode
  /** The words of the overflow button; the row's title is added to its name. Default "More actions". */
  menuLabel?: string
  /** With a mouse, the menu button waits in its own place instead of taking the status's: for a status that has to stay readable while the row is hovered (what's left of a limit). */
  keepStatus?: boolean
  /** The row opens this address: the main control is a link. */
  href?: string
  target?: string
  rel?: string
  /** The row runs this: the main control is a button (unless `href` is given). */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
  /** The main control as another element, a router link: `mainRender={<Link to="/tasks/14" />}`. With `onClick` and no `href`, an element to draw the button as (a function is used for links only). */
  mainRender?: MainRender
  /** The row itself as another element, an item of a list: `render={<li />}`. */
  render?: useRender.RenderProp

  // ── Inline ──
  /** The folio in the 40 px leading column ("01"). */
  index?: React.ReactNode
  /** UI emphasis role (13/500); wraps. Required for an inline row. */
  title?: React.ReactNode
  /** One line in the meta role, cut with an ellipsis. `metaStyle` sets the room above it: 4 (`label`) or 6 and 2 under (`plain`). */
  meta?: React.ReactNode
  metaStyle?: ListRowMetaStyle
  /** The status words, right, in the meta role ("Queued"). */
  status?: React.ReactNode
  /**
   * The status as a mark, for a narrow column where words would push the title onto two lines
   * (Warpcore 18): `{ icon, label, tone }`. The glyph is drawn where the words would be; `label` is
   * said with the row (its description), not drawn. It takes the place of `status`.
   */
  statusMark?: ListRowStatusMark
  /** A status Badge, after the status words. */
  badge?: React.ReactNode
  /** A line of detail under the meta (a search snippet, a description): caption role, two lines at most. */
  detail?: React.ReactNode
  /** The segmented bar under the meta, up to 360 wide: a share from 0 to 1, or a value and its range. */
  progress?: number | ListRowProgress | null

  // ── Message ──
  sender?: React.ReactNode
  time?: React.ReactNode
  subject?: React.ReactNode
  preview?: React.ReactNode
  /** The 6 px unread dot (info/fill) before the sender; "Unread" is read with the row's name. */
  unread?: boolean
  /** How many messages the thread holds, after the sender. */
  count?: number
  /** A tag after the sender (a Badge or a Chip). */
  tag?: React.ReactNode
  /** Which account the message came to, before the time ("Work"). */
  account?: React.ReactNode
  /** How many lines the preview may run to before it is cut. Default 1, as Figma draws it. */
  previewLines?: 1 | 2 | 3
}

function progressProps(progress: number | ListRowProgress): ListRowProgress {
  if (typeof progress === "number") return { value: Math.min(1, Math.max(0, progress)), min: 0, max: 1 }
  return progress
}

const PREVIEW_LINES = { 1: "line-clamp-1", 2: "line-clamp-2", 3: "line-clamp-3" } as const

/**
 * ListRow: one row for every list (Figma 9:181, "List Row", 2.0). Inline rows hold an index, a title
 * that wraps, one line of meta, a status that hugs its words and an optional segmented progress
 * bar; message rows hold an unread dot, a sender, a time, a subject and a preview. Heights 56 (label
 * meta), 60 (plain meta) and 84 (a message) as drawn. No dividers: rows sit inset in their list,
 * selected is the 8% fill with the inset bar.
 *
 * Interactive with `href`, `onClick` or `mainRender`: the title (or the sender) is the row's main
 * control, stretched over the row. Its name is the title alone (a message: unread, sender and
 * subject), and the meta, status and detail describe it. The trailing `action` and the menu are
 * separate controls beside it, never inside it.
 */
function ListRow({
  layout = "inline",
  selected = false,
  current,
  tone = "neutral",
  size = "default",
  disabled = false,
  disabledReason,
  leading,
  marks,
  action,
  menu,
  menuLabel = "More actions",
    keepStatus = false,
  href,
  target,
  rel,
  onClick,
  mainRender,
  render,
  index,
  title,
  meta,
  metaStyle = "label",
  status,
  statusMark,
  badge,
  detail,
  progress,
  sender,
  time,
  subject,
  preview,
  unread = false,
  count,
  tag,
  account,
  previewLines = 1,
  className,
  onKeyDown,
  onContextMenu,
  ...props
}: ListRowProps) {
  const id = React.useId()
  const ids = {
    title: `${id}-title`,
    meta: `${id}-meta`,
    status: `${id}-status`,
    detail: `${id}-detail`,
    reason: `${id}-reason`,
    unread: `${id}-unread`,
    sender: `${id}-sender`,
    subject: `${id}-subject`,
    time: `${id}-time`,
    preview: `${id}-preview`,
    menu: `${id}-menu`,
  }
  const message = layout === "message"
  const compact = size === "compact"
  const interactive = Boolean(href || onClick || mainRender)

  const swipe = useSwipeRowActions()
  const swipeActions = swipe?.actions.length ?? 0
  const hasMenu = Boolean(menu) || swipeActions > 0
  const [menuOpen, setMenuOpen] = React.useState(false)

  const has = (node: React.ReactNode) => node !== undefined && node !== null && node !== false
  const nameIds = message
    ? [unread ? ids.unread : null, has(sender) ? ids.sender : null, has(subject) && !compact ? ids.subject : null]
    : [ids.title]
  const describedBy = (
    message
      ? [has(time) ? ids.time : null, has(preview) ? ids.preview : null, has(disabledReason) ? ids.reason : null]
      : [has(meta) ? ids.meta : null, has(status) || statusMark ? ids.status : null, has(detail) ? ids.detail : null, has(disabledReason) ? ids.reason : null]
  )
    .filter(Boolean)
    .join(" ")

  // The main control: a link, a button, an app's own element, or (not interactive) plain text. A
  // button is an inline span with the button role (Base UI Button, not native), because a native
  // button is an inline block: a title that wraps inside it would put the row's baseline on its
  // last line instead of its first.
  const tag_ = href || (mainRender && !onClick) ? "a" : onClick ? "button" : "span"
  const mainProps = interactive
    ? {
        className: MAIN,
        "aria-current": selected ? (current ?? "true") : undefined,
        "aria-labelledby": message ? nameIds.filter(Boolean).join(" ") || undefined : undefined,
        "aria-describedby": describedBy || undefined,
        "aria-disabled": disabled || undefined,
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          if (disabled) {
            event.preventDefault()
            return
          }
          onClick?.(event)
        },
      }
    : {}
  const children = message ? sender : title
  const linkOrText = useRender({
    defaultTagName: tag_ === "a" ? "a" : "span",
    render: interactive && tag_ === "a" ? mainRender : undefined,
    props: mergeProps<"a">(
      tag_ === "a"
        ? {
            ...mainProps,
            href: disabled ? undefined : href,
            target: disabled ? undefined : target,
            rel,
            role: disabled ? "link" : undefined,
            tabIndex: disabled ? 0 : undefined,
          }
        : {},
      { children }
    ),
    state: { slot: interactive ? "list-row-main" : "list-row-text" },
  })
  const main =
    tag_ === "button" ? (
      <ButtonPrimitive data-slot="list-row-main" nativeButton={false} render={React.isValidElement(mainRender) ? mainRender : <span />} focusableWhenDisabled {...mainProps}>
        {children}
      </ButtonPrimitive>
    ) : (
      linkOrText
    )

  const openMenuKeys = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !hasMenu || disabled) return
    if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
      event.preventDefault()
      setMenuOpen(true)
    }
  }
  const openMenuOnRightClick = (event: React.MouseEvent<HTMLElement>) => {
    onContextMenu?.(event)
    if (event.defaultPrevented || !hasMenu || disabled) return
    event.preventDefault()
    setMenuOpen(true)
  }

  const lineType = message || compact ? "type-ui" : "type-ui-emphasis"
  // The line box a control or a mark is centred on: the title's or a message header's (20).
  // Fixed, so a 32px button overhangs it evenly instead of pushing the row's baseline down.
  const lineBox = message ? "type-ui-emphasis h-5" : compact ? "type-ui h-5" : "type-ui-emphasis h-5"
  // With a mouse, the menu button shows on hover and focus; without a trailing action it takes the
  // status's place then (the status hides), so at rest the status hugs the row's edge as drawn. On
  // touch it always shows, in its own place.
  // `keepStatus` gives it a place of its own there too, for a status worth reading while hovering.
  const overlayMenu = hasMenu && !has(action) && !keepStatus
  const menuButton = hasMenu ? (
    <span
      data-slot="list-row-menu"
      className={cn(
        ON_LINE,
        lineBox,
        "relative z-10 opacity-0 group-focus-within/list-row:opacity-100 group-hover/list-row:opacity-100 pointer-coarse:opacity-100 has-aria-expanded:opacity-100",
        overlayMenu &&
          (compact
            ? "pointer-fine:absolute pointer-fine:top-1/2 pointer-fine:-translate-y-1/2"
            : message
              ? "pointer-fine:absolute pointer-fine:top-2.5"
              : "pointer-fine:absolute pointer-fine:top-2"),
        overlayMenu && "pointer-fine:right-3"
      )}
    >
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-labelledby={[ids.menu, ...nameIds].filter(Boolean).join(" ")} />}
        >
          <Icon name="overflow-menu--horizontal" />
          <span id={ids.menu} className="sr-only">
            {menuLabel}
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" width="auto">
          {swipe ? <SwipeRowMenuItems menu={swipe} /> : null}
          {swipeActions > 0 && menu ? <DropdownMenuSeparator /> : null}
          {menu}
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  ) : null
  // What the overlaid menu button covers while it shows.
  const underMenu = overlayMenu
    ? "pointer-fine:group-hover/list-row:invisible pointer-fine:group-focus-within/list-row:invisible pointer-fine:group-has-aria-expanded/list-row:invisible"
    : ""
  const actionSlot = has(action) ? (
    <span data-slot="list-row-action" className={cn(ON_LINE, lineBox, "relative z-10")}>
      {action}
    </span>
  ) : null
  // The leading slot hugs what it holds, at the row's inset and 12px from its words, and stands in the middle of
  // the row's height, level with a trailing chevron or control: a visual that balances the whole text block, not
  // the title line (Sean, 2026-11-30). A fixed 40px column left the icon floating, off the card's inset and far
  // from its words. A message row keeps its avatar at the top, beside the sender.
  const leadingSlot = has(leading) ? (
    <span data-slot="list-row-leading" className={cn(message ? cn(ON_LINE, lineBox, "self-start") : "inline-flex shrink-0 items-center justify-start self-center")}>
      {leading}
    </span>
  ) : null

  const progressShown = !message && progress !== undefined && progress !== null
  // Plain meta keeps Figma's 6 between title and meta (and its 2 under the body); a line added
  // under them sits 4 below, so the row stays on the 4px grid (92 + 24 a line).
  const plainExtra = metaStyle === "plain" && !compact ? "-mt-0.5" : ""
  const body = message ? (
    <div data-slot="list-row-body" className={cn("flex min-w-0 flex-1 flex-col", compact ? "" : "gap-1")}>
      {/* One 20px line: the smaller roles in it sit on its baseline and cannot make it taller. */}
      <div data-slot="list-row-header" className="flex h-5 min-w-0 items-baseline gap-2">
        {unread ? (
          <>
            <span data-slot="list-row-unread" aria-hidden="true" className="size-(--c-list-row-unread-size) shrink-0 rounded-full bg-info-fill" />
            <span id={ids.unread} className="sr-only">
              Unread
            </span>
          </>
        ) : null}
        <span id={ids.sender} data-slot="list-row-sender" className="min-w-0 shrink truncate type-ui-emphasis text-foreground">
          {main}
        </span>
        {count !== undefined ? (
          <span data-slot="list-row-count" className="shrink-0 type-meta text-muted-foreground">
            {formatListCount(count)}
          </span>
        ) : null}
        {has(marks) ? <span data-slot="list-row-marks" className="inline-flex shrink-0 items-center gap-1 self-center">{marks}</span> : null}
        {has(tag) ? <span data-slot="list-row-tag" className="inline-flex shrink-0 self-center">{tag}</span> : null}
        {compact && has(preview) ? (
          // The caption role wraps prettily; the line inside it is cut instead.
          <span id={ids.preview} data-slot="list-row-preview" className="min-w-0 flex-1 type-caption text-muted-foreground">
            <span className="block truncate">{preview}</span>
          </span>
        ) : (
          <span aria-hidden="true" className="flex-1" />
        )}
        {has(account) || has(time) ? (
          <span id={ids.time} data-slot="list-row-time" className={cn("shrink-0 type-caption whitespace-nowrap text-text-label", underMenu)}>
            {account}
            {has(account) && has(time) ? <span aria-hidden="true"> · </span> : null}
            {time}
          </span>
        ) : null}
      </div>
      {!compact && has(subject) ? (
        <p id={ids.subject} data-slot="list-row-subject" className="type-ui text-foreground">
          {subject}
        </p>
      ) : null}
      {!compact && has(preview) ? (
        <p id={ids.preview} data-slot="list-row-preview" className={cn("type-caption text-muted-foreground", PREVIEW_LINES[previewLines])}>
          {preview}
        </p>
      ) : null}
      {has(disabledReason) ? (
        <p id={ids.reason} data-slot="list-row-reason" className="type-caption text-support-foreground">
          {disabledReason}
        </p>
      ) : null}
    </div>
  ) : (
    <div
      data-slot="list-row-body"
      className={cn("flex min-w-0 flex-1 flex-col", metaStyle === "plain" ? (compact ? "gap-1" : "gap-1.5 pb-0.5 pointer-coarse:min-h-13") : "gap-1")}
    >
      <p id={ids.title} data-slot="list-row-title" className={cn(lineType, "text-text-body")}>
        {main}
        {has(marks) ? (
          <span data-slot="list-row-marks" className="ml-2 inline-flex items-center gap-1 align-middle">
            {marks}
          </span>
        ) : null}
      </p>
      {has(meta) ? (
        <p
          id={ids.meta}
          data-slot="list-row-meta"
          className="truncate type-meta text-text-label"
        >
          {meta}
        </p>
      ) : null}
      {has(detail) ? (
        <p id={ids.detail} data-slot="list-row-detail" className={cn("line-clamp-2 type-caption text-support-foreground", plainExtra)}>
          {detail}
        </p>
      ) : null}
      {has(disabledReason) ? (
        <p id={ids.reason} data-slot="list-row-reason" className={cn("type-caption text-support-foreground", plainExtra)}>
          {disabledReason}
        </p>
      ) : null}
      {progressShown ? (
        <div
          data-slot="list-row-progress"
          className={cn("w-full max-w-(--c-list-row-progress-max-width)", metaStyle === "plain" ? "pt-1.5" : "pt-1")}
        >
          <Progress tone="live" aria-labelledby={ids.title} {...progressProps(progress)} />
        </div>
      ) : null}
    </div>
  )

  const words = has(status) || Boolean(statusMark) || has(badge)
  const controls = has(action) || hasMenu
  // Inline rows keep their trailing parts together. With a mouse they sit on one line (the menu
  // over the status, or after the action). On touch the words stay on the title line and the
  // controls go under them, so a phone row gives its title the width, not the buttons.
  const trailing =
    !message && (words || controls) ? (
      <div
        data-slot="list-row-trailing"
        // Controls alone (a chevron, a button) stand in the middle of the row, level with the leading visual;
        // status words stay on the title line.
        className={cn("flex shrink-0 items-baseline gap-3 pointer-coarse:flex-col pointer-coarse:items-end pointer-coarse:gap-1", !words && "self-center")}
      >
        {words ? (
          <span data-slot="list-row-words" className={cn("flex items-baseline gap-3", underMenu)}>
            {statusMark ? (
              <span
                id={ids.status}
                data-slot="list-row-status-mark"
                data-tone={statusMark.tone ?? "neutral"}
                className={cn(ON_LINE, lineBox)}
              >
                <span className={cn("inline-flex items-center", STATUS_MARK_TONE[statusMark.tone ?? "neutral"])}>
                  <Icon name={statusMark.icon} size="sm" />
                </span>
                <span className="sr-only">{statusMark.label}</span>
              </span>
            ) : has(status) ? (
              <span
                id={ids.status}
                data-slot="list-row-status"
                className={cn("type-meta whitespace-nowrap", tone === "live" ? "text-status-working" : "text-text-label")}
              >
                {status}
              </span>
            ) : null}
            {has(badge) ? <span data-slot="list-row-badge" className="inline-flex shrink-0">{badge}</span> : null}
          </span>
        ) : null}
        {controls ? (
          <span data-slot="list-row-controls" className="flex items-baseline gap-1">
            {actionSlot}
            {menuButton}
          </span>
        ) : null}
      </div>
    ) : null

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        ...({ "data-slot": "list-row" } as React.HTMLAttributes<HTMLDivElement>),
        className: cn(ROW({ layout, size, metaStyle, selected, interactive, disabled }), className),
        onKeyDown: openMenuKeys,
        onContextMenu: openMenuOnRightClick,
        children: (
          <>
            {selected ? (
              <span data-slot="list-row-bar" aria-hidden="true" className="pointer-events-none absolute inset-y-2 start-(--c-selected-bar-start) w-0.5 rounded-xs bg-primary-text" />
            ) : null}
            {!message && !has(leading) && has(index) ? (
              <span data-slot="list-row-index" className="w-(--c-list-row-leading-width) shrink-0 type-folio text-text-label">
                {index}
              </span>
            ) : null}
            {leadingSlot}
            {body}
            {message ? (
              <>
                {actionSlot}
                {menuButton}
              </>
            ) : (
              trailing
            )}
          </>
        ),
      },
      props as React.ComponentProps<"div">
    ),
    state: {
      slot: "list-row",
      layout,
      tone,
      size,
      "meta-style": metaStyle,
      selected: selected || undefined,
      disabled: disabled || undefined,
      interactive: interactive || undefined,
    },
  })
}

export { ListRow }
