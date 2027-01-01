// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: Seeded from snds/mailbird (initial copy; AdaptiveSheetContent and its wide variant arrived with the set)
// Promoted from: snds/mailbird · PR snds/unicron#2 · DSA none (SheetContent fullscreen, raised from correct-use override counts)
// Promoted from: Seeded in snds/unicron (2026-11 design direction, Figma 32:122 "Sheet Header" and the drawn sheets on the app pages: Vale 05, Lockdown 11; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "../../lib/utils"
import { releaseShare, releaseVelocity, shouldDismiss, type DragSample } from "../../lib/motion/drag-release"
import { rubberBand } from "../../lib/motion/rubber-band"
import { useFocusFirstControl } from "../../lib/focus"

import { Button } from "./button"
import { Icon } from "../icon"

function Sheet({
  closeOnOutsideClick = true,
  disablePointerDismissal,
  ...props
}: SheetPrimitive.Root.Props & {
  /**
   * Close when someone clicks or taps outside the sheet: on the backdrop, or anywhere else when
   * there is none. On by default, as on `Dialog`. Turn it off for a sheet holding unsaved work or
   * a destructive step, and for a detail sheet beside a list (`backdrop={false}`), where a click
   * on another row should change the sheet, not close it. Escape and the close button still close
   * it. Base UI's `disablePointerDismissal`, if passed, wins.
   */
  closeOnOutsideClick?: boolean
}) {
  return (
    <SheetPrimitive.Root
      data-slot="sheet"
      disablePointerDismissal={disablePointerDismissal ?? !closeOnOutsideClick}
      {...props}
    />
  )
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

/** The dim behind a sheet: --surface-scrim at --c-scrim-sheet (50% on graphite, the role's own 64% on stone). Never opaque, never blurred. */
function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "scrim-sheet fixed inset-0 z-50 transition-opacity duration-(--motion-fast) data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * How wide a left or right sheet grows from `sm` up. A sheet is a fixed width, not a range, so its
 * edge doesn't move as content changes. Top and bottom sheets span the screen and ignore it.
 */
const SHEET_SIZES = {
  sm: "data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
  md: "data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md",
  lg: "data-[side=left]:sm:max-w-lg data-[side=right]:sm:max-w-lg",
  xl: "data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl",
  "2xl": "data-[side=left]:sm:max-w-3xl data-[side=right]:sm:max-w-3xl",
} as const

export type SheetSize = keyof typeof SHEET_SIZES

/**
 * How tall a bottom sheet is. `content` hugs what it holds, up to the screen less 48px
 * (--c-sheet-compact-height), then its body scrolls: the sheets Figma draws. `full` takes the whole
 * screen, clear of the status bar: a list, or a form with more than three fields.
 */
export type SheetHeight = "content" | "full"

/** What a sheet tells its parts: whether it has a close button, and a notice line over its top. */
const SheetContentContext = React.createContext<{ showCloseButton: boolean; notice?: boolean }>({ showCloseButton: false })

/**
 * Where the top-right buttons sit: 16 from the top; 20 under the adaptive sheet's grabber on a phone
 * (8 + 4 + 8), the one sheet that drags (Unicron 54); and a notice line's 48 lower when the sheet has one.
 */
function topRightClasses(notice: boolean | undefined) {
  return notice ? "top-[calc(var(--size-control)+var(--spacing)*4)]" : "top-4 in-data-[side=adaptive]:max-sm:top-5"
}

/** The close button: a ghost icon button at the header's top right, centred on its 48, as a dialog's is. */
function SheetCloseButton({ label, notice }: { label: string; notice?: boolean }) {
  return (
    // Last in the tab order, so focus starts in the content. Its glyph is 16 from the right.
    <span data-slot="sheet-close-anchor" className={cn("absolute right-2.5 z-10 flex h-control items-center", topRightClasses(notice))}>
      <SheetPrimitive.Close data-slot="sheet-close" render={<Button variant="ghost" size="icon" aria-label={label} />}>
        <Icon name="close" />
      </SheetPrimitive.Close>
    </span>
  )
}

type DragHandlers = Pick<React.ComponentProps<"div">, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">

/**
 * The 36 x 4 bar at the top of the adaptive sheet on a phone, in line-grid-dot (Figma 25. Sheet
 * Header). Only a sheet that can be dragged draws it (Unicron 54): a grabber that does not drag
 * promises what it cannot do. Its box reaches 8px above and below the bar, so a drag can start on
 * it, but it takes only the bar's height in the layout. Decoration for assistive tech: the close
 * button and Escape close the sheet.
 */
function SheetGrabber({ className, ...handlers }: DragHandlers & { className?: string }) {
  const draggable = Boolean(handlers.onPointerDown)
  return (
    <div
      aria-hidden
      data-slot="sheet-grabber"
      data-draggable={draggable ? "" : undefined}
      className={cn("-my-2 flex shrink-0 justify-center py-2", draggable && "cursor-grab touch-none", className)}
      {...handlers}
    >
      <span className="h-1 w-9 bg-(--c-sheet-handle)" />
    </div>
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  size = "sm",
  height,
  showCloseButton = true,
  closeLabel = "Close",
  fullscreen = false,
  backdrop = true,
  beforeContent,
  container,
  initialFocus,
  notice,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  /** A side sheet's width from `sm` up (SHEET_SIZES); `sm` by default, as before. */
  size?: SheetSize
  /** A bottom sheet's height: `content` (the default) or `full`. */
  height?: SheetHeight
  /** The close button at the top right: a ghost icon button with the `close` glyph. On by default. */
  showCloseButton?: boolean
  /** The close button's accessible name and tooltip. */
  closeLabel?: string
  /**
   * Draw the dimming backdrop (the default). A detail sheet beside a list leaves it out, so the
   * list stays visible and clickable: pair `backdrop={false}` with
   * `<Sheet modal={false} closeOnOutsideClick={false}>`, and picking another row changes what the
   * sheet shows instead of closing it. Escape and the close button still close it.
   */
  backdrop?: boolean
  /** @deprecated Use `height="full"`. Covers the whole screen, edge to edge, clear of the status bar. */
  fullscreen?: boolean
  /**
   * Rendered in the portal between the backdrop and the popup, so it paints above the
   * backdrop and below the popup. A desktop app puts its window drag strip here
   * (`data-tauri-drag-region`) so the window still moves while the sheet is open. A press
   * on it does not dismiss the sheet: only a press on the backdrop does.
   */
  beforeContent?: React.ReactNode
  /** Where the portal goes: `<body>` by default. */
  container?: SheetPrimitive.Portal.Props["container"]
  /**
   * A line across the very top of the sheet, above its header: the compact needs-you
   * line (`<NeedsYou size="compact" />`) when something with a time limit arrives while the sheet is
   * open (Lockdown LA8, contract 5.1c C19). The close button moves down under it.
   */
  notice?: React.ReactNode
}) {
  const full = height === "full" || fullscreen
  const context = React.useMemo(() => ({ showCloseButton, notice: Boolean(notice) }), [showCloseButton, notice])
  const inner = React.useRef<HTMLDivElement>(null)
  const focusFirst = useFocusFirstControl(inner, "sheet-content")
  return (
    <SheetPortal container={container}>
      {backdrop && <SheetOverlay />}
      {beforeContent}
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        data-height={side === "bottom" ? (full ? "full" : "content") : undefined}
        initialFocus={initialFocus ?? focusFirst}
        className={cn(
          // Solid and square: the raised surface (as Figma's sheets are drawn), a 1px rule on the
          // edge that faces the page, no shadow, no radius.
          // The body scrolls. Only when the header and footer alone outgrow the sheet (large text, a
          // small window) does the sheet scroll as well, so its buttons can always be reached.
          "bg-surface-raised text-text-body type-body fixed z-50 flex flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-contain outline-none transition duration-(--motion-base) ease-move data-ending-style:opacity-0 data-starting-style:opacity-0",
          "data-[side=left]:pl-[env(safe-area-inset-left)] data-[side=right]:pr-[env(safe-area-inset-right)] data-[side=bottom]:px-[max(env(safe-area-inset-left),env(safe-area-inset-right))]",
          // Bottom: no grabber (it cannot be dragged; only AdaptiveSheetContent's can, Unicron 54),
          // so the header is 16 from the top, as on every other side.
          "data-[side=bottom]:rule-t data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:pt-4 data-[side=bottom]:pb-[env(safe-area-inset-bottom)] data-[side=bottom]:max-h-(--c-sheet-compact-height)",
          // Sides and top: the header 16 from the top.
          "data-[side=left]:rule-r data-[side=left]:top-(--c-dialog-titlebar-inset) data-[side=left]:bottom-0 data-[side=left]:left-0 data-[side=left]:w-3/4 data-[side=left]:pt-4",
          "data-[side=right]:rule-l data-[side=right]:top-(--c-dialog-titlebar-inset) data-[side=right]:bottom-0 data-[side=right]:right-0 data-[side=right]:w-3/4 data-[side=right]:pt-4",
          "data-[side=top]:rule-b data-[side=top]:inset-x-0 data-[side=top]:top-(--c-dialog-titlebar-inset) data-[side=top]:pt-4 data-[side=top]:pb-4",
          // They slide 40px from their edge as they fade; under reduced motion they only fade.
          "data-[side=bottom]:data-ending-style:translate-y-10 data-[side=bottom]:data-starting-style:translate-y-10 data-[side=left]:data-ending-style:-translate-x-10 data-[side=left]:data-starting-style:-translate-x-10 data-[side=right]:data-ending-style:translate-x-10 data-[side=right]:data-starting-style:translate-x-10 data-[side=top]:data-ending-style:-translate-y-10 data-[side=top]:data-starting-style:-translate-y-10",
          SHEET_SIZES[size],
          full &&
            // Top to bottom of the screen it is fixed to, below an app's title bar, clear of the status bar.
            "data-[side=bottom]:max-h-none data-[side=bottom]:top-(--c-dialog-titlebar-inset) data-[side=bottom]:pt-[calc(env(safe-area-inset-top)+--spacing(4))]",
          className
        )}
        {...props}
      >
        <SheetContentContext.Provider value={context}>
          {notice ? (
            // Flush with the sheet's top edge: it reaches up through the popup's top padding.
            <div data-slot="sheet-notice" className="-mt-4 flex shrink-0 flex-col">
              {notice}
            </div>
          ) : null}
          {/* Takes no layout (contents): there so focus can find the first control. */}
          <div ref={inner} data-slot="sheet-inner" className="contents">
            {children}
          </div>
        </SheetContentContext.Provider>
        {showCloseButton && <SheetCloseButton label={closeLabel} notice={Boolean(notice)} />}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

/** How far a bottom sheet may be pulled up past open, in px: it resists, then stops. */
const OVERPULL_MAX = 24

/**
 * One sheet, two metaphors: on phones a bottom sheet (full width, content height or full, a
 * grabber you can drag down to dismiss), from `sm` up a panel on the right. The close button is
 * at the top right in both, as Figma's Sheet Header draws it.
 *
 * The switch is a viewport media query, not a container query: a sheet is an overlay, so the
 * viewport is its container. `className` styles the scrolling content area, not the frame.
 */
function AdaptiveSheetContent({
  className,
  children,
  wide = false,
  height = "content",
  showCloseButton = true,
  closeLabel = "Close",
  beforeContent,
  container,
  initialFocus,
  ...props
}: SheetPrimitive.Popup.Props & {
  /** `wide`: a wider side panel from `sm` up, for content like a photo; on phones it's the same bottom sheet. */
  wide?: boolean
  /** The phone sheet's height: `content` (the default) or `full`. */
  height?: SheetHeight
  showCloseButton?: boolean
  closeLabel?: string
  /** As on `SheetContent`: rendered between the backdrop and the popup (a desktop app's drag strip). */
  beforeContent?: React.ReactNode
  container?: SheetPrimitive.Portal.Props["container"]
}) {
  const popup = React.useRef<HTMLDivElement>(null)
  const close = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ start: number; offset: number; samples: DragSample[] } | null>(null)
  const context = React.useMemo(() => ({ showCloseButton }), [showCloseButton])
  const scroll = React.useRef<HTMLDivElement>(null)
  const focusFirst = useFocusFirstControl(scroll, "sheet-content")

  // The grabber drags the sheet. Down, it follows the finger 1:1; up, past open, it resists
  // (rubberBand) and stops after OVERPULL_MAX. Let go, it reads the speed of the last moment: far
  // enough down or flicked down, it carries on out, faster for a faster flick; otherwise it settles
  // back on the firm spring. The motion is the `data-release` recipe (styles/motion.css).
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Re-grabbed while settling: it carries on from where it is now, not from rest.
    const el = popup.current
    const now = el ? getComputedStyle(el).translate : "none"
    const from = now && now !== "none" ? Number.parseFloat(now.split(" ")[1] ?? "0") || 0 : 0
    drag.current = { start: e.clientY - from, offset: from, samples: [{ t: e.timeStamp, at: e.clientY }] }
    el?.setAttribute("data-release", "drag")
    if (el) el.style.translate = `0 ${from}px`
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = popup.current
    if (!d || !el) return
    const raw = e.clientY - d.start
    d.offset = raw >= 0 ? raw : rubberBand(raw, OVERPULL_MAX)
    d.samples.push({ t: e.timeStamp, at: e.clientY })
    if (d.samples.length > 16) d.samples.shift()
    el.style.translate = `0 ${d.offset}px`
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    const el = popup.current
    if (!d || !el) return
    const velocity = releaseVelocity(d.samples)
    const settle = () => {
      el.setAttribute("data-release", "settle")
      el.style.translate = ""
      const done = (event: TransitionEvent) => {
        if (event.target !== el || event.propertyName !== "translate") return
        el.removeEventListener("transitionend", done)
        if (el.getAttribute("data-release") === "settle") el.removeAttribute("data-release")
      }
      el.addEventListener("transitionend", done)
    }
    if (shouldDismiss({ offset: d.offset, size: el.offsetHeight, velocity })) {
      el.style.setProperty("--motion-release-share", String(releaseShare(velocity)))
      el.setAttribute("data-release", "dismiss")
      el.style.translate = "0 100%"
      close.current?.querySelector<HTMLElement>('[data-slot="sheet-close"]')?.click()
      // A host that keeps the sheet open (it refuses the close) gets it back, not stranded off-screen.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (el.isConnected && !el.hasAttribute("data-ending-style") && el.getAttribute("data-open") !== null) settle()
        })
      )
      return
    }
    settle()
  }

  return (
    <SheetPortal container={container}>
      <SheetOverlay />
      {beforeContent}
      <SheetPrimitive.Popup
        ref={popup}
        data-slot="sheet-content"
        data-side="adaptive"
        data-height={height}
        initialFocus={initialFocus ?? focusFirst}
        className={cn(
          "bg-surface-raised text-text-body type-body fixed z-50 flex flex-col overflow-hidden outline-none transition duration-(--motion-base) ease-enter data-ending-style:opacity-0 data-starting-style:opacity-0",
          // Compact: anchored to the bottom edge, a rule on top, square.
          "max-sm:rule-t max-sm:inset-x-0 max-sm:bottom-0 max-sm:pt-2 max-sm:data-ending-style:translate-y-full max-sm:data-starting-style:translate-y-full",
          height === "full"
            ? "max-sm:top-(--c-dialog-titlebar-inset) max-sm:pt-[calc(env(safe-area-inset-top)+--spacing(2))]"
            : "max-sm:max-h-(--c-sheet-compact-height)",
          // Regular: a panel on the right, starting below --c-dialog-titlebar-inset (0px by default).
          "sm:rule-l sm:top-(--c-dialog-titlebar-inset) sm:bottom-0 sm:right-0 sm:max-w-full sm:pt-4 sm:data-ending-style:translate-x-10 sm:data-starting-style:translate-x-10",
          wide ? "sm:w-(--c-sheet-wide-width)" : "sm:w-(--c-sheet-regular-width)"
        )}
        {...props}
      >
        <SheetGrabber
          // The popup pads 8 above; the bar's box runs 8 under it, so the header starts 8 below the bar.
          className="mb-0 sm:hidden"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <SheetContentContext.Provider value={context}>
          <div
            ref={scroll}
            data-slot="sheet-scroll"
            className={cn(
              "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain fade-y has-[>[data-sticky]]:[--fade-y-end:0px]",
              // Clear of the home indicator.
              "max-sm:pb-[env(safe-area-inset-bottom)]",
              className
            )}
          >
            {children}
          </div>
        </SheetContentContext.Provider>
        {showCloseButton && (
          <div ref={close} className="contents">
            <SheetCloseButton label={closeLabel} />
          </div>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

/**
 * The top of a sheet (Figma 25. Sheet Header): a `SheetOverline` and a `SheetTitle` in the lead
 * role, beside the close button, 48 tall. The grabber above it belongs to the sheet, and only the
 * adaptive sheet on a phone draws one, because only it drags (Unicron 54).
 */
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { showCloseButton } = React.useContext(SheetContentContext)
  return (
    <div
      data-slot="sheet-header"
      data-close={showCloseButton ? "" : undefined}
      className={cn(
        "flex min-h-control min-w-0 shrink-0 flex-col justify-center px-4",
        // 10 from the edge, the 32 close, and 14 between: 56.
        showCloseButton && "pr-14",
        // A row of SheetHeaderActions as well: one more 48 button and 8 between.
        showCloseButton && "in-[[data-slot=sheet-content]:has([data-slot=sheet-header-actions])]:pr-28",
        className
      )}
      {...props}
    />
  )
}

/**
 * The sheet's own actions (copy a link, pin, open elsewhere), in one row with its close button:
 * pinned beside it at the same top, for `FloatButton size="l"`, centred on the same line as the close
 * button. Put it anywhere inside `SheetContent`. Without a close button
 * (`showCloseButton={false}`), pass `className="right-4"` to take its place.
 */
function SheetHeaderActions({ className, ...props }: React.ComponentProps<"div">) {
  const { notice } = React.useContext(SheetContentContext)
  return (
    <div
      data-slot="sheet-header-actions"
      className={cn("absolute right-12 z-10 flex items-center gap-2", topRightClasses(notice), className)}
      {...props}
    />
  )
}

/** What the sheet holds, under its header: rows, fields, a sentence. 16 from the sides. It scrolls, and never shrinks under one 20px line over its padding. */
function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("flex min-h-9 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain fade-y has-[>[data-sticky]]:[--fade-y-end:0px] px-4 pb-4", className)}
      {...props}
    />
  )
}

function SheetFooter({
  className,
  sticky = false,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Keep the footer pinned to the bottom of whatever scrolls around it (the sheet, or
   * `AdaptiveSheetContent`'s content area), so its actions never scroll out of view. Off by
   * default. The footer is then opaque, so content scrolls under it.
   */
  sticky?: boolean
}) {
  return (
    <div
      data-slot="sheet-footer"
      data-sticky={sticky || undefined}
      className={cn(
        // At the right on a side panel; on a bottom sheet the buttons share the width (Lockdown 11).
        "mt-auto flex flex-wrap items-start justify-end gap-4 px-4 pt-2 pb-4",
        "in-data-[side=bottom]:*:flex-1 in-data-[side=adaptive]:max-sm:*:flex-1",
        // A button with its reason under it fills its half too.
        "in-data-[side=bottom]:[&>[data-slot=button-with-reason]]:items-stretch in-data-[side=adaptive]:max-sm:[&>[data-slot=button-with-reason]]:items-stretch",
        sticky && "bg-surface-raised rule-t sticky bottom-0 z-10",
        className
      )}
      {...props}
    />
  )
}

/** The overline above a sheet's title: what it is about (`MAIL · PERSONAL`). */
function SheetOverline({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="sheet-overline" className={cn("type-overline text-text-label", className)} {...props} />
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("type-lead text-text-body break-words", className)}
      {...props}
    />
  )
}

/**
 * The sentence that describes the sheet to assistive tech. `size="caption"` (the default) is the
 * note Figma draws under a review's rows (Lockdown Mobile / 11: caption role, 13/20, secondary
 * ink). `size="body"` is for a question whose sentence is its whole content.
 */
function SheetDescription({
  className,
  size = "caption",
  ...props
}: SheetPrimitive.Description.Props & { size?: "caption" | "body" }) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      data-size={size}
      className={cn(size === "body" ? "type-body" : "type-caption", "text-text-secondary break-words", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  AdaptiveSheetContent,
  SheetHeader,
  SheetHeaderActions,
  SheetBody,
  SheetFooter,
  SheetOverline,
  SheetTitle,
  SheetDescription,
}
