// Promoted from: snds/warpcore · PR snds/unicron#68 · DSA none
// Promoted from: Seeded in snds/unicron (2026-11 design direction, contract 5.2 and 5.1b #1, #2, #4, #9 to #11, #13, #14; no app PR, no DSA record)
"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { readLength } from "../../lib/length"
import { cn } from "../../lib/utils"
import { DETAIL_MIN_WIDTH, sidebarRailAt, useViewport } from "../use-viewport"
import {
  AppFrameAnnounceContext,
  AppFrameContext,
  frameLayoutFor,
  isBookFold,
  isExpandedWidth,
  isPhoneLayout,
  shrinkFor,
  useAppFrame,
  useBoxViewport,
  useScrollMinimize,
  type AppFrameBack,
  type AppFrameBottomSlots,
  type AppFrameContextValue,
  type AppFrameHead,
  type AppFrameLayout,
  type AppFrameStripState,
  type AppFrameWindowControls,
} from "./app-frame-context"
import { IconButton } from "../icon-button"
import { AppFramePullMark, usePullToRefresh } from "./app-frame-pull"
import { PageHead, type PageHeadProps } from "./page-head"
import { ResizableHandle, ResizablePane, ResizablePanes, useResizablePanesLayout } from "./resizable-panes"
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from "./sheet"

function isDevelopment(): boolean {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
  return env?.NODE_ENV !== "production"
}

let warnedOfNoTheme = false

/**
 * Unicron 4: with no `data-theme` on the root (or on a box around the frame), the tokens fall back
 * to the core's generic default theme. That keeps a production page whole, but in an app it is
 * almost always a missing attribute, so a development build says so once.
 */
function warnOfNoTheme(el: HTMLElement) {
  if (warnedOfNoTheme || !isDevelopment()) return
  if (el.ownerDocument.documentElement.hasAttribute("data-theme") || el.closest("[data-theme]")) return
  warnedOfNoTheme = true
  console.warn(
    '@unicron/ui: no data-theme is set on the root (<html data-theme="…">), so the core\'s generic default theme is in use. Set your app\'s theme: see docs/05-consuming.md (Themes).'
  )
}

/* ── AppFrame ────────────────────────────────────────────────────────────────────────────────── */

export type AppFrameProps = React.ComponentProps<"div"> & {
  /**
   * Pin the shell instead of taking the one the width picks (contract 5.2): a preview, a test.
   * Apps leave it out; the frame parts switch by themselves.
   */
  layout?: AppFrameLayout
  /** Pin the phone's minimized state (a preview of the scrolled chrome). Left out, the content's scroll drives it. */
  minimized?: boolean
  /**
   * A box inside a page instead of the whole screen (the playground, a preview): it measures its
   * own size to pick its shell, and neither locks the page nor follows the keyboard.
   */
  contained?: boolean
  /**
   * Reading at length (Synapse Y-03 "focus"): the list column steps aside at the expanded width
   * so the detail takes the room. The app keeps it, and a toggle with `aria-pressed` drives it.
   */
  focus?: boolean
  /**
   * A desktop app whose window has no title bar of its own: the shell keeps clear of the window's buttons.
   * `mac`: the flush sidebar's and the rail's top row, where the window draws its three. `windows`: the
   * `TitleRow`'s end, where `WindowControls` stands. A phone-width window keeps a 32 strip over everything.
   * Dialogs and sheets start under that strip too.
   */
  windowControls?: AppFrameWindowControls
}

/**
 * The outermost box of an app that fills the screen. It owns everything a device can do to one:
 *
 * - The page can't scroll, so a rotation can't leave it scrolled and hide the app's chrome.
 * - It keeps clear of the notch, the home bar and any keyboard.
 * - Under a keyboard, or on a short screen, it gives the height back to the content.
 *
 * And it picks the shell from the width (contract 5.2), so an app writes one composition and no
 * shell CSS. Every part draws itself only where it belongs:
 *
 * - Phone (under 600): `AppFrameTopRow`, `AppFrameMain`, `AppFrameAccessory`, `AppFrameBottomRow`.
 *   The chrome floats over full-bleed content; scrolling minimizes it (`useScrollMinimize`).
 * - Short screens (a phone on its side): the bottom row stands at the trailing edge as a column.
 * - Medium (600 to 1023): `AppFrameSidebar` as its rail (or `AppFrameTopBar`), the status line,
 *   one content column; a detail is a pushed screen.
 * - Expanded (1024 up): the sidebar or the top bar, the status line, list + detail side by side.
 */
function AppFrame({ layout: pinnedLayout, minimized: pinnedMinimized, contained = false, focus = false, windowControls, className, style, children, ...props }: AppFrameProps) {
  const screen = useViewport()
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const measured = useBoxViewport(box, contained)
  const viewport = contained ? (measured ?? screen) : screen
  const layout = pinnedLayout ?? frameLayoutFor(viewport)
  const phone = isPhoneLayout(layout)
  const foldBook = isBookFold(viewport)
  const wide = viewport.widthClass === "wide" || viewport.widthClass === "ultrawide"

  // The list + detail shrink order (C8): the sidebar's rail first, then the detail pushed.
  const [sidebar, setSidebarState] = React.useState<{ collapsed: boolean; flush?: boolean } | null>(null)
  const setSidebar = React.useCallback((next: { collapsed: boolean; flush?: boolean } | null) => {
    setSidebarState((prev) =>
      prev?.collapsed === next?.collapsed && Boolean(prev?.flush) === Boolean(next?.flush) && (prev === null) === (next === null) ? prev : next
    )
  }, [])
  const [parts, setParts] = React.useState({ list: 0, detail: 0 })
  const registerSplitPart = React.useCallback((part: "list" | "detail") => {
    setParts((p) => ({ ...p, [part]: p[part] + 1 }))
    return () => setParts((p) => ({ ...p, [part]: p[part] - 1 }))
  }, [])
  // The knobs, read once the frame's box is on the page (the stylesheet is there by then).
  const knobs = React.useMemo(
    () =>
      box
        ? {
            sidebarWidth: readLength(box, "--c-app-frame-sidebar-width", SHRINK_FALLBACK.sidebarWidth),
            railWidth: readLength(box, "--c-app-frame-sidebar-rail", SHRINK_FALLBACK.railWidth),
            flushWidth: readLength(box, "--c-app-frame-sidebar-flush-width", SHRINK_FALLBACK.flushWidth),
            flushRail: readLength(box, "--c-app-frame-sidebar-flush-rail", SHRINK_FALLBACK.flushRail),
            listMin: readLength(box, "--c-app-frame-list-compact", SHRINK_FALLBACK.listMin),
            gap: readLength(box, "--c-app-frame-split-gap", SHRINK_FALLBACK.gap),
            detailMin: readLength(box, "--c-app-frame-detail-min", SHRINK_FALLBACK.detailMin),
          }
        : SHRINK_FALLBACK,
    [box]
  )
  const flushSidebar = Boolean(sidebar?.flush)
  // 1024 to 1099 the sidebar is its rail on every screen, list + detail or not (Unicron 74).
  const railBand = layout === "expanded" && sidebarRailAt(viewport.width)
  const shrink =
    layout === "expanded" && parts.list > 0 && parts.detail > 0
      ? shrinkFor({
          width: viewport.width,
          // The 2.0 sidebar is edge to edge: no page gutters, and nothing between it and the content.
          gutter: flushSidebar ? 0 : wide ? GUTTER_WIDE : GUTTER,
          sidebar: sidebar ? (sidebar.collapsed ? "rail" : "full") : "none",
          sidebarGap: flushSidebar ? 0 : GUTTER,
          ...knobs,
          ...(flushSidebar && { sidebarWidth: knobs.flushWidth, railWidth: knobs.flushRail }),
        })
      : "none"
  const titleOverRail = windowControls === "mac" && flushSidebar && (layout === "medium" || shrink !== "none" || railBand || Boolean(sidebar?.collapsed))
  const split = (layout === "expanded" && shrink !== "push") || (foldBook && !phone)

  const [scroller, setScroller] = React.useState<HTMLElement | null>(null)
  const scrolled = useScrollMinimize(scroller, { enabled: phone && pinnedMinimized === undefined })
  const minimized = phone && (pinnedMinimized ?? scrolled)

  const [head, setHead] = React.useState<AppFrameHead | null>(null)
  const [topSlot, setTopSlot] = React.useState<HTMLElement | null>(null)
  const [barSlot, setBarSlot] = React.useState<HTMLElement | null>(null)
  const [bottom, setBottom] = React.useState<AppFrameBottomSlots | null>(null)
  const [railTop, setRailTop] = React.useState<HTMLDivElement | null>(null)
  const [railBottom, setRailBottom] = React.useState<HTMLDivElement | null>(null)
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [back, setBack] = React.useState<AppFrameBack | null>(null)
  const [clearance, setClearanceState] = React.useState({ top: 0, bottom: 0 })
  const setClearance = React.useCallback((edge: "top" | "bottom", px: number) => {
    setClearanceState((c) => (c[edge] === px ? c : { ...c, [edge]: px }))
  }, [])

  // The status strip and the toasts (C6): the first strip that shows is the one that counts.
  const [strips, setStrips] = React.useState<readonly (readonly [string, AppFrameStripState])[]>([])
  const setStrip = React.useCallback((id: string, state: AppFrameStripState | null) => {
    setStrips((list) => {
      const at = list.findIndex(([key]) => key === id)
      if (state === null) return at < 0 ? list : list.filter(([key]) => key !== id)
      if (at >= 0 && list[at][1] === state) return list
      if (at >= 0) return list.map((entry, i) => (i === at ? ([id, state] as const) : entry))
      return [...list, [id, state] as const]
    })
  }, [])
  const strip: AppFrameStripState = strips[0]?.[1] ?? "none"
  const [toastShowing, setToastShowing] = React.useState(false)
  const [bottomBar, setBottomBar] = React.useState<HTMLElement | null>(null)
  const [mainArea, setMainArea] = React.useState<HTMLElement | null>(null)
  const [toastBox, setToastBox] = React.useState<ToastBox | null>(null)

  // The one polite region (C7): sentences from the status parts, said once.
  const [said, setSaid] = React.useState("")
  const pending = React.useRef<string[]>([])
  const flush = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(flush.current), [])
  const announce = React.useCallback((message: string) => {
    pending.current.push(message)
    if (flush.current !== undefined) return
    // Sentences that arrive together are said together, in order, once each.
    flush.current = setTimeout(() => {
      flush.current = undefined
      const words = Array.from(new Set(pending.current)).join(" ")
      pending.current = []
      setSaid((prev) => (prev === words ? `${words}\u00a0` : words))
    }, 0)
  }, [])

  React.useEffect(() => {
    if (box) warnOfNoTheme(box)
  }, [box])

  // Layers are drawn outside the frame, so what they clear is set on the page's root (index.css).
  React.useLayoutEffect(() => {
    if (contained || !windowControls) return
    const root = document.documentElement
    root.setAttribute("data-window-controls", windowControls)
    return () => root.removeAttribute("data-window-controls")
  }, [contained, windowControls])

  const keyboardOpen = !contained && viewport.keyboardOpen
  const tight = !contained && viewport.room !== "full"

  // iOS pans the page to show a focused field and can keep that pan through a rotation. Everything
  // here already stays in view, so put it back whenever the screen changes.
  React.useLayoutEffect(() => {
    if (contained) return
    if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0)
  }, [screen, contained])

  const context = React.useMemo<AppFrameContextValue>(
    () => ({
      framed: true,
      layout,
      phone,
      windowControls,
      titleOverRail,
      width: viewport.widthClass,
      split,
      foldBook,
      keyboardOpen,
      tight,
      minimized,
      setScroller,
      head,
      setHead,
      topSlot,
      setTopSlot,
      barSlot,
      setBarSlot,
      bottom,
      setBottom,
      rail: { top: railTop, bottom: railBottom },
      detailOpen,
      setDetailOpen,
      back,
      setBack,
      focus,
      setClearance,
      shrink,
      sidebarRail: shrink !== "none" || railBand,
      setSidebar,
      registerSplitPart,
      strip,
      setStrip,
      toastShowing,
      setToastShowing,
      setBottomBar,
      setMainArea,
    }),
    [
      layout,
      phone,
      windowControls,
      titleOverRail,
      viewport.widthClass,
      split,
      foldBook,
      keyboardOpen,
      tight,
      minimized,
      head,
      topSlot,
      barSlot,
      bottom,
      railTop,
      railBottom,
      detailOpen,
      back,
      focus,
      setClearance,
      shrink,
      railBand,
      setSidebar,
      registerSplitPart,
      strip,
      setStrip,
      toastShowing,
      setBottomBar,
      setMainArea,
    ]
  )

  // Where a toast goes (C6), measured off the frame's own box, so a contained frame (which is the
  // containing block of its fixed descendants) places its toasts inside itself:
  // - phone: 16 from the sides, as wide as the strip. The bottom is just above a strip that shows
  //   over the bottom row (a needs-you strip, offline: Synapse 10, Vale 15), which stays shown; with
  //   none, just above the bottom row's bar (the strip's slot), or 16 from the foot with no row.
  //   The top just under the top row.
  // - desktop: the bottom left of the content, 24 above the screen's foot.
  React.useLayoutEffect(() => {
    if (!box) return
    const standingStrip = () =>
      Array.from(box.querySelectorAll<HTMLElement>('[data-slot="app-frame-strip"] > [data-slot="accessory"]')).find(
        (el) => el.getBoundingClientRect().height > 0
      ) ?? null
    const measure = () => {
      const frameBox = box.getBoundingClientRect()
      const inset = readLength(box, "--c-toaster-offset-compact", 16)
      let next: ToastBox
      if (phone) {
        const top = box.querySelector('[data-slot="app-frame-top-row"]')?.getBoundingClientRect()
        const bar = bottomBar?.isConnected ? bottomBar.getBoundingClientRect() : null
        const standing = standingStrip()?.getBoundingClientRect() ?? null
        const gap = readLength(box, "--c-toaster-gap", 8)
        const floor = standing ?? (bar && bar.height > 0 ? bar : null)
        next = {
          left: inset,
          width: Math.max(0, frameBox.width - 2 * inset),
          bottom: floor ? frameBox.bottom - floor.top + gap : inset,
          top: top && top.height > 0 ? top.bottom - frameBox.top : inset,
        }
      } else {
        const area = mainArea?.isConnected ? mainArea.getBoundingClientRect() : null
        next = {
          left: area ? area.left - frameBox.left : readLength(box, "--c-toaster-offset", 24),
          width: null,
          bottom: area ? Math.max(0, frameBox.bottom - area.bottom) + readLength(box, "--c-toaster-offset", 24) : readLength(box, "--c-toaster-offset", 24),
          top: readLength(box, "--c-toaster-offset", 24),
        }
      }
      const round = (n: number | null) => (n === null ? null : Math.round(n))
      setToastBox((prev) =>
        prev && prev.left === round(next.left) && prev.width === round(next.width) && prev.bottom === round(next.bottom) && prev.top === round(next.top)
          ? prev
          : { left: round(next.left)!, width: round(next.width), bottom: round(next.bottom)!, top: round(next.top)! }
      )
    }
    measure()
    if (typeof ResizeObserver !== "function") return
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    if (bottomBar) observer.observe(bottomBar)
    if (mainArea) observer.observe(mainArea)
    const standing = phone ? standingStrip() : null
    if (standing) observer.observe(standing)
    return () => observer.disconnect()
  }, [box, phone, bottomBar, mainArea, clearance, minimized, layout, strip])

  // Where a dialog centres: on the content, not on the window (Sean, 2026-12-22: centred on the window, a
  // dialog sat left of everything behind it, by half the sidebar). A dialog renders on <body>, so how far
  // the content's middle is from the window's goes on the root, where the Dialog reads it.
  React.useLayoutEffect(() => {
    if (contained || phone || !mainArea) return
    const root = document.documentElement
    const measure = () => {
      const area = mainArea.getBoundingClientRect()
      root.style.setProperty("--overlay-shift", `${Math.round((area.left + area.right - root.clientWidth) / 2)}px`)
    }
    measure()
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null
    observer?.observe(mainArea)
    return () => {
      observer?.disconnect()
      root.style.removeProperty("--overlay-shift")
    }
  }, [contained, phone, mainArea])

  return (
    <div
      ref={setBox}
      // The stylesheet's app-frame rules (fixed to the screen, the page lock, the safe areas, the
      // keyboard) belong to the screen's frame only; a contained one is a plain box.
      data-slot={contained ? "app-frame-contained" : "app-frame"}
      data-layout={layout}
      data-minimized={minimized ? "" : undefined}
      data-keyboard={keyboardOpen ? "open" : undefined}
      data-room={contained ? "full" : viewport.room}
      data-nav={viewport.navPlacement}
      data-window-controls={windowControls}
      data-shrink={shrink === "none" ? undefined : shrink}
      data-strip={phone && strip !== "none" ? strip : undefined}
      className={cn(
        "group/frame text-foreground",
        // A contained frame holds its own fixed layers (its toasts): `contain: paint` makes it their box.
        contained && "relative isolate grid h-full w-full overflow-hidden bg-surface-ground [contain:paint]",
        className
      )}
      style={
        {
          ...(!contained && viewport.pageHeight > 0 && { "--viewport-page-height": `${viewport.pageHeight}px` }),
          ...(!contained && {
            "--viewport-keyboard-inset": `${viewport.keyboardInset}px`,
            "--viewport-offset-top": `${viewport.offsetTop}px`,
          }),
          "--app-frame-top-clear": `${clearance.top}px`,
          "--app-frame-bottom-clear": `${clearance.bottom}px`,
          // Read by the Toaster inside the frame (C6).
          ...(toastBox && {
            "--frame-toast-left": `${toastBox.left}px`,
            "--frame-toast-bottom": `${toastBox.bottom}px`,
            "--frame-toast-top": `${toastBox.top}px`,
            ...(toastBox.width !== null && { "--frame-toast-width": `${toastBox.width}px` }),
          }),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <AppFrameContext.Provider value={context}>
        <AppFrameAnnounceContext.Provider value={announce}>
        <div
          data-slot="app-frame-body"
          data-flush={flushSidebar ? "" : undefined}
          className={cn(
            // One cell: the whole frame. The stylesheet's grid places nothing else.
            "relative col-[1/-1] row-[1/-1] min-h-0 min-w-0 bg-surface-ground",
            phone
              ? "overflow-hidden"
              : // Sidebar on the left the whole height; the status line or top bar over the content.
                cn(
                  "grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)]",
                  titleOverRail ? "[grid-template-areas:'header_header'_'sidebar_main']" : "[grid-template-areas:'sidebar_header'_'sidebar_main']",
                  // The page gutters: 48 at 1440 as every desktop frame draws them, 24 below 1280.
                  // None beside the 2.0 sidebar, which runs edge to edge (AppFrameSidebar flush).
                  flushSidebar ? "px-0" : wide ? "px-12" : "px-6"
                )
          )}
        >
          {children}
          {layout === "rail" ? (
            // The short screen's trailing column (Warpcore U-03): the top row's buttons at the top,
            // the bottom row's search, tab bar and create at the foot. 16 from each edge. The column
            // has a floor: its buttons never shrink, and where the height cannot hold everything
            // (four 44px tabs need about 400) the foot gives way through its tab bar, which scrolls
            // and keeps every tab at 44 (Unicron 29). So create, the app's primary action, is
            // always on screen.
            <div
              data-slot="app-frame-rail"
              className={cn(
                "pointer-events-none absolute inset-y-0 end-0 z-20 flex w-[calc(var(--spacing-control)+--spacing(8))] flex-col justify-between gap-2 p-4",
                keyboardOpen && "hidden"
              )}
            >
              <div ref={setRailTop} data-slot="app-frame-rail-top" className="pointer-events-auto flex shrink-0 flex-col items-center gap-2" />
              <div ref={setRailBottom} data-slot="app-frame-rail-bottom" className="pointer-events-auto flex min-h-0 shrink flex-col items-center gap-2" />
            </div>
          ) : null}
        </div>
        {/* The frame's one polite region (C7): status parts say their sentence here, once. */}
        <div data-slot="app-frame-announcer" role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {said}
        </div>
        </AppFrameAnnounceContext.Provider>
      </AppFrameContext.Provider>
    </div>
  )
}

/** Where the frame puts its toasts, in px from its own box (C6). `width` only on a phone. */
interface ToastBox {
  left: number
  width: number | null
  bottom: number
  top: number
}

/** The page gutters (24, 48 from the wide width) and the sidebar's space to the content: the spacing scale. */
const GUTTER = 24
const GUTTER_WIDE = 48
/** The shrink knobs' values without the stylesheet (C8): sidebar 204, rail 48 (the 2.0 sidebar 240 and 56), list 320, gap 24, detail 480. */
const SHRINK_FALLBACK = { sidebarWidth: 204, railWidth: 48, flushWidth: 240, flushRail: 56, listMin: 320, gap: 24, detailMin: 480 }

/* ── Content ─────────────────────────────────────────────────────────────────────────────────── */

/**
 * The content. Holds the columns: `AppFrameList`, `AppFrameDetail`, `AppFrameColumn`, and beside
 * them `AppFrameSidePanel`, `ContextPanel`, `AppFrameCompanion`; `AppFramePeek` lays over them.
 *
 * On a phone it fills the screen under the floating chrome (each column scrolls under it, padded
 * clear of it). On a desktop its columns stand side by side and run its full height, from the header's
 * rule to the window's foot, so the rule between two columns and each column's scroll bar meet both
 * edges. Each column keeps its content 32 below the header and 24 above the foot with its own padding.
 */
function AppFrameMain({ className, children, ...props }: React.ComponentProps<"main">) {
  const frame = useAppFrame()
  const { setMainArea } = frame
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  React.useLayoutEffect(() => {
    if (!el) return
    setMainArea(el)
    return () => setMainArea(null)
  }, [el, setMainArea])
  return (
    <main
      ref={setEl}
      data-slot="app-frame-main"
      data-layout={frame.layout}
      className={cn("min-h-0 min-w-0", frame.phone ? "absolute inset-0" : "flex [grid-area:main]", className)}
      {...props}
    >
      <div
        // A book-pose fold: the stylesheet's FoldPanes grid puts the first column on one side and
        // the last on the other, with the hinge between.
        data-slot={frame.foldBook && !frame.phone ? "fold-panes" : "app-frame-columns"}
        data-split={frame.foldBook && !frame.phone ? "columns" : undefined}
        className="relative flex h-full min-h-0 min-w-0 flex-1"
      >
        {children}
      </div>
    </main>
  )
}

type ColumnKind = "side" | "content"

interface ColumnContextValue {
  /** The column shows now (a pushed-away list is still mounted, but not shown). */
  shown: boolean
}

const ColumnContext = React.createContext<ColumnContextValue | null>(null)

/**
 * The room a desktop content column keeps past the content line when it is the last one: 16 of the
 * page gutter (24 at least), taken with a negative margin and given back as padding. A fixed-width
 * column adds the same 16 to its width (`AppFrameDetail size="narrow"`). Beside the flush 2.0
 * sidebar there is no gutter to take it from: the column keeps 4 inside its own box, as at its
 * start, so it and its scroll bar end at the window's edge and a centred column stays centred.
 */
const LAST_COLUMN_ROOM = "last:-me-4 last:pe-4 [[data-flush]_&]:last:me-0 [[data-flush]_&]:last:pe-1"

/**
 * The room a desktop column keeps before its content when no shown column stands before it: 4px,
 * a focus ring's reach (2px wide, 2px clear of its control). A control at the column's start edge
 * (the first filter chip of a list) drew its ring into the column's own clip and lost its start
 * side. The box steps back by --column-start-room with a negative margin and gives it back as
 * padding, so the content starts where it did. A column that follows a shown one has its 12 or 24
 * to the rule instead, and no extra room. A fixed-width column adds the variable to its width.
 * Beside the flush sidebar it keeps the padding without the step back, as `LAST_COLUMN_ROOM` does.
 */
const START_COLUMN_ROOM =
  "[--column-start-room:--spacing(1)] [[data-column][data-shown]+&]:[--column-start-room:0px] -ms-(--column-start-room) ps-(--column-start-room) [[data-flush]_&]:ms-0"

/** Whether the column the part sits in is showing. True outside a column. */
export function useAppFrameColumnShown(): boolean {
  return React.useContext(ColumnContext)?.shown ?? true
}

/**
 * The classes and behaviour every column shares. A column shown on a phone scrolls under the
 * floating chrome and drives its minimize; a column not shown stays mounted (its scroll place and
 * its state survive) but is invisible and inert. On a desktop, a column that follows a shown one
 * draws the rule at its start; the padding to the rule is 12 on a side column (a list, a panel)
 * and 24 on a content column, as the frames draw (Vale: list to x 708, rule at 720, detail at 744).
 * The last content column keeps room past the content line (`LAST_COLUMN_ROOM`).
 */
function useColumn(kind: ColumnKind, shown: boolean, onRefresh?: () => unknown, bleed = false) {
  const frame = useAppFrame()
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  const { setScroller } = frame
  const drives = frame.phone && shown
  // Pull to refresh (C9): on the phone's shown column only, the frame's main scroller there.
  const pull = usePullToRefresh(el, { onRefresh, enabled: drives })

  React.useLayoutEffect(() => {
    if (!drives || !el) return
    setScroller(el)
    return () => setScroller(null)
  }, [drives, el, setScroller])

  const className = cn(
    "min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain",
    frame.phone
      ? cn(
          "absolute inset-0",
          // Clear of the floating chrome; a focused field scrolls clear of it too.
          "pt-(--app-frame-top-clear) pb-(--app-frame-bottom-clear) scroll-pt-(--app-frame-top-clear) scroll-pb-(--app-frame-bottom-clear)",
          // The short screen's trailing column: 16 + 48 + 16.
          frame.layout === "rail" && "pe-20",
          // At the top a finger pulling down is the pull's, not the browser's bounce; zoom stays (C9).
          pull.active && "data-pull-ready:touch-pan-x data-pull-ready:touch-pan-down data-pull-ready:touch-pinch-zoom",
          // Let go: the content goes back on the state role (snaps under reduced motion).
          pull.active && "data-pull-release:transition-transform data-pull-release:duration-(--motion-state) data-pull-release:ease-(--motion-ease-move)"
        )
      : cn(
          // The full height of the content area; the content starts 32 below the header and ends 24 above the
          // foot. The column scrolls under its own fades, and a focused control scrolls clear of them.
          "h-full",
          !bleed && "pt-8 pb-6 fade-y scroll-py-9",
          !shown && "absolute inset-y-0 start-0 w-full",
          // The fade is a mask, and the rule is painted by the same box: its strip stays out of the mask.
          "[[data-column][data-shown]+&]:[--fade-y-keep:var(--stroke-rule)]",
          shown && START_COLUMN_ROOM,
          kind === "side"
            ? // The 12 to the rule is kept only while a shown column follows. Alone (a list at medium
              // width, its detail pushed away) the rows reach the content line, where the header's
              // rule ends, instead of stopping 12 short of it.
              "has-[+[data-column][data-shown]]:pe-3 [[data-column][data-shown]+&]:ps-3 [[data-column][data-shown]+&]:rule-l"
            : "has-[+[data-column][data-shown]]:pe-6 [[data-column][data-shown]+&]:ps-6 [[data-column][data-shown]+&]:rule-l",
          // The last content column ends at the content line, and its own clip (overflow-x) would
          // end there too: a row action that reaches past the row's end (a Field Row's Copy, the
          // trailing ⋯) and any focus ring at that edge would be cut. So its box keeps 16 of the
          // page gutter (the action's 12 and the ring's 4); the content is exactly as wide as before.
          kind === "content" && shown && LAST_COLUMN_ROOM,
          // Content that scrolls inside itself reaches the column's end, so its scroll bar stands at the edge or the rule.
          bleed && "has-[+[data-column][data-shown]]:pe-0 [[data-flush]_&]:[--column-start-room:0px] [[data-flush]_&]:last:pe-0"
        ),
    !shown && "pointer-events-none invisible"
  )

  return {
    attach: setEl,
    className,
    attrs: {
      "data-column": kind,
      "data-shown": shown ? "" : undefined,
      inert: !shown || undefined,
      "aria-hidden": shown ? undefined : true,
      "aria-busy": pull.state === "busy" || undefined,
    },
    context: { shown },
    /** The mark a pull shows in its gap; render it first in the column. */
    pullMark: pull.active ? <AppFramePullMark state={pull.state} reduced={pull.reduced} /> : null,
  }
}

/** A list or a detail says it is there while mounted, so the frame's shrink order applies (C8). */
function useSplitPart(part: "list" | "detail") {
  const { registerSplitPart } = useAppFrame()
  React.useLayoutEffect(() => registerSplitPart(part), [part, registerSplitPart])
}

/** What every column takes for pull to refresh (C9). */
export interface AppFrameRefreshProps {
  /**
   * On a phone, a pull down from the top of this column past 64 runs it (contract 5.1c C9). Return
   * a promise to keep the column `aria-busy` until it settles, and show the app's live status in the
   * status strip meanwhile. It is a gesture: keep a plain "Check again" action too (decisions §8).
   */
  onRefresh?: () => unknown
}

export type AppFrameListSize = "default" | "narrow" | "fill"

export type AppFrameListProps = React.ComponentProps<"section"> &
  AppFrameRefreshProps & {
  /**
   * `default`: 432 beside the detail (the sidebar apps; 320 in an expanded window under 1280).
   * `narrow`: 270 (Warpcore's chat list). `fill`: the list takes the room and the detail is narrow
   * (Warpcore's Tasks and Docs).
   */
  size?: AppFrameListSize
  /** As `AppFrameColumn bleed`: no room of its own above and below, and no fade, for content that scrolls inside itself. */
  bleed?: boolean
}

/**
 * The list column. At the expanded width it stands beside the detail; narrower, it is the screen
 * until a detail is pushed over it (`AppFrameDetail open`), and it comes back with its scroll place.
 * Name it (`aria-label`) when the page has more than one list.
 */
function AppFrameList({ size = "default", bleed = false, onRefresh, className, children, ...props }: AppFrameListProps) {
  const frame = useAppFrame()
  useSplitPart("list")
  const shown = frame.split ? !frame.focus : !frame.detailOpen
  const { attach, className: columnClass, attrs, context, pullMark } = useColumn("side", shown, onRefresh, bleed)
  const wide = frame.width === "wide" || frame.width === "ultrawide"
  return (
    <ColumnContext.Provider value={context}>
      <section
        ref={attach}
        data-slot="app-frame-list"
        data-size={size}
        {...attrs}
        className={cn(
          columnClass,
          !frame.phone && frame.split && shown && (size === "fill" ? "flex-1" : "shrink-0"),
          // Its own width, the 12 to the rule after it, and the start room when it is the first column.
          !frame.phone &&
            frame.split &&
            size === "default" &&
            (wide
              ? "w-[calc(var(--c-app-frame-list)+--spacing(3)+var(--column-start-room,0px))]"
              : "w-[calc(var(--c-app-frame-list-compact)+--spacing(3)+var(--column-start-room,0px))]"),
          !frame.phone && frame.split && size === "narrow" && "w-[calc(var(--c-app-frame-list-narrow)+--spacing(3)+var(--column-start-room,0px))]",
          !frame.phone && !frame.split && shown && "flex-1",
          className
        )}
        {...props}
      >
        {pullMark}
        {children}
      </section>
    </ColumnContext.Provider>
  )
}

export type AppFrameDetailProps = React.ComponentProps<"section"> &
  AppFrameRefreshProps & {
  /**
   * Something is open. Narrower than expanded the detail is then pushed over the list; at the
   * expanded width it always stands beside it (show "Nothing open." when nothing is, decisions §9).
   */
  open?: boolean
  /**
   * The way back from a pushed detail. At medium width the frame puts it in the status line's
   * leading slot (decisions §14); on a phone the app's `TopBar` takes it.
   */
  onBack?: () => void
  /** The back button's name. Default "Back". */
  backLabel?: string
  /** `fill` (default): the detail takes the room. `narrow`: 534 beside a list that fills (Warpcore). */
  size?: "fill" | "narrow"
  /** As `AppFrameColumn bleed`: no room of its own above and below, and no fade, for content that scrolls inside itself. */
  bleed?: boolean
}

/** The detail column: what is open, beside the list or pushed over it. */
function AppFrameDetail({ open = false, onBack, backLabel = "Back", size = "fill", bleed = false, onRefresh, className, children, ...props }: AppFrameDetailProps) {
  const frame = useAppFrame()
  useSplitPart("detail")
  const shown = frame.split || open
  const { attach, className: columnClass, attrs, context, pullMark } = useColumn("content", shown, onRefresh, bleed)
  const { setDetailOpen, setBack } = frame
  const pushed = !frame.split && open

  React.useLayoutEffect(() => {
    setDetailOpen(pushed)
    return () => setDetailOpen(false)
  }, [pushed, setDetailOpen])

  const latestBack = React.useRef(onBack)
  React.useLayoutEffect(() => {
    latestBack.current = onBack
  })
  const hasBack = Boolean(onBack)
  React.useLayoutEffect(() => {
    if (!pushed || !hasBack) return
    setBack({ label: backLabel, onBack: () => latestBack.current?.() })
    return () => setBack(null)
  }, [pushed, hasBack, backLabel, setBack])

  return (
    <ColumnContext.Provider value={context}>
      <section
        ref={attach}
        data-slot="app-frame-detail"
        data-size={size}
        data-pushed={pushed ? "" : undefined}
        {...attrs}
        className={cn(
          columnClass,
          !frame.phone &&
            shown &&
            (frame.split && size === "narrow"
              ? // 24 to the rule at its start; as the last column, 16 more for the room past the content line.
                "w-[calc(var(--c-app-frame-detail-narrow)+--spacing(6)+var(--column-start-room,0px))] last:w-[calc(var(--c-app-frame-detail-narrow)+--spacing(10)+var(--column-start-room,0px))] shrink-0"
              : "flex-1"),
          className
        )}
        {...props}
      >
        {pullMark}
        {children}
      </section>
    </ColumnContext.Provider>
  )
}

export type AppFrameColumnProps = React.ComponentProps<"section"> &
  AppFrameRefreshProps & {
  /** Center the content in the reading column (720 at most): a page to read, a form, a chat. */
  reading?: boolean
  /**
   * Center the content in the list column (768 at most): a page that lists (Chats, Projects, Search).
   * Every page then has one centred column, never a list edge to edge (Warpcore page review, 2026-11-28).
   */
  list?: boolean
  /**
   * No room of the column's own above and below its content on a desktop, and no fade: for a column that
   * holds a full-height panel, or scrolls inside itself. The content keeps its own room: pad it with
   * `pt-8 pb-6` where it should sit as in any other column.
   */
  bleed?: boolean
}

/**
 * A content column that is always the screen: a page with one column (Search, Spend, Overview), or
 * the conversation between a chat list and a context panel. It fills the room.
 */
function AppFrameColumn({ reading = false, list = false, bleed = false, onRefresh, className, children, ...props }: AppFrameColumnProps) {
  const frame = useAppFrame()
  const { attach, className: columnClass, attrs, context, pullMark } = useColumn("content", true, onRefresh, bleed)
  return (
    <ColumnContext.Provider value={context}>
      <section
        ref={attach}
        data-slot="app-frame-column"
        {...attrs}
        data-bleed={bleed && !frame.phone ? "" : undefined}
        className={cn(columnClass, !frame.phone && "flex-1", className)}
        {...props}
      >
        {pullMark}
        {list ? <AppFrameReading size="list">{children}</AppFrameReading> : reading ? <AppFrameReading>{children}</AppFrameReading> : children}
      </section>
    </ColumnContext.Provider>
  )
}

/**
 * The reading column: centred, 720 at most (UX Patterns: 720 to 768), the phone's 16 on each side.
 * `size="list"` is the list column, 768 at most, for a page that lists.
 */
function AppFrameReading({ size = "reading", className, ...props }: React.ComponentProps<"div"> & { size?: "reading" | "list" }) {
  const frame = useAppFrame()
  return (
    <InsetContext.Provider value={true}>
      <div
        data-slot="app-frame-reading"
        data-size={size}
        className={cn("mx-auto w-full", size === "list" ? "max-w-(--c-app-frame-list-column)" : "max-w-(--c-app-frame-reading)", frame.phone && "px-4", className)}
        {...props}
      />
    </InsetContext.Provider>
  )
}

/** Inside an inset (or the reading column) the phone's 16 is already kept. */
const InsetContext = React.createContext(false)

export type AppFrameInsetProps = React.ComponentProps<"div"> & {
  /**
   * Fill the column's height as a column of its own, so the last thing in it can sit at the
   * column's foot (Vale's reply field, Warpcore's needs-you block): give that thing `mt-auto`, or
   * let a child grow.
   */
  fill?: boolean
}

/**
 * Content that is not a full-bleed row: on a phone it keeps the 16 from the screen's edges the
 * frames draw (the page head, a chip row, a form); on a desktop the column's own edge is the line.
 */
function AppFrameInset({ fill = false, className, ...props }: AppFrameInsetProps) {
  const frame = useAppFrame()
  const nested = React.useContext(InsetContext)
  return (
    <InsetContext.Provider value={true}>
      <div data-slot="app-frame-inset" className={cn(frame.phone && !nested && "px-4", fill && "flex min-h-full flex-col", className)} {...props} />
    </InsetContext.Provider>
  )
}

export type AppFramePageHeadProps = PageHeadProps & {
  /**
   * The space under the head, before what it heads.
   * - `md` (default): the space between a head and the list or page under it: 32 on a desktop, 16
   *   on a phone.
   * - `sm`: 16, for a head whose first block belongs with it (Lockdown's needs-you under "Steam").
   * - `none`: no space. For a head that is one block of a stack whose own gap separates the blocks
   *   (a detail: the meta, the title, the summary, the body). With the default there, the head's
   *   32 stacked on the stack's gap and the title sat twice as far from its own content as the
   *   blocks sat from each other (rules.md 5.4: never more space inside a group than between two).
   */
  gap?: "none" | "sm" | "md"
  /**
   * What belongs to the head and sits right under its title, in the same group: a row of filter
   * chips, 16 under the title. With it, the `md` space under the head is 28 on a desktop, as
   * Warpcore Desktop / 01 draws them (the head ends at y 180, chips at y 196, the first row at
   * y 248); on a phone it stays 16 (Mobile / 06: chips at y 200, the first row at y 240).
   */
  below?: React.ReactNode
  /**
   * The desktop title row already names this page (a top-level page: Chats, Projects, Settings).
   * On a desktop the head then draws no title (it stays the page's `h1` for screen readers), its
   * actions stand at the end of the title row, and only `below` (the filter chips) is drawn, so
   * the page starts with what it lists, as in Claude (Sean, 2026-11-28 page review). A phone is
   * unchanged. Without a `TitleRow` on screen the head draws as before.
   */
  bar?: boolean
}

/**
 * The page head of a column: `PageHead`, with the space the frames draw around it, and wired to the
 * phone's chrome. While its column shows, its title (and switcher) is the small centred title the
 * top row shows once the page has scrolled; on a short screen it draws in that collapsed form.
 * `gap` sets the space under it and `below` holds a chip row that belongs to it, so an app never
 * needs a class to place a head.
 */
function AppFramePageHead({ title, switcher, collapsed, gap = "md", below, size, actions, bar, className, ...props }: AppFramePageHeadProps) {
  const frame = useAppFrame()
  const shown = useAppFrameColumnShown()
  const { setHead, setTopSlot } = frame
  const registers = frame.phone && shown
  // A phone's display sizes stand at `phone` (large-title, 28/34): the display sizes took a quarter
  // of the screen, and the canvases draw a tab root's title at 28 with its actions on its row
  // (Sean, 2026-11-27).
  const shownSize = frame.phone && (size === undefined || size === "lg" || size === "md") ? "phone" : size
  // The top row's actions stand here while the page rests (`AppFrameTopRow`).
  const slot = registers ? <span ref={setTopSlot} data-slot="app-frame-page-head-top-actions" className="flex items-center gap-2" /> : null

  const latest = React.useRef(switcher)
  React.useLayoutEffect(() => {
    latest.current = switcher
  })
  const switcherLabel = switcher?.label
  const swipes = Boolean(switcher?.onSwipe)
  const popup = switcher?.["aria-haspopup"]

  React.useLayoutEffect(() => {
    if (!registers) return
    setHead({
      title,
      // The latest handlers, through a stable object: the head's own props change every render.
      switcher:
        switcherLabel !== undefined
          ? {
              label: switcherLabel,
              "aria-haspopup": popup,
              onClick: (event) => latest.current?.onClick?.(event),
              onSwipe: swipes ? (direction) => latest.current?.onSwipe?.(direction) : undefined,
            }
          : undefined,
    })
    return () => setHead(null)
  }, [registers, title, switcherLabel, swipes, popup, setHead])

  const inset = React.useContext(InsetContext)
  const hasBelow = below !== undefined && below !== null && below !== false
  // A conversation's head (`xs`: an overline over a lead title, 52 tall) stands centred on the row
  // of 44px controls the columns beside it start with (the chat list's button, the context panel's
  // collapse), so it starts 12 above a column's page-head line: Figma cw-01 draws its overline from
  // y 84 and those buttons from y 88 to 132. What it heads starts 24 under that row, which is 20
  // under the head (the first message's meta from y 156).
  const lifted = shownSize === "xs" && !frame.phone && frame.layout !== "rail"
  // After every hook (they run the same each render). A desktop page the title row already names: no second title, its actions in the title row.
  if (bar && !frame.phone && frame.barSlot) {
    const hasChips = below !== undefined && below !== null && below !== false
    return (
      <div data-slot="app-frame-page-head" data-bar="" className={cn(hasChips && gap !== "none" && "pb-6", className)}>
        <h1 className="sr-only">{title}</h1>
        {shown && actions ? createPortal(actions, frame.barSlot) : null}
        {hasChips ? (
          <div data-slot="app-frame-page-head-below" className="min-w-0">
            {below}
          </div>
        ) : null}
      </div>
    )
  }
  const under = gap === "none" ? "" : gap === "sm" || frame.phone ? "pb-4" : lifted ? "pb-5" : hasBelow ? "pb-7" : "pb-8"
  return (
    <div data-slot="app-frame-page-head" data-gap={gap} className={cn(under, lifted && "-mt-3", frame.phone && !inset && "px-4", className)}>
      <PageHead
        title={title}
        switcher={switcher}
        collapsed={collapsed ?? frame.layout === "rail"}
        size={shownSize}
        // A phone keeps the actions on the title's row: a long overline no longer pushes them under it.
        className={frame.phone ? "flex-nowrap [&>[data-slot=page-head-main]]:basis-0" : undefined}
        actions={
          slot ? (
            <>
              {actions}
              {slot}
            </>
          ) : (
            actions
          )
        }
        {...props}
      />
      {hasBelow ? (
        <div data-slot="app-frame-page-head-below" className="mt-4 min-w-0">
          {below}
        </div>
      ) : null}
    </div>
  )
}

/* ── Beside the detail ───────────────────────────────────────────────────────────────────────── */

export type AppFrameSidePanelProps = Omit<React.ComponentProps<"aside">, "title"> & {
  /**
   * The panel shows. As a column it stands while this is true. As a sheet (no room for a column,
   * or a phone) it opens only when this turns true while it is a sheet, that is on a press: an
   * `open` it inherits (true at load, or a standing column that lost its room) is handed back
   * through `onOpenChange(false)`, so a standing column never turns into an open modal sheet by
   * itself. When the room comes back, the column that stood before is asked for again.
   */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Its name: the panel's label, and the sheet's title when it is one. */
  title: string
  /**
   * What the content column must keep beside it for the panel to stand as a column: `room`, 960
   * (Vale 3.2: a panel beside a message), or `detail`, the least a detail gets, 480 (Synapse's
   * activity beside the overview).
   */
  minContent?: "room" | "detail"
}

/**
 * A third column beside the detail (Vale's sender panel, Synapse's activity), 312 wide, with a
 * rule at its start. It stands as a column only when the content keeps `minContent` beside it;
 * with less room, and on a phone, it is a sheet from the side, which starts closed and opens on a
 * press (see `open`). In the sheet its content keeps the sheet's own inset (`SheetBody`).
 */
function AppFrameSidePanel({ open, onOpenChange, title, minContent = "room", className, children, ...props }: AppFrameSidePanelProps) {
  const frame = useAppFrame()
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  const [anchor, setAnchor] = React.useState<HTMLSpanElement | null>(null)
  const [room, setRoom] = React.useState(true)

  // The room is measured on the columns: what the content column would keep with the panel beside it.
  React.useLayoutEffect(() => {
    const probe = el ?? anchor
    const columns = probe?.parentElement
    if (!columns || frame.phone || !frame.split) return
    const measure = () => {
      const panel = readLength(columns, "--c-app-frame-side-panel", 312) + 36
      const need = minContent === "detail" ? readLength(columns, "--c-app-frame-detail-min", 480) : readLength(columns, "--c-app-frame-side-panel-room", 960)
      let content = 0
      for (const child of Array.from(columns.children)) {
        if (child === el || child === anchor) continue
        if (child instanceof HTMLElement && child.dataset.column === "content" && child.dataset.shown !== undefined) content = child.getBoundingClientRect().width
      }
      const without = content + (el ? panel : 0)
      setRoom(without - panel >= need)
    }
    measure()
    if (typeof ResizeObserver !== "function") return
    const observer = new ResizeObserver(measure)
    observer.observe(columns)
    return () => observer.disconnect()
  }, [el, anchor, frame.phone, frame.split, minContent])

  const asColumn = !frame.phone && frame.split && room

  // `asked`: this `open` was asked for while the panel was a sheet (it rose from false there).
  // Kept from the last render's `open` and form, as React's "state from the previous render".
  const [last, setLast] = React.useState({ open, asColumn })
  const [asked, setAsked] = React.useState(false)
  if (last.open !== open || last.asColumn !== asColumn) {
    setLast({ open, asColumn })
    if (asColumn || !open) setAsked(false)
    else if (!last.asColumn && !last.open) setAsked(true)
  }
  // Open, as a sheet, but not asked for there: true at load, or a column that just lost its room.
  const inherited = !asColumn && open && !asked
  const latestChange = React.useRef(onOpenChange)
  React.useLayoutEffect(() => {
    latestChange.current = onOpenChange
  })
  const stood = React.useRef(false)
  React.useLayoutEffect(() => {
    if (!inherited) return
    // The sheet stays closed; the app hears that the panel no longer shows. Remembered, so the
    // column comes back with its room.
    stood.current = true
    latestChange.current(false)
  }, [inherited])
  React.useLayoutEffect(() => {
    if (!asColumn || !stood.current) return
    stood.current = false
    if (!open) latestChange.current(true)
  }, [asColumn, open])

  if (asColumn) {
    // Closed, it still holds its place among the columns, so the room is measured before a press:
    // without that a closed panel never learned it had no room, and its first press opened a
    // column that turned into a sheet.
    if (!open) return <span ref={setAnchor} hidden />
    return (
      <aside
        ref={setEl}
        data-slot="app-frame-side-panel"
        data-column="side"
        data-shown=""
        aria-label={title}
        className={cn(
          "h-full w-[calc(var(--c-app-frame-side-panel)+--spacing(3))] min-h-0 shrink-0 overflow-y-auto pt-8 pb-6 fade-y [[data-column][data-shown]+&]:[--fade-y-keep:var(--stroke-rule)] [[data-column][data-shown]+&]:ps-3 [[data-column][data-shown]+&]:rule-l",
          className
        )}
        {...props}
      >
        {children}
      </aside>
    )
  }
  return (
    <>
      {/* Holds the panel's place among the columns, so the room is still measured. */}
      <span ref={setAnchor} hidden />
      <Sheet open={open && asked} onOpenChange={onOpenChange}>
        <SheetContent side="right" aria-label={title}>
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          {/* SheetBody: the sheet's own 16 from the sides, so the content starts on the title's line. */}
          <SheetBody>
            <div data-slot="app-frame-side-panel" className="min-w-0">
              {children}
            </div>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </>
  )
}

export type AppFramePeekProps = Omit<React.ComponentProps<"aside">, "title"> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The item's name: the peek's heading and its label. */
  title: string
  /** The kind, as the overline ("Check · K-14"). */
  overline?: React.ReactNode
  /** In the head before close: "Open in Checks" (a text Button with `launch`), an overflow menu, a back button. */
  actions?: React.ReactNode
  /** The close button's name. Default "Close". */
  closeLabel?: string
}

/**
 * A peek (Synapse Y-03, contract 5.1b #10): an item of another section, laid over the right 648
 * of the content with no scrim. It is not modal: the page under it stays usable, and picking
 * another row changes it. Esc closes it; focus moves to its heading when it opens. Narrower than
 * expanded it is a pushed screen.
 */
function AppFramePeek({ open, onOpenChange, title, overline, actions, closeLabel = "Close", className, children, onKeyDown, ...props }: AppFramePeekProps) {
  const frame = useAppFrame()
  const headingId = React.useId()
  const heading = React.useRef<HTMLHeadingElement>(null)

  React.useEffect(() => {
    if (open) heading.current?.focus()
  }, [open, title])

  React.useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      // A dialog or menu over the page takes its own Esc.
      if ((event.target as Element | null)?.closest?.("[role=dialog],[role=menu],[role=listbox]")) return
      onOpenChange(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onOpenChange])

  if (!open) return null
  const over = frame.split && !frame.phone
  return (
    <aside
      data-slot="app-frame-peek"
      aria-labelledby={headingId}
      className={cn(
        "z-10 flex min-h-0 flex-col bg-surface-ground",
        over
          ? "absolute inset-y-0 end-0 w-[calc(var(--c-app-frame-detail)+--spacing(6))] ps-6 pt-8 pb-6 rule-l"
          : frame.phone
            ? cn("absolute inset-0 pt-(--app-frame-top-clear) pb-(--app-frame-bottom-clear)", frame.layout === "rail" && "pe-20")
            : "absolute inset-0 py-6",
        className
      )}
      onKeyDown={onKeyDown}
      {...props}
    >
      <div data-slot="app-frame-peek-head" className={cn("flex items-start gap-3 pb-6", frame.phone && "px-4")}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {overline ? <p className="type-overline text-text-label">{overline}</p> : null}
          <h2 ref={heading} id={headingId} tabIndex={-1} className="type-title min-w-0 text-text-body outline-none">
            {title}
          </h2>
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        <IconButton label={closeLabel} icon="close" onClick={() => onOpenChange(false)} />
      </div>
      <div data-slot="app-frame-peek-body" className={cn("min-h-0 flex-1 overflow-y-auto fade-y", frame.phone && "px-4")}>
        {children}
      </div>
    </aside>
  )
}

const BESIDE_FALLBACK = 696
const BESIDE_MIN_FALLBACK = 480

/* ── The companion pane (was AppFrameDetail) ─────────────────────────────────────────────────── */

/**
 * Two parts that land either side of a fold when the device is partly folded (the Viewport Segments
 * API), and otherwise share the space:
 *
 * - `split="columns"`: the first left, the second right, with the gap on a book-pose fold.
 * - `split="rows"`: the first fills, the second sits at the end. In a tabletop pose the second starts
 *   at the fold, so what you read stands up and what you touch lies flat.
 */
function FoldPanes({
  split,
  className,
  ...props
}: React.ComponentProps<"div"> & { split: "columns" | "rows" }) {
  return <div data-slot="fold-panes" data-split={split} className={cn("min-h-0 min-w-0 flex-1", className)} {...props} />
}

export type AppFrameCompanionProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** What belongs to the content (a conversation's documents, an artifact): the pane's body. */
  detail: React.ReactNode
  /** Remembers where the line between the two was dragged. */
  id?: string
  children: React.ReactNode
}

/**
 * The resizable companion pane (contract 5.1b #10): what belongs to the content, beside the
 * content: a conversation's documents, an artifact. Unlike the detail it is not another item; it
 * changes with what is open. Where it goes follows `viewport.detailPlacement`:
 *
 * - `beside`: shares the width, with a line to drag (and arrow keys on it); `id` remembers where
 *   the line was. It starts at the beside width (696) and keeps 480 at least.
 * - `fold`: takes the far side of a book-pose fold, always, since the content alone would straddle
 *   it. There's nothing to close, so check the placement before offering a button that opens it.
 * - `sheet`: slides over, covering the screen on a phone. It takes over focus until dismissed, so
 *   an app that remembers `open` for `beside` should start this one closed.
 *
 * `children` stays mounted while this opens and closes, so a scroll position or a reply survives it.
 * It does remount when the placement itself changes, as on a rotation, so keep state that matters above.
 */
function AppFrameCompanion({ open, onOpenChange, title, detail, id = "app-frame-companion", children }: AppFrameCompanionProps) {
  const { detailPlacement, widthClass, short } = useViewport()
  const covers = widthClass === "compact" || short
  // The pane's sizes are knobs; the panes library takes pixels, so they are read once from the page.
  const [sizes] = React.useState(() => {
    const root = typeof document === "undefined" ? null : document.documentElement
    return {
      beside: root ? readLength(root, "--c-app-frame-beside", BESIDE_FALLBACK) : BESIDE_FALLBACK,
      min: root ? readLength(root, "--c-app-frame-beside-min", BESIDE_MIN_FALLBACK) : BESIDE_MIN_FALLBACK,
    }
  })
  const panelIds = React.useMemo(() => (open ? ["main", "detail"] : ["main"]), [open])
  const { defaultLayout, onLayoutChanged } = useResizablePanesLayout({ id, panelIds })

  // Straight inside the content area nothing else keeps the 24 above and below (a column would).
  const ownRoom = "[[data-slot=app-frame-main]_&:not([data-column]_*)]:py-6"
  const main = (
    <div data-slot="app-frame-companion-main" className={cn("flex h-full min-h-0 min-w-0 flex-1 flex-col", ownRoom)}>
      {children}
    </div>
  )
  const body = (
    <div data-slot="app-frame-companion-body" className="flex min-h-0 flex-1 flex-col overflow-y-auto fade-y">
      {detail}
    </div>
  )

  if (detailPlacement === "sheet") {
    return (
      <>
        {main}
        <Sheet open={open} onOpenChange={onOpenChange}>
          {/* A full-screen sheet rises from the bottom, as a phone's do. */}
          <SheetContent side={covers ? "bottom" : "right"} size="md" fullscreen={covers} aria-label={title}>
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
            </SheetHeader>
            {body}
          </SheetContent>
        </Sheet>
      </>
    )
  }

  const panel = (closable: boolean) => (
    <aside aria-label={title} data-slot="app-frame-companion" className={cn("flex h-full min-h-0 min-w-0 flex-1 flex-col bg-surface-ground ps-6 rule-l", ownRoom)}>
      <div data-slot="app-frame-companion-head" className="flex shrink-0 items-center justify-between gap-2 pb-4">
        <h2 className="type-subtitle min-w-0 truncate text-text-body">{title}</h2>
        {closable && <IconButton label={`Close ${title}`} icon="close" onClick={() => onOpenChange(false)} />}
      </div>
      {body}
    </aside>
  )

  if (detailPlacement === "fold") {
    return (
      <FoldPanes split="columns">
        {main}
        {panel(false)}
      </FoldPanes>
    )
  }

  return (
    <ResizablePanes defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
      <ResizablePane id="main" minSize={`${DETAIL_MIN_WIDTH}px`}>
        {main}
      </ResizablePane>
      {open && (
        <>
          {/* Nothing hovers on touch, so anything short of a laptop draws a grip to show the line moves. */}
          <ResizableHandle label={`Resize ${title}`} withGrip={isExpandedWidth(widthClass)} />
          <ResizablePane id="detail" defaultSize={`${sizes.beside}px`} minSize={`${sizes.min}px`}>
            {panel(true)}
          </ResizablePane>
        </>
      )}
    </ResizablePanes>
  )
}

export {
  AppFrame,
  AppFrameColumn,
  AppFrameCompanion,
  AppFrameDetail,
  AppFrameInset,
  AppFrameList,
  AppFrameMain,
  AppFramePageHead,
  AppFramePeek,
  AppFrameReading,
  AppFrameSidePanel,
  FoldPanes,
}

// The frame's parts live beside it; they are one family, and one import.
// The frame's state for apps. The context objects and the helpers the parts share (frameLayoutFor,
// nextMinimized, shrinkFor, stripStateFor, pullOffsetFor) stay inside: sibling files and tests
// import them from app-frame-context and app-frame-pull, which are not public subpaths.
export {
  MINIMIZE_RESTORE_AT,
  isExpandedWidth,
  isPhoneLayout,
  toastPlacementFor,
  useAppFrame,
  useScrollMinimize,
  type AppFrameBack,
  type AppFrameContextValue,
  type AppFrameHead,
  type AppFrameLayout,
  type AppFrameWindowControls,
  type AppFrameShrink,
  type AppFrameStripState,
  type AppFrameToastPlacement,
  type ScrollMinimizeOptions,
  type ShrinkInput,
} from "./app-frame-context"
export { usePullToRefresh, type PullState, type PullToRefreshOptions } from "./app-frame-pull"
export * from "./app-frame-phone"
export * from "./app-frame-desktop"
export * from "./app-frame-focus"
// Deprecated 0.x names (the capsule): kept compiling until the four apps move off them (docs/07-migrating-to-1.0.md).
export * from "./app-frame-deprecated"
