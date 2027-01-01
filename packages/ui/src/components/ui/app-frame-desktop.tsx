// Owned component (not generated): the desktop shells: the sidebar (with its switcher, its collapsed rail and its drawer), the status line with its status items, and Warpcore's top bar.
// Promoted from: Seeded in snds/unicron (2026-11 design direction, drawn on every app's desktop frames; contract 5.1a, 5.1b #4, #9; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import { cn } from "../../lib/utils"
import { countdownLeftWords, useCountdownAnnouncement } from "../../lib/countdown-announcement"
import { formatCountdown } from "../../lib/format"
import { Icon, type IconName } from "../icon"
import { AppFrameRailContext, useAppFrame, useFrameAnnouncement, type AppFrameBack } from "./app-frame-context"
import { Button } from "./button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { IconButton } from "../icon-button"
import { FloatButton } from "./float-button"
import { Kbd } from "./kbd"
import { Progress, type ProgressTone } from "./progress"
import { Rail, RailItem } from "./rail"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/** True for Cmd+\ (or Ctrl+\): the sidebar's key in all four apps (decisions §6). */
function isSidebarKey(event: KeyboardEvent): boolean {
  return (event.metaKey || event.ctrlKey) && !event.altKey && (event.key === "\\" || event.code === "Backslash")
}

/* ── The primary action the sidebar and the top bar draw ─────────────────────────────────────── */

/** The one primary action of a shell: the section's create. Drawn full width, or icon-only where room is short. */
export interface AppFrameAction {
  label: string
  icon?: IconName
  onClick?: () => void
  /** Quick create (right-click, a long press on the icon-only form). */
  onLongPress?: () => void
  longPressLabel?: string
}

function isAction(value: unknown): value is AppFrameAction {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "label" in value
}

/** How long after the keyboard's quick create a context-menu event counts as the same press, in ms. */
const QUICK_CREATE_KEY_WINDOW = 1000

/* ── Sidebar ─────────────────────────────────────────────────────────────────────────────────── */

export type AppFrameSidebarProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** The nav's name. Default "Places". */
  label?: string
  /** `AppLockup`. In the rail it shows its mark only. */
  lockup?: React.ReactNode
  /** `AppFrameSwitcher`: the account, vault or workspace. Not in the rail (the page head switches there). */
  switcher?: React.ReactNode
  /**
   * The full-width primary Button (Vale's "Compose", Lockdown's "New item"). Pass the action and
   * the sidebar draws it full width, and icon-only in the rail; or pass your own node.
   */
  action?: AppFrameAction | React.ReactNode
  /** Pinned at the foot, under the scrolling middle: the Settings `NavItem`. */
  footer?: React.ReactNode
  /** A control at the end of the foot's row (Lockdown's Lock). The collapse control is at the end of the lockup's row. */
  footerControl?: React.ReactNode
  /**
   * The sidebar as its rail at the expanded width, by choice (Synapse ⌘\, Vale ADR-0073). The app
   * keeps it (a stored preference) and passes it back. At medium width the sidebar is always its rail.
   */
  collapsed?: boolean
  /** Draws the collapse and expand controls, and takes ⌘\ (Ctrl+\). */
  onCollapsedChange?: (collapsed: boolean) => void
  /** At medium width: the full sidebar laid over the content as a drawer. Controlled, or the sidebar keeps it. */
  drawerOpen?: boolean
  onDrawerOpenChange?: (open: boolean) => void
  /**
   * Room for the macOS window buttons (the app draws its own title bar): `start` moves the
   * lockup along its row (Synapse: x 88 instead of 48, so 40), `top` moves the rail's mark down
   * (y 44 instead of 16, so 28). In px.
   */
  leadingInset?: { start?: number; top?: number }
  /**
   * The 2.0 sidebar (Figma Sidebar Top 144:701, Sidebar Group 195:13818, Sidebar Foot 178:4541):
   * 240 wide, edge to edge on the sunken ground, and the frame drops its page gutters. The top row
   * holds the lockup and the primary as an icon button; `footer` runs the sidebar's full width
   * (pass `SidebarFoot`). The 1.x sidebar stays the default until 3.0.
   */
  flush?: boolean
  /**
   * Flush only. The Mac top row: room for the window buttons the window draws, and the collapse
   * control, over a 36 row with the lockup and the primary. Without it (Windows, the web) the top
   * row is the lockup and the primary, and the collapse control lives in the `TitleRow`.
   * Left out, `AppFrame windowControls="mac"` turns it on.
   */
  windowButtons?: boolean
  /** The NavSections: the middle, which scrolls between the head and the pinned foot. */
  children?: React.ReactNode
}

/**
 * AppFrameSidebar: the desktop navigation column of Vale, Lockdown and Synapse (contract 5.2,
 * 5.1b #9). 204 wide on the page's own ground, 24 from the content, as every desktop frame draws
 * it: the lockup (with the collapse control at the end of its row), an optional switcher, the
 * full-width primary, the `NavSection`s 28 apart (they scroll, and fade into the ground at the foot
 * rather than cut a row), and the pinned foot with its control slot.
 *
 * Collapsed (by choice at the expanded width, always at medium) it is the rail: 48 wide, the mark,
 * the primary as an icon, every section's items as rail items (their labels in tooltips), the foot,
 * and the expand control. At medium width expanding lays the full sidebar over the content as a
 * drawer with the menu scrim; it never pushes the content, and Esc or a press outside closes it.
 */
function AppFrameSidebar({
  label = "Places",
  lockup,
  switcher,
  action,
  footer,
  footerControl,
  collapsed = false,
  onCollapsedChange,
  drawerOpen: drawerOpenProp,
  onDrawerOpenChange,
  leadingInset,
  flush = false,
  windowButtons: windowButtonsProp,
  className,
  style,
  children,
  ...props
}: AppFrameSidebarProps) {
  const frame = useAppFrame()
  const windowButtons = windowButtonsProp ?? frame.windowControls === "mac"
  const [drawerOwn, setDrawerOwn] = React.useState(false)
  const drawerOpen = drawerOpenProp ?? drawerOwn
  // The app's handler is read when it is called, so an inline `onDrawerOpenChange` (a new function
  // on every render of the app) does not make a new `setDrawerOpen`, and so does not re-run the
  // effect that moves focus into the drawer: focus stays where the person put it.
  const onDrawerOpenChangeRef = React.useRef(onDrawerOpenChange)
  React.useEffect(() => {
    onDrawerOpenChangeRef.current = onDrawerOpenChange
  })
  const drawerControlled = drawerOpenProp !== undefined
  const setDrawerOpen = React.useCallback(
    (open: boolean) => {
      if (!drawerControlled) setDrawerOwn(open)
      onDrawerOpenChangeRef.current?.(open)
    },
    [drawerControlled]
  )
  // At medium width, and when a list + detail needs the room at the expanded width (C8), the
  // sidebar is its rail and expanding it lays the full sidebar over the content as a drawer.
  const medium = frame.layout === "medium" || frame.sidebarRail
  const rail = medium || collapsed
  const { setSidebar } = frame
  React.useLayoutEffect(() => {
    if (frame.phone) return
    setSidebar({ collapsed, flush })
    return () => setSidebar(null)
  }, [frame.phone, collapsed, flush, setSidebar])
  const drawerShows = medium && drawerOpen
  // The primary's quick create from the keyboard. The key's own context-menu event that may follow
  // (Windows raises it as the Menu key comes up) is the same press, so it is not run twice.
  const keyedAt = React.useRef(-Infinity)
  const quickCreateKey = (event: React.KeyboardEvent, act: AppFrameAction) => {
    if (event.repeat || !(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return
    event.preventDefault()
    keyedAt.current = event.timeStamp
    act.onLongPress?.()
  }
  const quickCreateMenu = (event: React.MouseEvent, act: AppFrameAction) => {
    event.preventDefault()
    if (event.timeStamp - keyedAt.current < QUICK_CREATE_KEY_WINDOW) return
    act.onLongPress?.()
  }
  const expandButton = React.useRef<HTMLButtonElement>(null)
  const collapseButton = React.useRef<HTMLButtonElement>(null)
  const drawerRef = React.useRef<HTMLDivElement>(null)

  // Collapsing and expanding at the expanded width swap the whole sidebar for another element, so
  // the control that was pressed is gone and focus would fall to the page's body. When one of the
  // sidebar's own two controls asked for the change, focus goes to its counterpart: Expand after a
  // collapse, Collapse after an expand. The ⌘\ key and a change the app makes move nothing.
  const asked = React.useRef(false)
  const askCollapsed = (next: boolean) => {
    asked.current = true
    onCollapsedChange?.(next)
  }
  React.useEffect(() => {
    if (!asked.current) return
    asked.current = false
    const active = document.activeElement
    if (active && active !== document.body && active.isConnected) return
    ;(collapsed ? expandButton.current : collapseButton.current)?.focus()
  }, [collapsed])

  // ⌘\ (Ctrl+\): collapse and expand at the expanded width; open and close the drawer at medium.
  React.useEffect(() => {
    if (frame.phone) return
    const onKey = (event: KeyboardEvent) => {
      if (!isSidebarKey(event)) return
      if (medium) {
        event.preventDefault()
        setDrawerOpen(!drawerOpen)
      } else if (onCollapsedChange) {
        event.preventDefault()
        onCollapsedChange(!collapsed)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [frame.phone, medium, drawerOpen, setDrawerOpen, onCollapsedChange, collapsed])

  // The drawer: focus goes into it as it opens (once: this runs when `drawerShows` changes, not on
  // every render of the app), and Esc closes it.
  React.useEffect(() => {
    if (!drawerShows) return
    // Not the drawer's own Close control at the end of the lockup's row: it is first in the drawer
    // now, and a tooltip opened by that focus would take the first Esc meant for the drawer.
    drawerRef.current?.querySelector<HTMLElement>(":is(a[href],button:not([disabled]),[tabindex='0']):not([data-slot='app-frame-sidebar-control'])")?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setDrawerOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [drawerShows, setDrawerOpen])

  // Focus comes back to the expand control once the drawer has closed (Esc, "Close sidebar", ⌘\,
  // a press outside). Only then: while the drawer shows, the rail under it is inert, and a browser
  // refuses to focus anything inside an inert box, so a focus() in the closing handler itself left
  // focus on the body. If the app has already put focus somewhere of its own, it stays there.
  // Not when the drawer closed because focus walked out of it into the page (see its onBlur): the
  // browser is still moving focus to where the person sent it, and pulling it back to the expand
  // control would undo their Tab.
  const drawerWasShowing = React.useRef(false)
  const focusWalkedOut = React.useRef(false)
  React.useEffect(() => {
    if (drawerShows) {
      drawerWasShowing.current = true
      focusWalkedOut.current = false
      return
    }
    if (!drawerWasShowing.current) return
    drawerWasShowing.current = false
    if (focusWalkedOut.current) {
      focusWalkedOut.current = false
      return
    }
    const active = document.activeElement
    if (!active || active === document.body) expandButton.current?.focus()
  }, [drawerShows])

  if (frame.phone) return null

  // The 2.0 sidebar's primary: an icon button at the end of the lockup's row (Sidebar Top).
  const flushAction = isAction(action) ? (
    <IconButton
      data-slot="app-frame-sidebar-action"
      label={action.label}
      icon={action.icon ?? "edit"}
      size="icon-sm"
      onClick={action.onClick}
      aria-keyshortcuts={action.onLongPress ? "Shift+F10 ContextMenu" : undefined}
      onKeyDown={action.onLongPress ? (event: React.KeyboardEvent) => quickCreateKey(event, action) : undefined}
      onContextMenu={action.onLongPress ? (event: React.MouseEvent) => quickCreateMenu(event, action) : undefined}
    />
  ) : (
    action
  )
  const flushLockup = React.isValidElement<{ showName?: boolean; size?: "m" | "s" }>(lockup)
    ? React.cloneElement(lockup, { showName: lockup.props.showName ?? true, size: lockup.props.size ?? "s" })
    : lockup

  const flushFull = (inDrawer: boolean) => (
    <>
      <div data-slot="app-frame-sidebar-head" className="flex flex-col">
        {windowButtons ? (
          // Sidebar Top, Mac: the window buttons' room, then the collapse control, 48 tall.
          <div data-slot="app-frame-sidebar-top" className="flex h-12 items-center gap-2 px-1">
            <span data-slot="app-frame-sidebar-window-buttons" aria-hidden="true" className="w-13 shrink-0" />
            <span className="flex-1" />
            {inDrawer ? (
              <SidebarControl label="Close sidebar" icon="open-panel--filled--left" onClick={() => setDrawerOpen(false)} />
            ) : onCollapsedChange ? (
              <SidebarControl ref={collapseButton} label="Hide sidebar" icon="open-panel--filled--left" onClick={() => askCollapsed(true)} />
            ) : null}
          </div>
        ) : null}
        <div
          data-slot={windowButtons ? "app-frame-sidebar-app" : "app-frame-sidebar-top"}
          className={cn("flex items-center gap-2 ps-2.5 pe-1.5", windowButtons ? "h-9" : "h-12")}
        >
          <div className="flex min-w-0 flex-1 items-center">{flushLockup}</div>
          {flushAction}
          {/* Off the Mac the collapse control is the title row's; in the drawer it closes it here. */}
          {!windowButtons && inDrawer ? <SidebarControl label="Close sidebar" icon="open-panel--filled--left" onClick={() => setDrawerOpen(false)} /> : null}
        </div>
        {switcher}
      </div>
      <div
        data-slot="app-frame-sidebar-middle"
        className={cn(
          // A scroller clips at its padding: 6px of it on every side holds the 2px focus ring and its 2px offset
          // (Sean, 2026-11-29: the ring on Search, the first row, was cut off). The margins give the room back.
          "-mx-1.5 mt-0.5 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1.5 pt-1.5",
          "pb-8 [mask-image:linear-gradient(to_bottom,black_calc(100%-var(--spacing)*8),transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black_calc(100%-var(--spacing)*8),transparent)]"
        )}
      >
        {children}
      </div>
      {footer || footerControl ? (
        // The foot runs the sidebar's full width, out past its 10 of padding, so its rule meets both edges.
        <div data-slot="app-frame-sidebar-footer" className="-mx-2.5 flex items-center">
          <div className="min-w-0 flex-1">{footer}</div>
          {footerControl}
        </div>
      ) : null}
    </>
  )

  const full = (inDrawer: boolean) => (
    <>
      <div data-slot="app-frame-sidebar-head" className="flex flex-col gap-4">
        <div className="flex h-control items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center" style={leadingInset?.start ? { paddingInlineStart: leadingInset.start } : undefined}>
            {React.isValidElement<{ showName?: boolean }>(lockup) ? React.cloneElement(lockup, { showName: lockup.props.showName ?? true }) : lockup}
          </div>
          {/* The collapse (or, in the drawer, close) control sits at the end of the lockup's row, so
              the pinned foot's item (Settings) takes the foot's full width and its current fill
              reaches the sidebar's edge (Synapse Stage L). */}
          {inDrawer ? (
            <SidebarControl label="Close sidebar" icon="open-panel--filled--left" onClick={() => setDrawerOpen(false)} />
          ) : onCollapsedChange ? (
            <SidebarControl ref={collapseButton} label="Collapse sidebar" icon="open-panel--filled--left" onClick={() => askCollapsed(true)} />
          ) : null}
        </div>
        {switcher}
        {isAction(action) ? (
          <Button
            block
            onClick={action.onClick}
            // Quick create: a right click, the context-menu key or Shift+F10 (Unicron 48), never Shift+Enter.
            aria-keyshortcuts={action.onLongPress ? "Shift+F10 ContextMenu" : undefined}
            onKeyDown={action.onLongPress ? (event) => quickCreateKey(event, action) : undefined}
            onContextMenu={action.onLongPress ? (event) => quickCreateMenu(event, action) : undefined}
          >
            {action.icon ? <Icon name={action.icon} size="sm" /> : null}
            {action.label}
          </Button>
        ) : (
          action
        )}
      </div>
      <div
        data-slot="app-frame-sidebar-middle"
        className={cn(
          // A scroller clips at its padding: 6px of it on every side holds the 2px focus ring and its 2px offset
          // (Sean, 2026-11-29: the ring on Search, the first row, was cut off). The margins give the room back.
          "-mx-1.5 mt-4.5 flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-1.5 pt-1.5",
          // Where the sections run past the foot they scroll, and the last 32 fade into the ground
          // (the scroll edge, a mask: rules.md 6.6) instead of cutting a row's words in half. The
          // same 32 of padding at the end lets the last row scroll clear of the fade.
          "pb-8 [mask-image:linear-gradient(to_bottom,black_calc(100%-var(--spacing)*8),transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black_calc(100%-var(--spacing)*8),transparent)]"
        )}
      >
        {children}
      </div>
      {footer || footerControl ? (
        <div data-slot="app-frame-sidebar-footer" className="flex items-center gap-2">
          <div className="min-w-0 flex-1">{footer}</div>
          {footerControl}
        </div>
      ) : null}
    </>
  )

  if (!rail && flush) {
    return (
      <nav
        data-slot="app-frame-sidebar"
        data-state="expanded"
        data-flush=""
        aria-label={label}
        className={cn("flex min-h-0 w-(--c-app-frame-sidebar-flush-width) flex-col bg-surface-sunken [--nav-ground:var(--surface-sunken)] px-2.5 [grid-area:sidebar]", className)}
        style={style}
        {...props}
      >
        {flushFull(false)}
      </nav>
    )
  }

  if (!rail) {
    return (
      <nav
        data-slot="app-frame-sidebar"
        data-state="expanded"
        aria-label={label}
        className={cn("me-6 flex min-h-0 w-(--c-app-frame-sidebar-width) flex-col pt-4 pb-9 [grid-area:sidebar]", className)}
        style={style}
        {...props}
      >
        {full(false)}
      </nav>
    )
  }

  const canExpand = medium || Boolean(onCollapsedChange)
  return (
    <>
      <nav
        data-slot="app-frame-sidebar"
        data-state="rail"
        aria-label={label}
        data-flush={flush ? "" : undefined}
        className={cn(
          "flex min-h-0 flex-col items-center [grid-area:sidebar]",
          flush
            ? // The 2.0 rail: 56 on the sunken ground, the window buttons' row kept at the top on a Mac.
              cn("w-(--c-app-frame-sidebar-flush-rail) bg-surface-sunken [--nav-ground:var(--surface-sunken)] pb-0", windowButtons && !frame.titleOverRail ? "pt-12" : "pt-2")
            : "me-6 w-(--c-app-frame-sidebar-rail) pt-4 pb-9",
          className
        )}
        style={{ ...(!flush && leadingInset?.top ? { paddingTop: `calc(var(--spacing) * 4 + ${leadingInset.top}px)` } : null), ...style }}
        {...props}
        inert={drawerShows || undefined}
      >
        <AppFrameRailContext.Provider value={true}>
          <div data-slot="app-frame-sidebar-head" className={cn("flex flex-col items-center", flush ? "gap-1" : "gap-4")}>
            <div className={cn("flex items-center [&_[data-slot=app-lockup-name]]:sr-only", flush ? "h-9" : "h-control")}>
              {React.isValidElement<{ showName?: boolean; size?: "m" | "s" }>(lockup)
                ? React.cloneElement(lockup, { showName: false, ...(flush && { size: lockup.props.size ?? "s" }) })
                : lockup}
            </div>
            {flush ? (
              // The 2.0 rail keeps the primary the icon button it is on the sidebar's top row.
              flushAction
            ) : isAction(action) ? (
              <FloatButton
                kind="primary"
                size="l"
                label={action.label}
                icon={action.icon ?? "add"}
                onClick={action.onClick}
                onLongPress={action.onLongPress}
                longPressLabel={action.longPressLabel}
              />
            ) : null}
          </div>
          <div
            data-slot="app-frame-sidebar-middle"
            // A hairline between the groups, as the rail has no headings (Synapse Y-01).
            className={cn(flush ? "mt-3" : "mt-6", "flex min-h-0 flex-1 flex-col items-center gap-2 overflow-y-auto [&>*+*]:pt-2 [&>*+*]:rule-t")}
          >
            {children}
          </div>
          <div data-slot="app-frame-sidebar-footer" className={cn("mt-4 flex flex-col items-center gap-2", flush && "self-stretch pb-2")}>
            {footer}
            {footerControl}
            {canExpand ? (
              <Rail edge="left" aria-label="Sidebar">
                <RailItem
                  ref={expandButton}
                  label="Expand sidebar"
                  icon="open-panel--left"
                  aria-expanded={medium ? drawerOpen : false}
                  aria-keyshortcuts="Meta+Backslash Control+Backslash"
                  onClick={() => (medium ? setDrawerOpen(true) : askCollapsed(false))}
                />
              </Rail>
            ) : null}
          </div>
        </AppFrameRailContext.Provider>
      </nav>
      {drawerShows ? (
        <>
          {/* A press outside closes it. The scrim is the menu's (--c-scrim-menu): the drawer is a panel, not a dialog. */}
          <div data-slot="app-frame-sidebar-scrim" aria-hidden="true" className="scrim-menu absolute inset-0 z-30" onPointerDown={() => setDrawerOpen(false)} />
          <div
            ref={drawerRef}
            data-slot="app-frame-sidebar-drawer"
            role="dialog"
            aria-label={label}
            className={cn(
              "motion-slide motion-slide-from-left absolute inset-y-0 start-0 z-40 flex rule-r",
              flush ? "bg-surface-sunken [--nav-ground:var(--surface-sunken)] px-2.5" : "bg-surface-ground ps-6 pe-6"
            )}
            // The scrim stops a pointer, not the Tab key: focus that walks on out of the drawer into
            // the page behind it closes the drawer, as a press outside does. Focus that goes to a
            // layer the drawer itself opened (a switcher's menu, in a portal outside the frame)
            // keeps it open.
            // Choosing a place closes it: a link, the primary action, or Settings in the foot.
            onClick={(event) => {
              if ((event.target as Element).closest(DRAWER_CLOSERS)) setDrawerOpen(false)
            }}
            onBlur={(event) => {
              const next = event.relatedTarget as Node | null
              if (!next || event.currentTarget.contains(next)) return
              if (!event.currentTarget.closest('[data-slot="app-frame-body"]')?.contains(next)) return
              focusWalkedOut.current = true
              setDrawerOpen(false)
            }}
          >
            {flush ? (
              <nav aria-label={label} className="flex min-h-0 w-(--c-app-frame-sidebar-flush-width) flex-col">
                {flushFull(true)}
              </nav>
            ) : (
              <nav aria-label={label} className="flex min-h-0 w-(--c-app-frame-sidebar-width) flex-col pt-4 pb-9">
                {full(true)}
              </nav>
            )}
          </div>
        </>
      ) : null}
    </>
  )
}

/** What closes the drawer once pressed: it takes the person somewhere. */
const DRAWER_CLOSERS = "a[href], [data-slot='app-frame-sidebar-action'], [data-slot='sidebar-foot-settings']"

/** The sidebar's own control in its foot: a ghost icon button with a tooltip naming its key. */
function SidebarControl({ label, icon, onClick, ref }: { label: string; icon: IconName; onClick: () => void; ref?: React.Ref<HTMLButtonElement> }) {
  return (
    <Tooltip>
      <TooltipTrigger
        ref={ref}
        render={<Button variant="ghost" size="icon" />}
        data-slot="app-frame-sidebar-control"
        aria-label={label}
        aria-keyshortcuts="Meta+Backslash Control+Backslash"
        onClick={onClick}
      >
        <Icon name={icon} />
      </TooltipTrigger>
      <TooltipContent side="top">
        {label}
        <Kbd>⌘\</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}

export type AppFrameSwitcherProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** The overline: what it switches, and where you are among them ("Workspace · 1 of 3"). */
  overline: React.ReactNode
  /** The open one's name ("Personal"). */
  title: string
  /** The chevron's name: "Switch workspace". */
  label: string
  /**
   * The accounts (workspaces, vaults) to switch between. The chevron opens them as a menu of radio
   * items (Unicron 73): the arrow keys only move between them, and Enter, Space or a click switches,
   * so passing over an account never loads it. The open one is checked.
   */
  accounts?: readonly AppFrameSwitcherAccount[]
  /** The open account's `value`. */
  value?: string
  /** Enter, Space or a click on another account. */
  onValueChange?: (value: string) => void
  /** The group's name for assistive tech, and the menu's overline ("Workspaces"). Default: `label`. */
  accountsLabel?: string
  /** The last item, after a hairline: "Add a workspace…" (decisions §7). */
  add?: { label: string; onClick: () => void }
  /** Or the whole menu: a `DropdownMenuContent` of your own. Wins over `accounts`. */
  menu?: React.ReactNode
  /** Or a press the app answers itself (a popover, a sheet). */
  onOpen?: () => void
}

/** One account in the switcher's menu. */
export interface AppFrameSwitcherAccount {
  value: string
  label: string
  /** A second line in the menu (an address, a plan). */
  detail?: string
}

/**
 * AppFrameSwitcher: the sidebar's account, vault or workspace switcher (Synapse Desktop / 01): the
 * overline, the open one's name in the lead role (24/32, as drawn), and a chevron float button that
 * opens the menu. Pass `accounts` and the menu is drawn for you: a radio group where the arrow keys
 * move and Enter or Space switches (Unicron 73), then "Add a …" after a hairline.
 */
function AppFrameSwitcher({
  overline,
  title,
  label,
  accounts,
  value,
  onValueChange,
  accountsLabel,
  add,
  menu: menuProp,
  onOpen,
  className,
  ...props
}: AppFrameSwitcherProps) {
  const menu =
    menuProp ??
    (accounts && accounts.length > 0 ? (
      <DropdownMenuContent data-slot="app-frame-switcher-menu" width="auto">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next: unknown) => {
            if (typeof next === "string" && next !== value) onValueChange?.(next)
          }}
        >
          {/* Inside the group it names it, for assistive tech too. */}
          <DropdownMenuLabel>{accountsLabel ?? label}</DropdownMenuLabel>
          {accounts.map((account) => (
            <DropdownMenuRadioItem key={account.value} value={account.value} closeOnClick>
              {account.detail ? (
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{account.label}</span>
                  <span className="type-caption truncate text-text-secondary">{account.detail}</span>
                </span>
              ) : (
                account.label
              )}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {add ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={add.onClick}>
              <Icon name="add" />
              {add.label}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    ) : undefined)
  // A plain ghost chevron on the title's 32px line, not a 48px float button: the bordered box stood
  // apart from the name it opens, and its height pushed the sidebar's middle down (Synapse Stage L).
  const chevron = (
    <Button
      variant="ghost"
      size="icon-sm"
      data-slot="app-frame-switcher-chevron"
      aria-label={label}
      onClick={onOpen}
      aria-haspopup={menu ? "menu" : undefined}
    >
      <Icon name="chevron--down" />
    </Button>
  )
  return (
    <div data-slot="app-frame-switcher" className={cn("flex min-w-0 flex-col", className)} {...props}>
      <p className="type-overline truncate text-text-label">{overline}</p>
      <div className="flex min-w-0 items-center gap-2">
        <p data-slot="app-frame-switcher-title" className="type-lead min-w-0 truncate text-text-body">
          {title}
        </p>
        {menu ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={chevron} />
            {menu}
          </DropdownMenu>
        ) : (
          chevron
        )}
      </div>
    </div>
  )
}

/* ── Status items ────────────────────────────────────────────────────────────────────────────── */

/** `neutral` a fact, `live` running now, `warning`, `critical`. Never needs-you: a status line is never purple (decisions §1). */
export type StatusItemTone = "neutral" | "live" | "warning" | "critical"

const STATUS_INK: Record<StatusItemTone, string> = {
  neutral: "text-text-label",
  live: "text-secondary-live",
  warning: "text-warning-text",
  critical: "text-critical-text",
}

const STATUS_MARK: Record<StatusItemTone, string> = {
  neutral: "bg-text-label",
  live: "bg-secondary-live",
  warning: "bg-warning-text",
  critical: "bg-critical-text",
}

const STATUS_PROGRESS: Record<StatusItemTone, ProgressTone> = {
  neutral: "default",
  live: "live",
  warning: "budget",
  critical: "critical",
}

/** A countdown as decisions §13 writes one: `NN S` under a minute, `MM:SS` from one. */
export { formatCountdown }

export type StatusItemProps = Omit<React.ComponentProps<"div">, "children"> & {
  tone?: StatusItemTone
  /** A square mark before the words (the live mark), or a 16px glyph. */
  mark?: "square" | IconName
  /** The words, in the overline role ("Synced · 09:16"). */
  text: string
  /** The shorter form the top bar falls back to when it is out of room ("$3.40"). It never hides. */
  short?: string
  /** Seconds left, after the words (`08 S`, `04:12`). Hidden from assistive tech: say it in `announce`. */
  countdown?: number
  /** A segmented bar after the words (the undo window, a run). Hidden from assistive tech. */
  progress?: { value: number; max?: number; segments?: number }
  /** One text action after it: UNDO, STAY UNLOCKED, STOP. */
  action?: { label: string; onClick: () => void }
  /** The whole item is a button ("Check again"): its press. */
  onClick?: () => void
  /** Or a link (Warpcore's spend, to /spend). */
  href?: string
  /** A button's or link's name when the words say less ("Check again"); the words are its description. */
  label?: string
  /**
   * What a screen reader is told when the item changes, said once in a polite region: a stable
   * sentence ("Sending. 10 seconds to undo."), not each tick. Default: the words. Inside an
   * AppFrame it goes to the frame's one region (contract 5.1c C7); a live, warning or critical item,
   * or one with its own `announce`, is also said when it first shows.
   */
  announce?: string
  /**
   * When the `countdown` is also said, in seconds left (WCAG 2.2.1: warn before time runs out).
   * Each app sets its own: Warpcore `[300, 60]`, Synapse `[60, 30, 10]`. As the countdown reaches
   * one, the item says "<words>, 1 minute left" once, through the same region as `announce`.
   * Default: none.
   */
  announceAt?: readonly number[]
}

/**
 * StatusItem (contract 5.1b #4): one fact at the end of the status line or the top bar, in the
 * overline role: a square mark or a glyph, the words in the tone's ink, and at most one of a
 * countdown, a segmented bar and a text action. The item itself can be a button or a link. Two at
 * most per line: the live one first, then the screen's own fact.
 */
function StatusItem({ tone = "neutral", mark, text, short, countdown, progress, action, onClick, href, label, announce, announceAt, className, ...props }: StatusItemProps) {
  const descriptionId = React.useId()
  const ink = STATUS_INK[tone]
  // One polite region per frame (C7): the frame says the sentence; outside a frame the item does.
  const framed = useFrameAnnouncement(announce ?? text, tone !== "neutral" || announce !== undefined)
  // The countdown's scheduled warnings (Unicron 33), once each, through the same region.
  const warning = useCountdownAnnouncement(countdown, announceAt, (left) => `${label ?? text}, ${countdownLeftWords(left)}`)
  useFrameAnnouncement(warning, false)

  const body = (
    <>
      {mark === "square" ? (
        <span data-slot="status-item-mark" aria-hidden="true" className={cn("size-(--c-accessory-live-mark) shrink-0", STATUS_MARK[tone])} />
      ) : mark ? (
        <span data-slot="status-item-glyph" aria-hidden="true" className={cn("inline-flex shrink-0", ink)}>
          <Icon name={mark} size="sm" />
        </span>
      ) : null}
      <span data-slot="status-item-text" id={descriptionId} className={cn("type-overline truncate whitespace-nowrap", ink, short && "[[data-short-status]_&]:hidden")}>
        {text}
      </span>
      {short ? (
        // The top bar's short form (Warpcore U-01): shown once the bar is out of room. The item keeps its full words as its name.
        <span data-slot="status-item-short" className={cn("type-overline hidden whitespace-nowrap [[data-short-status]_&]:inline", ink)}>
          {short}
        </span>
      ) : null}
      {countdown !== undefined ? (
        <span data-slot="status-item-countdown" aria-hidden="true" className={cn("type-overline shrink-0 tabular-nums", ink)}>
          {`· ${formatCountdown(countdown)}`}
        </span>
      ) : null}
    </>
  )

  const pressable = onClick || href
  const pressClass = cn(
    "hit-area -mx-1 flex min-w-0 items-center gap-2 rounded-sm px-1 py-1 underline-offset-4 transition-[background-color] duration-(--motion-fast) ease-(--motion-ease) hover:bg-state-hover hover:underline active:bg-state-pressed",
    ink
  )

  return (
    <div data-slot="status-item" data-tone={tone} className={cn("flex min-w-0 items-center gap-3", className)} {...props}>
      {href ? (
        <a href={href} aria-label={label ?? (short ? text : undefined)} aria-describedby={label ? descriptionId : undefined} className={pressClass}>
          {body}
        </a>
      ) : onClick ? (
        <ButtonPrimitive aria-label={label ?? (short ? text : undefined)} aria-describedby={label ? descriptionId : undefined} onClick={onClick} className={pressClass}>
          {body}
        </ButtonPrimitive>
      ) : (
        <span className="flex min-w-0 items-center gap-2">{body}</span>
      )}
      {progress && !pressable ? (
        <span data-slot="status-item-progress" aria-hidden="true" className="w-24 shrink-0">
          <Progress value={progress.value} max={progress.max ?? 100} tone={STATUS_PROGRESS[tone]} />
        </span>
      ) : null}
      {action ? (
        <Button variant="ghost" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      ) : null}
      {framed ? null : (
        <span data-slot="status-item-status" role="status" className="sr-only">
          {warning ?? announce ?? text}
        </span>
      )}
    </div>
  )
}

/* ── Status line ─────────────────────────────────────────────────────────────────────────────── */

export interface AppFrameCrumb {
  label: string
  /** A link back to that place. */
  href?: string
  /** Or a press. */
  onClick?: () => void
}

export type AppFrameStatusLineProps = Omit<React.ComponentProps<"header">, "children"> & {
  /** Where you are, outermost first: "Mail", "Inbox". Every crumb but the last is the way back to its place. */
  crumbs?: AppFrameCrumb[]
  /** One Badge after the crumbs (Synapse's SAMPLE). */
  badge?: React.ReactNode
  /**
   * The leading slot: a back button. Default: the frame's own, while a detail is pushed at medium
   * width (decisions §14). `false` keeps it empty.
   */
  back?: AppFrameBack | false
  /** Up to two `StatusItem`s at the end: the live one first, then the screen's own fact. */
  children?: React.ReactNode
}

function Crumbs({ crumbs, badge }: { crumbs: AppFrameCrumb[]; badge?: React.ReactNode }) {
  return (
    <nav data-slot="app-frame-crumbs" aria-label="Breadcrumb" className="flex min-w-0 items-center gap-3">
      <ol className="type-overline flex min-w-0 items-center text-text-body">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          const link = !last && (crumb.href || crumb.onClick)
          // The link carries the 44px touch target; its words are cut in a span inside it. `truncate`
          // on the link itself would clip the target too (overflow: hidden clips an element's own
          // ::before), leaving a 16px tall link on a touch tablet.
          const crumbClass = "hit-area inline-flex min-w-0 rounded-sm underline-offset-4 hover:underline"
          return (
            <li key={`${i}-${crumb.label}`} className={cn("flex min-w-0 items-center", last ? "shrink" : "shrink-0")}>
              {i > 0 ? (
                <span aria-hidden="true" className="whitespace-pre">
                  {" / "}
                </span>
              ) : null}
              {link && crumb.href ? (
                <a href={crumb.href} className={crumbClass}>
                  <span className="truncate">{crumb.label}</span>
                </a>
              ) : link ? (
                <ButtonPrimitive onClick={crumb.onClick} className={crumbClass}>
                  <span className="truncate">{crumb.label}</span>
                </ButtonPrimitive>
              ) : (
                <span className="truncate" aria-current={last ? "page" : undefined}>
                  {crumb.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {badge ? <span className="inline-flex shrink-0">{badge}</span> : null}
    </nav>
  )
}

/**
 * AppFrameStatusLine (contract 5.1a): the desktop top line of the sidebar apps: the breadcrumb at
 * the start in body ink, the status at the end in label ink, both in the overline role, over a
 * hairline (Vale Desktop / 01: crumbs at y 28, the rule at y 63, from x 276 to 1392). At medium
 * width a pushed detail's back button takes the leading slot.
 */
function AppFrameStatusLine({ crumbs, badge, back, className, children, ...props }: AppFrameStatusLineProps) {
  const frame = useAppFrame()
  if (frame.phone) return null
  const way = back === false ? null : (back ?? frame.back)
  return (
    <header
      data-slot="app-frame-status-line"
      className={cn("flex h-16 min-w-0 items-center gap-6 pt-2 rule-b [grid-area:header]", className)}
      {...props}
    >
      {way ? <FloatButton label={way.label} icon="arrow--left" onClick={way.onBack} /> : null}
      {crumbs?.length ? <Crumbs crumbs={crumbs} badge={badge} /> : null}
      <div data-slot="app-frame-status-line-status" className="ms-auto flex min-w-0 items-center gap-6">
        {children}
      </div>
    </header>
  )
}

/* ── Warpcore's top bar ──────────────────────────────────────────────────────────────────────── */

/**
 * What the top bar gives up when it runs out of room, in Warpcore's order (U-01), as data
 * attributes on the bar: the status's short form, the wordmark, the primary's word, the tab
 * numbers, the tab words. The bar's own CSS and the status item's read them.
 */
const TOP_BAR_FLAGS = ["data-short-status", "data-no-wordmark", "data-icon-action", "data-no-index", "data-icon-tabs"] as const

/**
 * Fits the bar: from the full form, it gives up one thing at a time until its content fits. It
 * measures the DOM it has drawn and sets attributes only, so no render waits on it; it runs again
 * after every render and whenever the bar's width changes, so it widens back when there is room.
 */
function useCollapseFlags(bar: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const fit = React.useCallback(() => {
    const el = bar.current
    if (!el || !enabled) return
    for (const flag of TOP_BAR_FLAGS) el.removeAttribute(flag)
    let stage = 0
    while (el.scrollWidth > el.clientWidth + 1 && stage < TOP_BAR_FLAGS.length) {
      el.setAttribute(TOP_BAR_FLAGS[stage], "")
      stage += 1
    }
    el.setAttribute("data-stage", String(stage))
  }, [bar, enabled])
  React.useLayoutEffect(fit)
  React.useLayoutEffect(() => {
    const el = bar.current
    if (!el || !enabled || typeof ResizeObserver !== "function") return
    let width = el.clientWidth
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return
      width = el.clientWidth
      fit()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [bar, enabled, fit])
}

export type AppFrameTopBarProps = Omit<React.ComponentProps<"header">, "children"> & {
  /** `AppLockup`, at the start, in the column the sidebar apps give their sidebar. */
  lockup?: React.ReactNode
  /** `TopTabs` with a `TopTab` per section. */
  tabs?: React.ReactNode
  /** One `StatusItem` (the spend), first in the right cluster. Give it a `short` form. */
  status?: React.ReactNode
  /** The primary Button ("New task"); icon-only when the bar runs out of room. */
  action?: AppFrameAction
  /** Float buttons at the end (search, settings), size m. */
  actions?: React.ReactNode
  /**
   * The leading slot: a back button, before the lockup. Default: the frame's own, while a detail is
   * pushed at medium width (contract 5.1b #4, decisions §14: Warpcore keeps its top-bar back
   * button). `false` keeps it empty.
   */
  back?: AppFrameBack | false
}

/**
 * AppFrameTopBar: Warpcore's desktop bar (contract 5.2), 64 high over a hairline: the lockup, the
 * top tabs, and on the right the status, the primary Button and the float buttons (Desktop / 01).
 * When it runs out of room (medium width) it gives up room in Warpcore's order (U-01): the status
 * takes its short form; the wordmark hides; the primary becomes an icon-only float button with the
 * same name; the tab numbers hide; the tabs go icon only, keeping their names. The status never hides.
 *
 * While a detail is pushed at medium width (the list is hidden), the way back is a float button in
 * the leading slot, before the lockup, as in the status line of the sidebar apps. It never hides.
 */
function AppFrameTopBar({ lockup, tabs, status, action, actions, back, className, ...props }: AppFrameTopBarProps) {
  const frame = useAppFrame()
  const bar = React.useRef<HTMLElement>(null)
  useCollapseFlags(bar, !frame.phone)
  if (frame.phone) return null
  const wide = frame.layout === "expanded"
  const way = back === false ? null : (back ?? frame.back)

  return (
    <header
      ref={bar}
      data-slot="app-frame-top-bar"
      className={cn(
        "flex h-16 min-w-0 items-center gap-6 overflow-hidden rule-b [grid-area:header]",
        // What the bar gives up, as the flags say (useCollapseFlags).
        "[&[data-no-wordmark]_[data-slot=app-lockup-name]]:sr-only",
        "[&[data-icon-action]_[data-slot=app-frame-top-bar-action]]:hidden",
        "[&:not([data-icon-action])_[data-slot=app-frame-top-bar-action-icon]]:hidden",
        "[&[data-no-index]_[data-slot=top-tab-index]]:hidden",
        "[&[data-icon-tabs]_[data-slot=top-tab-label]]:sr-only",
        className
      )}
      {...props}
    >
      {way ? (
        <div data-slot="app-frame-top-bar-back" className="flex shrink-0 items-center">
          <FloatButton label={way.label} icon="arrow--left" onClick={way.onBack} />
        </div>
      ) : null}
      <div data-slot="app-frame-top-bar-lockup" className={cn("flex shrink-0 items-center", wide && "w-(--c-app-frame-sidebar-width)")}>
        {lockup}
      </div>
      {/* The tabs' own padding is their hit area: pull it back so the first glyph sits on the content's line. */}
      <div data-slot="app-frame-top-bar-tabs" className="-ms-3 flex shrink-0 items-center">
        {tabs}
      </div>
      <div data-slot="app-frame-top-bar-end" className="ms-auto flex shrink-0 items-center gap-6">
        {status}
        <div className="flex items-center gap-3">
          {action ? (
            <>
              <span data-slot="app-frame-top-bar-action" className="inline-flex">
                <Button onClick={action.onClick}>
                  {action.icon ? <Icon name={action.icon} size="sm" /> : null}
                  {action.label}
                </Button>
              </span>
              {/* Out of room: the same action as an icon-only primary float button with the same name. */}
              <span data-slot="app-frame-top-bar-action-icon" className="inline-flex">
                <FloatButton kind="primary" label={action.label} icon={action.icon ?? "add"} onClick={action.onClick} onLongPress={action.onLongPress} longPressLabel={action.longPressLabel} />
              </span>
            </>
          ) : null}
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </div>
      </div>
    </header>
  )
}

export { AppFrameSidebar, AppFrameStatusLine, AppFrameSwitcher, AppFrameTopBar, StatusItem }
