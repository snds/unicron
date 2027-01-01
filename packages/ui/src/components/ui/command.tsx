// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: snds/lockdown · PR snds/unicron (host-contract slice 4) · DSA none (match="keywords" and CommandItemAction; Lockdown 10-desktop-shell §10.6 gaps 4 and 5)
// Promoted from: Seeded in snds/unicron (2026-11 design direction: the search field as a Text Field box, overline group labels, menu rows; no Figma component; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Command as CommandPrimitive, defaultFilter } from "cmdk"
import { cn } from "../../lib/utils"

import { buttonVariants } from "./button"
import { Kbd } from "./kbd"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  type DialogSize,
} from "./dialog"
import { Icon, type IconName } from "../icon"
import { fieldBoxVariants, fieldTextOnTouch } from "./input"

/**
 * What a search is matched against. `value` is cmdk's default: an item's `value` and its
 * `keywords` together. `keywords` matches an item that has keywords on those alone, so an
 * item keyed by an id (`value={item.id}`) is never found by the id's letters; an item
 * without keywords is still matched on its `value`. Both use cmdk's own ranking.
 */
export type CommandMatch = "value" | "keywords"

/** cmdk's ranking over an item's keywords only, or its value when it has none. */
function keywordsFilter(value: string, search: string, keywords?: string[]) {
  return keywords && keywords.length > 0 ? defaultFilter(keywords.join(" "), search) : defaultFilter(value, search)
}

/** The highlighted item's secondary action, if it has one. */
function selectedItemAction(root: HTMLElement) {
  const item = root.querySelector<HTMLElement>('[cmdk-item][data-selected="true"]:not([data-disabled="true"])')
  return item?.querySelector<HTMLElement>('[data-slot="command-item-action"]') ?? null
}

function isDisabled(action: HTMLElement) {
  return action.getAttribute("aria-disabled") === "true" || action.hasAttribute("data-disabled")
}

function Command({
  className,
  match = "value",
  filter,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof CommandPrimitive> & {
  /** What a search matches: `value` (cmdk's default, value and keywords) or `keywords` alone. A `filter` wins over this. */
  match?: CommandMatch
}) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "bg-surface-raised text-text-body type-body flex size-full flex-col gap-2 overflow-hidden rounded p-2",
        className
      )}
      filter={filter ?? (match === "keywords" ? keywordsFilter : undefined)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        // ⌘↵ / Ctrl+Enter runs the highlighted item's CommandItemAction. A host that handles
        // the keys itself calls preventDefault and this steps aside; an item with no action
        // keeps cmdk's Enter (it selects).
        if (e.defaultPrevented || e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
        if (e.nativeEvent.isComposing) return
        const action = selectedItemAction(e.currentTarget)
        if (!action) return
        // A disabled action swallows the keys rather than falling through to the main action.
        e.preventDefault()
        if (!isDisabled(action)) action.click()
      }}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  size = "form",
  showCloseButton = false,
  beforeContent,
  container,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  /** How wide it is: `DialogContent`'s sizes by name, `form` (44% of the window) by default, as the command menu is in the cross-app decisions (§14). */
  size?: DialogSize
  showCloseButton?: boolean
  /** Passed to `DialogContent`: rendered between the backdrop and the popup (a desktop app's drag strip). */
  beforeContent?: React.ReactNode
  /** Passed to `DialogContent`: where the portal goes. */
  container?: React.ComponentProps<typeof DialogContent>["container"]
  children: React.ReactNode
}) {
  const inner = React.useRef<HTMLDivElement>(null)
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          // A third of the way down the area below --c-dialog-titlebar-inset (0px by default). The
          // palette pads itself, so the dialog does not.
          "top-[calc(var(--c-dialog-titlebar-inset)+(100%-var(--c-dialog-titlebar-inset))/3)] translate-y-0 [--c-dialog-padding:0px] [--c-dialog-padding-top:0px]",
          // It hangs from that third, so it has the two thirds below it less the margin, not the whole
          // window: past that the results scroll and the field stays.
          "max-h-[calc((100%-var(--c-dialog-titlebar-inset))*2/3-var(--c-dialog-margin))]",
          // Opened from the keyboard, many times a day: the short fade, both ways.
          "motion-fade-fast",
          // It hangs from a third of the way down, so it can't meet all four edges: it keeps its margin in
          // a narrow window too.
          "rounded-lg p-0 [--dialog-edge:var(--c-dialog-margin)]",
          className
        )}
        size={size}
        showCloseButton={showCloseButton}
        beforeContent={beforeContent}
        container={container}
        // Straight to the search field, so typing right after ⌘K isn't lost.
        initialFocus={() => inner.current?.querySelector<HTMLElement>("[cmdk-input]") ?? true}
      >
        {/* Inside the popup, so the dialog takes its accessible name from it. */}
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {/* Takes no layout (contents): there so focus finds this palette's field, not another's. */}
        <div ref={inner} data-slot="command-dialog-inner" className="contents">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * The search field. It is the Text Field box itself (`fieldBoxVariants`), with SearchField's
 * numbers, so a search field looks the same in the command menu as anywhere else: the raised
 * surface, a 1px rule, 48 tall, 16 in from the sides, the search glyph in the secondary ink 8 from
 * the value, the value in the `ui` role (16px on a touch screen, so iOS does not zoom). Focus draws
 * the field's 2px inside border in the primary fill, and no outer ring (contract §6.2).
 */
function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div
      data-slot="command-input-wrapper"
      className={cn(fieldBoxVariants({ focus: "within" }), "flex min-h-control shrink-0 cursor-text items-center gap-2 px-4")}
    >
      <span className="text-support-foreground flex shrink-0">
        <Icon name="search" />
      </span>
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          fieldTextOnTouch,
          "type-ui text-foreground placeholder:text-muted-foreground min-w-0 flex-1 self-stretch bg-transparent outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CommandList({
  className,
  scrolls = true,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List> & {
  /** Scrolls by itself, up to 288. Pass false where it fills a page or a panel that scrolls. */
  scrolls?: boolean
}) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      data-scrolls={scrolls}
      className={cn(
        "scroll-py-2 outline-none",
        scrolls && "no-scrollbar fade-y max-h-72 overflow-x-hidden overflow-y-auto",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("type-body text-text-secondary px-2.5 py-6 text-center", className)}
      {...props}
    />
  )
}

/**
 * cmdk keeps the highlighted item in view with the browser's `scrollIntoView`, which scrolls
 * every scrolling ancestor, the page included. So an inline Command scrolled the whole window to
 * its first item on mount, and arrowing through results moved the page. This replaces it, on each
 * item and group heading, with a scroll of the result list alone ("nearest": only as far as it
 * takes, so an item already in view, as the first one is on mount, moves nothing).
 */
function scrollWithinList(el: HTMLElement | null) {
  if (!el) return
  el.scrollIntoView = () => {
    const list = el.closest<HTMLElement>("[cmdk-list]")
    if (!list) return
    if (list.dataset.scrolls === "false") return Element.prototype.scrollIntoView?.call(el, { block: "nearest" })
    const item = el.getBoundingClientRect()
    const box = list.getBoundingClientRect()
    if (item.top < box.top) list.scrollTop -= box.top - item.top
    else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom
  }
}

function CommandGroup({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  const groupRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      scrollWithinList(el?.querySelector<HTMLElement>("[cmdk-group-heading]") ?? null)
      if (typeof ref === "function") ref(el)
      else if (ref) ref.current = el
    },
    [ref]
  )
  return (
    <CommandPrimitive.Group
      ref={groupRef}
      data-slot="command-group"
      // The group's label is an overline in label ink, as a menu's section label is.
      className={cn("text-text-body overflow-hidden py-1 **:[[cmdk-group-heading]]:type-overline **:[[cmdk-group-heading]]:text-text-label **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:pt-1 **:[[cmdk-group-heading]]:pb-1 [&_[cmdk-group-items]]:flex [&_[cmdk-group-items]]:flex-col [&_[cmdk-group-items]]:gap-1", className)}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      // The 1px it draws comes out of the space under it (4 above, 3 below): strokes add no height.
      className={cn("bg-line-rule -mx-2 mt-1 mb-0.75 h-px", className)}
      {...props}
    />
  )
}

type CommandItemActionRegistration = { description: string; shortcut: string }
const CommandItemActionContext = React.createContext<((action: CommandItemActionRegistration) => () => void) | null>(null)

/**
 * One result. `value` is its key (what `onSelect` and `Command`'s `value` hand back) and, by
 * default, what a search matches; `keywords` are more words it is found by (a title, a username,
 * a host). With `Command match="keywords"` an item that has keywords is found by those alone,
 * so `value` can be an id. A `CommandItemAction` child adds a second action.
 */
function CommandItem({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  const itemRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      scrollWithinList(el)
      if (typeof ref === "function") ref(el)
      else if (ref) ref.current = el
    },
    [ref]
  )
  const descriptionId = React.useId()
  const [action, setAction] = React.useState<CommandItemActionRegistration | null>(null)
  const register = React.useCallback((next: CommandItemActionRegistration) => {
    setAction(next)
    return () => setAction((current) => (current === next ? null : current))
  }, [])
  const describedBy = [props["aria-describedby"], action && descriptionId].filter(Boolean).join(" ") || undefined
  return (
    <>
      <CommandPrimitive.Item
        ref={itemRef}
        data-slot="command-item"
        data-has-action={action ? "true" : undefined}
        aria-keyshortcuts={action?.shortcut}
        className={cn(
          // A menu row: 36 tall (44 on a touch screen), a 20px glyph 10 from the words in the ui
          // role, the highlighted row on the opaque highlight fill.
          "type-ui text-text-body data-selected:bg-accent relative flex min-h-9 cursor-default items-center gap-2.5 rounded px-2.5 py-2 outline-hidden select-none pointer-coarse:min-h-touch-min [&_svg:not([class*='size-'])]:size-5 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        )}
        {...props}
        aria-describedby={describedBy}
      >
        <CommandItemActionContext.Provider value={register}>{children}</CommandItemActionContext.Provider>
        <span className="ml-auto flex opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-has-data-[slot=command-item-action]/command-item:hidden group-data-[checked=true]/command-item:opacity-100">
          <Icon name="checkmark" size="sm" />
        </span>
      </CommandPrimitive.Item>
      {/* Outside the item, so cmdk's text-derived value never takes these words in. */}
      {action && (
        <span id={descriptionId} data-slot="command-item-action-description" hidden>
          {action.description}
        </span>
      )}
    </>
  )
}

function isApplePlatform() {
  if (typeof navigator === "undefined") return false
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? ""
  return /mac|iphone|ipad|ipod/i.test(platform)
}

/** The key that runs a CommandItemAction, as shown and as spoken: ⌘↵ on Apple platforms, Ctrl+Enter elsewhere. */
export function commandItemActionShortcut() {
  return isApplePlatform()
    ? { label: "⌘↵", spoken: "Command Enter", aria: "Meta+Enter" }
    : { label: "Ctrl+Enter", spoken: "Control Enter", aria: "Control+Enter" }
}

export interface CommandItemActionProps {
  /** What the action does ("Copy password"). The button's name and tooltip, and what the item announces. */
  label: string
  icon: IconName
  /** Runs on a click of the button, or ⌘↵ / Ctrl+Enter while its item is highlighted. Never selects the item. */
  onAction: () => void
  disabled?: boolean
  className?: string
}

/**
 * A second action on a `CommandItem` (copy, open in a new window), beside its main one (`onSelect`).
 *
 * cmdk keeps focus in the search field and moves a highlight through the items
 * (`aria-activedescendant`), and an item is a `role="option"`, whose content is presentational:
 * nothing inside it may be focusable or interactive to assistive tech (axe's
 * `nested-interactive`). So the action is drawn like an icon button but isn't one: it takes no
 * focus and is hidden from assistive tech. It's reached three ways instead. A pointer clicks it;
 * the click never runs the item's `onSelect`, and focus stays in the search field. The keyboard
 * presses ⌘↵ (Ctrl+Enter off Apple platforms) while the item is highlighted; `Command` runs it. A
 * screen reader hears it with the item: the item is described by "Copy password, Command Enter"
 * and carries `aria-keyshortcuts`. Hovering shows its label and keys. One action per item.
 */
function CommandItemAction({ label, icon, onAction, disabled, className }: CommandItemActionProps) {
  const register = React.useContext(CommandItemActionContext)
  const shortcut = commandItemActionShortcut()

  React.useLayoutEffect(() => {
    if (!register || disabled) return
    return register({ description: `${label}, ${shortcut.spoken}`, shortcut: shortcut.aria })
  }, [register, label, shortcut.spoken, shortcut.aria, disabled])

  // Keep focus (and the highlight) in the search field, and keep cmdk from seeing the press or
  // the click, even a click on a disabled action.
  const hold = (e: React.SyntheticEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }
  return (
    <span
      data-slot="command-item-action-wrapper"
      // A 32px button in a 20px line: it overhangs the row's padding, so the row stays 36 tall.
      className={cn("-my-1.5 ml-auto inline-flex shrink-0", className)}
      onPointerDown={hold}
      onMouseDown={hold}
      onClick={(e) => e.stopPropagation()}
    >
      <span
        data-slot="command-item-action"
        data-disabled={disabled ? "" : undefined}
        aria-hidden
        title={`${label} (${shortcut.label})`}
        className={cn(buttonVariants({ variant: "ghost", size: "icon-xs" }), "cursor-default", disabled && "pointer-events-none opacity-50")}
        onClick={() => {
          if (!disabled) onAction()
        }}
      >
        <Icon name={icon} />
      </span>
    </span>
  )
}

/** The row's keys, in a Kbd at its end. */
function CommandShortcut({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span data-slot="command-shortcut" className={cn("ml-auto flex shrink-0 pl-4", className)} {...props}>
      <Kbd>{children}</Kbd>
    </span>
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandItemAction,
  CommandShortcut,
  CommandSeparator,
}
