// Owned component (not generated): a sidebar row (index, icon, label, count) and the titled group that holds a few of them.
// Promoted from: Seeded in snds/unicron (2.0: Figma Sidebar Row 15:487 and Sidebar Group 195:13818; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { mergeProps } from "@base-ui/react/merge-props"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { useRender } from "@base-ui/react/use-render"

import { SpokenWords, spokenName } from "../../lib/spoken-name"
import { cn } from "../../lib/utils"
import { Icon, type IconName } from "../icon"
import { AppFrameRailContext } from "./app-frame-context"
import {
  NavMark,
  NavMarkTooltipKeys,
  formatNavCount,
  markKeyShortcuts,
  nameWithMark,
  railItemVariants,
  resolveNavMark,
  rovingTarget,
  type NavMarkProp,
} from "./rail"
import { iconGlyphInk, iconTileSwatch, type IconTileSwatch } from "./icon-tile"
import { StatusStack, statusDotOrder, statusStackWords, type StatusStackItem, type StatusStackPull } from "./status-stack"
import { swatchFillClasses, type SwatchId } from "./tile"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card"
import { useReducedMotion } from "../../lib/motion/use-reduced-motion"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/* ── Section ─────────────────────────────────────────────────────────────────────────────────── */

/** `multiple`: each item turns on and off (calendars shown). `single`: one of them (an account). */
export type NavSectionCheckable = "multiple" | "single"

interface NavSectionContextValue {
  collapsed: boolean
  checkable: NavSectionCheckable | undefined
  /** The section is a tree (`tree`): its items are tree items, opened and closed by the arrow keys. */
  tree: boolean
  /** A tree item hands the section the way to open and close it, by its id. */
  registerExpander: (id: string, expand: ((open: boolean) => void) | null) => void
}

const NavSectionContext = React.createContext<NavSectionContextValue | null>(null)

export type NavSectionProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** The group's name, in sentence case: the overline sets the capitals ("Mail · folders"). */
  title: string
  /** How many, joined to the title as `// 004` (cross-app decisions §13). */
  count?: number
  /** One small control beside the heading: a ghost icon Button ("New vault"). Hidden while collapsed. */
  action?: React.ReactNode
  /**
   * The sidebar's rail: every item draws as a `RailItem` (icon over count, its label in a tooltip),
   * and the heading stays only for assistive tech. The frame drives it: inside `AppFrameSidebar`
   * drawn as its rail it defaults to true.
   */
  collapsed?: boolean
  /**
   * Items that turn on and off, or pick one (contract 5.1c C3: real roles inside a `nav`, never a
   * menu's). `multiple`: each `NavItem checked` is a `checkbox` (calendars shown), each its own
   * stop in the tab order, Space toggles it. `single`: the list is a `radiogroup` named by the
   * heading, each item a `radio` (accounts, a filter and not a place); one tab stop, and the arrow
   * keys move the choice, as every radio group does.
   */
  checkable?: NavSectionCheckable
  /**
   * Opt-in tree keys (contract 5.1c C4, Synapse SNA6): the list is a `tree` named by the heading,
   * each item a `treeitem` at its `level`. One tab stop. ↑ ↓ move, → opens a closed item or goes to
   * the first child of an open one, ← closes an open item or goes to the parent, Home and End jump,
   * Enter opens the item's place. Items show their children by `expanded` and `onExpandedChange`;
   * the app renders the children after their parent, one `level` deeper, while it is open. Without
   * `tree` a section is a list of links, whatever the items' levels.
   */
  tree?: boolean
  /**
   * The heading opens and closes the list (Recents): a button with a chevron after the title. Give
   * `open` and `onOpenChange` together; the app keeps the choice. Closed, the list is not drawn.
   */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * NavSection: a group of `NavItem`s under an overline heading, as the sidebars draw them
 * ("Apps · 04", "Mail · folders"): the heading, then the items, each 4px apart. The space
 * between two sections is the sidebar's (Vale draws 28). The group is named by its heading.
 */
function NavSection({ title, count, action, collapsed: collapsedProp, checkable, tree: treeProp = false, open, onOpenChange, className, children, ...props }: NavSectionProps) {
  const rail = React.useContext(AppFrameRailContext)
  const collapsed = collapsedProp ?? rail
  // The rail is a column of rail items: no radio group and no tree there.
  const tree = treeProp && !collapsed
  const radios = checkable === "single" && !collapsed
  const headingId = React.useId()
  const listRef = React.useRef<HTMLUListElement>(null)
  const expanders = React.useRef(new Map<string, (open: boolean) => void>())
  const registerExpander = React.useCallback((id: string, expand: ((open: boolean) => void) | null) => {
    if (expand) expanders.current.set(id, expand)
    else expanders.current.delete(id)
  }, [])
  const context = React.useMemo(() => ({ collapsed, checkable, tree, registerExpander }), [collapsed, checkable, tree, registerExpander])

  // A radio group and a tree are one stop in the tab order: the item with focus, else the checked
  // radio or the current place, else the first. Kept true after every render.
  React.useLayoutEffect(() => {
    if (!radios && !tree) return
    const items = radios ? radioItems(listRef.current) : treeItems(listRef.current)
    if (items.length === 0) return
    const focused = items.find((el) => el === document.activeElement)
    const chosen = radios
      ? items.find((el) => el.getAttribute("aria-checked") === "true")
      : items.find((el) => el.hasAttribute("aria-current"))
    const stop = focused ?? chosen ?? items[0]
    for (const el of items) el.tabIndex = el === stop ? 0 : -1
  })

  const moveTo = (items: HTMLElement[], target: HTMLElement) => {
    for (const el of items) el.tabIndex = el === target ? 0 : -1
    target.focus()
  }

  const onRadioKey = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const items = radioItems(listRef.current)
    const current = document.activeElement as HTMLElement | null
    if (!current || !items.includes(current)) return
    // Both arrow pairs, as a radio group takes them; wrapping; Home and End.
    const key = event.key === "ArrowRight" ? "ArrowDown" : event.key === "ArrowLeft" ? "ArrowUp" : event.key
    const target = rovingTarget(items, current, key, "vertical")
    if (!target) return
    event.preventDefault()
    moveTo(items, target)
    // A radio is chosen as it gets focus.
    if (target.getAttribute("aria-checked") !== "true") target.click()
  }

  const onTreeKey = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const items = treeItems(listRef.current)
    const current = document.activeElement as HTMLElement | null
    const at = current ? items.indexOf(current) : -1
    if (!current || at < 0) return
    const level = treeLevel(current)
    const open = current.getAttribute("aria-expanded")
    const expand = (to: boolean) => {
      const id = current.dataset.treeId
      const run = id ? expanders.current.get(id) : undefined
      run?.(to)
    }
    let target: HTMLElement | undefined
    switch (event.key) {
      case "ArrowDown":
        target = items[at + 1]
        break
      case "ArrowUp":
        target = items[at - 1]
        break
      case "Home":
        target = items[0]
        break
      case "End":
        target = items[items.length - 1]
        break
      case "ArrowRight":
        if (open === "false") {
          event.preventDefault()
          expand(true)
          return
        }
        if (open === "true" && items[at + 1] && treeLevel(items[at + 1]) > level) target = items[at + 1]
        break
      case "ArrowLeft":
        if (open === "true") {
          event.preventDefault()
          expand(false)
          return
        }
        for (let i = at - 1; i >= 0; i--) {
          if (treeLevel(items[i]) < level) {
            target = items[i]
            break
          }
        }
        break
      default:
        return
    }
    // The arrows belong to the tree, also at its ends: the page does not scroll under them.
    event.preventDefault()
    if (target) moveTo(items, target)
  }

  // A heading that opens and closes the list. Never on the rail, which shows no headings.
  const foldable = open !== undefined && !collapsed
  const heading = (
    <>
      {title}
      {count !== undefined ? (
        <>
          <span aria-hidden="true">{` · ${formatNavCount(count)}`}</span>
          <SpokenWords>{count.toLocaleString("en-US")}</SpokenWords>
        </>
      ) : null}
    </>
  )
  // A tree and a radio group carry the heading's name themselves; a list sits in a named group.
  const ownName = tree || radios
  // With a count the name is written out ("Apps, 4"); without one the heading is the name.
  const name = count === undefined ? undefined : spokenName(title, count.toLocaleString("en-US"))
  const naming = { "aria-label": name, "aria-labelledby": name ? undefined : headingId }
  // The rail draws icons only: a group whose rows have none (a list of conversations) leaves the rail.
  if (collapsed && !React.Children.toArray(children).some((child) => React.isValidElement<{ icon?: unknown; tile?: unknown }>(child) && (child.props.icon || child.props.tile))) return null

  return (
    <NavSectionContext.Provider value={context}>
      <div
        data-slot="nav-section"
        data-collapsed={collapsed ? "" : undefined}
        role={ownName ? undefined : "group"}
        {...(ownName ? undefined : naming)}
        className={cn("flex min-w-0 flex-col gap-1", collapsed && "items-center gap-2", className)}
        {...props}
      >
        {/* The heading sits on the rows' icon column (10 in), in the label role and ink (2.26): a
            quiet name for the group, not a Swiss overline. */}
        <div data-slot="nav-section-head" className={cn("flex min-h-5 items-center gap-2 ps-2.5 pe-1", collapsed && "sr-only")}>
          {foldable ? (
            <p className="min-w-0 flex-1">
              <button
                type="button"
                id={headingId}
                aria-label={name}
                aria-expanded={open}
                onClick={() => onOpenChange?.(!open)}
                className="type-label text-text-label hover:text-text-secondary -mx-1 inline-flex max-w-full items-center gap-0.5 rounded-sm px-1 outline-none focus-visible:ring-2 focus-visible:ring-(--line-focus)"
              >
                <span className="truncate">{heading}</span>
                <span data-slot="nav-section-chevron" aria-hidden="true" className={cn("inline-flex shrink-0 transition-[rotate] duration-(--motion-fast) ease-(--motion-ease)", !open && "-rotate-90")}>
                  <Icon name="chevron--down" size={14} />
                </span>
              </button>
            </p>
          ) : (
            <p id={headingId} className="type-label text-text-label min-w-0 flex-1 truncate">
              {heading}
            </p>
          )}
          {action && !collapsed ? (
            // Out of the heading's line box, so a 32px button keeps the heading 20px high.
            <div data-slot="nav-section-action" className="-my-2 flex shrink-0 items-center">
              {action}
            </div>
          ) : null}
        </div>
        {foldable && !open ? null : (
          <ul
          ref={listRef}
          data-slot="nav-section-list"
          role={tree ? "tree" : radios ? "radiogroup" : "list"}
          {...(ownName ? naming : undefined)}
          // Rows 4 apart. Figma's Sidebar Group stacks them 2 apart; 4 keeps a section on the 4px grid.
          className={cn("flex min-w-0 flex-col gap-1", collapsed && "items-center gap-2")}
          onKeyDown={tree ? onTreeKey : radios ? onRadioKey : undefined}
        >
          {children}
        </ul>
        )}
      </div>
    </NavSectionContext.Provider>
  )
}

/** The radios of a one-of-many section, in order, leaving out any that are off. */
function radioItems(root: HTMLElement | null): HTMLElement[] {
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>('[role="radio"]:not([aria-disabled="true"])'))
}

/** The tree items that show (an app may keep a closed branch mounted but hidden), in order. */
function treeItems(root: HTMLElement | null): HTMLElement[] {
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]')).filter((el) => !el.closest("[hidden]"))
}

function treeLevel(el: HTMLElement): number {
  return Number(el.getAttribute("aria-level")) || 1
}

/* ── Item ────────────────────────────────────────────────────────────────────────────────────── */

/** A calendar's, a note's or a persona's colour: one of the twelve swatch roles (contract 5.1b #55). */
export type NavItemSwatch = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

/** The swatch's fill: the one shared class map (Tile's), so a NavItem square and a Tile's swatch read the same role. */
function swatchFill(swatch: NavItemSwatch): string {
  return swatchFillClasses[String(swatch).padStart(2, "0") as SwatchId]
}

export type NavItemTone = "neutral" | "critical"

export type NavItemProps = Omit<useRender.ComponentProps<"a">, "children" | "aria-label"> & {
  /** The place's name, as written. It is the accessible name, with the mark's words after it. */
  label: string
  /** 20px glyph before the label. */
  icon?: IconName
  /** A folio before everything ("01"): the item's number in its list. Not read out. */
  index?: string
  /** The count at the end, or a square, or a key: the mark every navigation item shares. */
  mark?: NavMarkProp
  /** Shorthand for `mark={count}`. */
  count?: number
  /**
   * What the place is doing, as up to three overlapping dots (`StatusStack`): needs you, failed,
   * working, has an automation, a new reply. Its words join the item's name. It stands beside a count.
   */
  status?: readonly StatusStackItem[]
  /** The place's pull requests: the most urgent one's mark, before the dots. */
  pulls?: readonly StatusStackPull[]
  /** The place showing now: the neutral 8% fill, the inset bar, body ink, and `aria-current="page"`. */
  current?: boolean
  /**
   * An item that turns on and off (a calendar shown in the grid): a `checkbox`; or, in a
   * `NavSection checkable="single"`, one of many (an account): a `radio`. A square box before the
   * icon shows it (a square in the square for a radio). Never a menu's role (contract 5.1c C3).
   */
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /**
   * How deep in a tree (folders, nested tags): 0 at the top. Each level steps in by
   * `--c-nav-item-indent`. In a `NavSection tree` it is also the item's `aria-level` (level + 1).
   */
  level?: number
  /**
   * Its children are showing. With `href`, `render` or `onClick` the item still goes to its place,
   * and a chevron button after it opens and closes; without them the whole item opens and closes.
   * In a `NavSection tree`, → and ← open and close it and the chevron is for the pointer only.
   */
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /**
   * One small control at the end: a ghost icon Button (edit a folder, more). With a mouse it
   * shows on hover and focus, over the count; on touch it is always there.
   */
  action?: React.ReactNode
  /** A second line under the label (a vault's owner, why the item is off). Read as its description. */
  description?: React.ReactNode
  /**
   * A short card that opens when a pointer rests on the item for half a second (`HoverCardContent`'s
   * children: a `HoverCardTitle`, then a few facts). Touch never opens it, so it holds nothing that
   * is only there. Not drawn while the sidebar is collapsed, where the tooltip names the item.
   */
  hoverCard?: React.ReactNode
  /** `critical`: something there is broken (an account that stopped syncing). Ink and a glyph, and words in the name. */
  tone?: NavItemTone
  /** The words `tone="critical"` adds to the name. Default "error". */
  toneLabel?: string
  /** A colour square in the icon's place: a calendar, a persona. */
  swatch?: NavItemSwatch
  /** A project's mark in the icon's place: its glyph in its colour, with no square since 2.26 (the Icon Tile stays for heads and rows). */
  tile?: { icon: IconName; swatch?: IconTileSwatch | null }
  /** Off: half strength, still in the tab order so its `description` (the reason) can be read. */
  disabled?: boolean
}

/**
 * NavItem: one place in a sidebar, the 2.0 Sidebar Row (Figma 15:487). Index (caption), icon (20),
 * label (ui 13/20), count (caption), then the 18px trailing slot; 6 / 10 padding, 10 apart, 32 tall,
 * on the 6px corner. Hover is the 5% wash. Current is the neutral 8% fill (surface/selected) with
 * a 2 × 16 inset bar in the accent text colour and the label in ui/emphasis body ink, never an
 * accent fill. A disclosure chevron sits inline after the label (Sidebar Group).
 *
 * A link when it has `href` (or a router link through `render`), otherwise a button. Inside a
 * collapsed `NavSection` it draws as a `RailItem`.
 */
function NavItem({
  label,
  icon,
  index,
  mark,
  count,
  status,
  pulls,
  current = false,
  checked,
  onCheckedChange,
  level = 0,
  expanded,
  onExpandedChange,
  action,
  description,
  hoverCard,
  tone = "neutral",
  toneLabel = "error",
  swatch,
  tile,
  disabled = false,
  render,
  className,
  style,
  onClick,
  ...props
}: NavItemProps) {
  const section = React.useContext(NavSectionContext)
  // In a section, the section says; alone (the sidebar's pinned Settings), the sidebar's rail does.
  const rail = React.useContext(AppFrameRailContext)
  const collapsed = section?.collapsed ?? rail
  const descriptionId = React.useId()
  const treeId = React.useId()
  const inTree = Boolean(section?.tree) && !collapsed
  const resolved = resolveNavMark(mark ?? count)
  const critical = tone === "critical"
  const hasStack = Boolean(status?.length || pulls?.length)
  const name = nameWithMark(label, resolved, ...statusStackWords({ items: status, pulls }), critical && toneLabel)
  const scroll = useNameScroll()
  // The dots have a tooltip of their own: while the pointer is on them the row's card stays shut.
  const onStack = React.useRef(false)
  const [cardOpen, setCardOpen] = React.useState(false)

  const checkable = checked !== undefined
  const isLink = Boolean(props.href) || Boolean(render)
  // An item with nowhere to go and children to show is its own disclosure.
  const selfDisclosure = expanded !== undefined && !checkable && !isLink && !onClick
  const radio = checkable && section?.checkable === "single"
  // Real roles inside a nav (contract 5.1c C3): a checkbox, or a radio of a radio group; a tree item in a tree.
  const role = checkable ? (radio ? "radio" : "checkbox") : inTree ? "treeitem" : undefined

  // The section opens and closes a tree item from the arrow keys, through the latest handler.
  const latestExpand = React.useRef(onExpandedChange)
  React.useLayoutEffect(() => {
    latestExpand.current = onExpandedChange
  })
  const registerExpander = section?.registerExpander
  const expandable = inTree && expanded !== undefined
  React.useLayoutEffect(() => {
    if (!expandable || !registerExpander) return
    registerExpander(treeId, (open) => latestExpand.current?.(open))
    return () => registerExpander(treeId, null)
  }, [expandable, registerExpander, treeId])

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    if (event.defaultPrevented) return
    if (checkable) onCheckedChange?.(radio ? true : !checked)
    if (selfDisclosure) onExpandedChange?.(!expanded)
  }

  const ownProps = {
    "aria-label": name,
    "aria-current": current ? ("page" as const) : undefined,
    "aria-checked": checkable ? checked : undefined,
    "aria-expanded": selfDisclosure || expandable ? expanded : undefined,
    "aria-level": inTree ? level + 1 : undefined,
    "data-tree-id": inTree ? treeId : undefined,
    "aria-disabled": disabled || undefined,
    "aria-describedby": description && !collapsed ? descriptionId : undefined,
    "aria-keyshortcuts": markKeyShortcuts(resolved),
    role,
    type: isLink ? undefined : ("button" as const),
    onClick: handleClick,
  }

  const Wrapper = section ? "li" : "div"
  // In a radio group or a tree the item itself is the child the group owns: the list item steps back.
  const wrapperRole = section && !collapsed && (section.tree || section.checkable === "single") ? "none" : undefined

  // Ink per part, as Figma binds it (Default, then Selected). The count stays the label ink on
  // the selected fill too, as drawn. A critical item keeps its ink when selected: its label takes
  // the word step, which reads on the selected fill, and its icon the mark step.
  const ink = {
    // A reading part, so the label ink, never the faint one (Unicron 25: faint is for disabled and decoration).
    index: "text-text-label",
    icon: current ? "text-text-body" : critical ? "text-critical-text" : "text-text-secondary",
    label: critical ? "text-status-failed-word" : current ? "text-text-body" : "text-text-secondary",
    count: "text-text-label",
    description: "text-text-label",
  }

  const content = (
    <>
      {index ? (
        <span data-slot="nav-item-index" aria-hidden="true" className={cn("type-caption shrink-0", ink.index)}>
          {index}
        </span>
      ) : null}
      {checkable ? <CheckMark checked={Boolean(checked)} radio={Boolean(radio)} /> : null}
      {icon && !tile ? <Icon name={icon} /> : null}
      {/* A project's mark, drawn as its bare glyph in its colour (2.26): no square, so every row's
          text starts on one column, 40 from the row's edge. */}
      {tile ? (
        <span data-slot="nav-item-tile" data-swatch={iconTileSwatch(tile.swatch) ?? undefined} aria-hidden="true" className={cn("inline-flex shrink-0", iconGlyphInk(tile.swatch))}>
          <Icon name={tile.icon} />
        </span>
      ) : null}
      {swatch ? (
        <span data-slot="nav-item-swatch" aria-hidden="true" className="inline-flex size-5 shrink-0 items-center justify-center">
          <span className={cn("size-2", swatchFill(swatch))} />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-0.5">
          <NavItemLabel scroll={scroll} label={label} tip={!hoverCard} className={cn(current ? "type-ui-emphasis" : "type-ui", ink.label)} />
          {selfDisclosure ? (
            // The item is its own disclosure: the chevron sits after the label (Sidebar Group),
            // pointing right when closed and down when open.
            <span data-slot="nav-item-chevron" aria-hidden="true" className={cn("inline-flex shrink-0 text-text-label transition-[rotate] duration-(--motion-fast) ease-(--motion-ease)", !expanded && "-rotate-90")}>
              <Icon name="chevron--down" size="sm" />
            </span>
          ) : null}
        </span>
        {description ? (
          <span id={descriptionId} data-slot="nav-item-description" className={cn("type-caption", ink.description)}>
            {description}
          </span>
        ) : null}
      </span>
      {critical ? <Icon name="warning--alt" size="sm" /> : null}
      {/* Never drawn: it keeps the label and its number two words, so what's read matches what's seen
          ("Automations 2", not "Automations2"; label-content-name-mismatch). */}
      {resolved ? " " : null}
      <span
        data-slot="nav-item-count"
        className={cn(
          // The 18px trailing slot: the mark centers in it, so marks line up down the sidebar.
          "inline-flex h-(--c-nav-item-trailing) min-w-(--c-nav-item-trailing) shrink-0 items-center justify-center empty:hidden",
          // A mouse finds the action over the count: the count steps aside while it shows.
          action && "pointer-fine:group-hover/nav-item:invisible pointer-fine:group-focus-within/nav-item:invisible"
        )}
      >
        <NavMark mark={resolved} placement="inline" type="caption" className={ink.count} />
      </span>
      {hasStack ? (
        // The dots stay when the pointer brings the action: the row makes room for it beside them.
        <span
          data-slot="nav-item-status"
          className={cn("inline-flex shrink-0 items-center", action && "pointer-fine:group-hover/nav-item:me-6 pointer-fine:group-focus-within/nav-item:me-6")}
          onPointerEnter={() => {
            onStack.current = true
            setCardOpen(false)
          }}
          onPointerLeave={() => {
            onStack.current = false
          }}
        >
          <StatusStack items={status} pulls={pulls} title={scroll.reduced && scroll.isCut() && !hoverCard ? label : undefined} />
        </span>
      ) : null}
    </>
  )

  const main = useRender({
    defaultTagName: isLink ? "a" : "button",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          // Padding 6 / 12, gap 10: 32 tall. The row reaches 2 past its column each side (below), so the
          // words stand 10 in, on the headings' line, and the selected bar keeps 8 clear of them. The start padding grows by one
          // indent per level. On a coarse pointer it takes a touch across 44 (contract 6.6).
          "hit-area flex min-h-8 min-w-0 flex-1 items-center gap-2.5 rounded py-1.5 ps-[calc(--spacing(3)+var(--nav-item-level,0)*var(--c-nav-item-indent))] pe-3 text-start select-none",
          // The glyphs take this ink; the index, label and count set their own.
          ink.icon,
          disabled && "pointer-events-none"
        ),
        style: level > 0 ? ({ "--nav-item-level": level } as React.CSSProperties) : undefined,
      },
      props,
      ownProps,
      { children: content }
    ),
    state: { slot: "nav-item-main" },
  })

  if (collapsed) {
    return (
      <Wrapper role={wrapperRole} data-slot="nav-item" data-collapsed="" className="flex">
        <Tooltip>
          <TooltipPrimitive.Trigger
            render={render ?? (isLink ? <a /> : <ButtonPrimitive />)}
            data-slot="nav-item-main"
            data-state={current ? "active" : "default"}
            className={railItemVariants({ state: current ? "active" : "default", className })}
            style={style}
            {...(mergeProps<"a">(props, { ...ownProps, type: undefined }) as TooltipPrimitive.Trigger.Props)}
          >
            {tile ? (
              <span data-slot="nav-item-tile" aria-hidden="true" className={cn("inline-flex shrink-0", iconGlyphInk(tile.swatch))}>
                <Icon name={tile.icon} />
              </span>
            ) : icon ? (
              <Icon name={icon} />
            ) : null}
            {/* The rail has room for one mark: the most urgent dot. */}
            {hasStack && !resolved ? <StatusStack items={status?.length ? [mostUrgent(status)] : []} pulls={status?.length ? [] : pulls} tooltip={false} /> : <NavMark mark={resolved} placement="below" />}
          </TooltipPrimitive.Trigger>
          <TooltipContent side="right">
            {label}
            <NavMarkTooltipKeys mark={resolved} />
          </TooltipContent>
        </Tooltip>
      </Wrapper>
    )
  }

  const chevron = (
    <span className={cn("inline-flex transition-[rotate] duration-(--motion-fast) ease-(--motion-ease)", !expanded && "-rotate-90")}>
      <Icon name="chevron--down" size="sm" />
    </span>
  )
  const disclosure =
    expanded !== undefined && !selfDisclosure && inTree ? (
      // In a tree the arrow keys open and close the item, and a tree item holds no button of its
      // own: the chevron is the pointer's way, out of the tab order and hidden from assistive tech.
      <span
        data-slot="nav-item-disclosure"
        aria-hidden="true"
        onClick={() => onExpandedChange?.(!expanded)}
        className="hit-area me-1 inline-flex size-6 shrink-0 cursor-default items-center justify-center rounded-sm text-text-label transition-[color,background-color] duration-(--motion-fast) ease-(--motion-ease) hover:bg-state-hover hover:text-text-body active:bg-state-pressed"
      >
        {chevron}
      </span>
    ) : expanded !== undefined && !selfDisclosure ? (
      <ButtonPrimitive
        data-slot="nav-item-disclosure"
        aria-expanded={expanded}
        aria-label={`${expanded ? "Collapse" : "Expand"} ${label}`}
        onClick={() => onExpandedChange?.(!expanded)}
        className="hit-area me-1 inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-text-label transition-[color,background-color] duration-(--motion-fast) ease-(--motion-ease) hover:bg-state-hover hover:text-text-body active:bg-state-pressed"
      >
        {chevron}
      </ButtonPrimitive>
    ) : null

  return (
    <Wrapper
      role={wrapperRole}
      data-slot="nav-item"
      data-current={current ? "" : undefined}
      data-tone={tone}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        // What shows between overlapping dots: the row's own fill.
        "[--stack-ground:var(--nav-ground,var(--surface-ground))] hover:[--stack-ground:color-mix(in_oklab,var(--text-body)_5%,var(--nav-ground,var(--surface-ground)))] data-current:[--stack-ground:color-mix(in_oklab,var(--text-body)_8%,var(--nav-ground,var(--surface-ground)))]",
        "group/nav-item relative -mx-0.5 flex min-w-0 items-center rounded transition-[background-color] duration-(--motion-fast) ease-(--motion-ease)",
        // Hover is the 5% wash, pressed and current the 8% fill (surface/selected), never the accent.
        "hover:bg-surface-hover has-[>[data-slot=nav-item-main]:active]:bg-surface-selected",
        "data-current:bg-surface-selected data-current:hover:bg-surface-selected",
        disabled && "opacity-50",
        className
      )}
      style={style}
      onPointerEnter={(event: React.PointerEvent) => event.pointerType !== "touch" && scroll.start()}
      onPointerLeave={scroll.stop}
      onFocus={(event: React.FocusEvent) => event.target.matches(":focus-visible") && scroll.start()}
      onBlur={scroll.stop}
    >
      {current ? (
        // The inset bar: 2 × 16, 2px in from the start edge and 8 clear of the words, in the accent's text colour.
        <span data-slot="nav-item-bar" aria-hidden="true" className="pointer-events-none absolute start-(--c-selected-bar-start) top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-xs bg-primary-text" />
      ) : null}
      {hoverCard ? (
        <HoverCard open={cardOpen} onOpenChange={(open) => setCardOpen(open && !onStack.current)}>
          <HoverCardTrigger render={main} />
          <HoverCardContent>{hoverCard}</HoverCardContent>
        </HoverCard>
      ) : (
        main
      )}
      {disclosure}
      {action ? (
        <div
          data-slot="nav-item-action"
          className="flex shrink-0 items-center pe-1 pointer-fine:absolute pointer-fine:inset-y-0 pointer-fine:end-1 pointer-fine:pe-0 pointer-fine:opacity-0 pointer-fine:group-hover/nav-item:opacity-100 pointer-fine:group-focus-within/nav-item:opacity-100"
        >
          {action}
        </div>
      ) : null}
    </Wrapper>
  )
}

const mostUrgent = (status: readonly StatusStackItem[]) => [...status].sort((a, b) => statusDotOrder.indexOf(a.kind) - statusDotOrder.indexOf(b.kind))[0]!

/* ── A name too long for its row ─────────────────────────────────────────────────────────────── */

/** A knob read at run time; without the stylesheet (a test), the fallback. */
function knob(el: Element, name: string, fallback: number): number {
  const read = Number.parseFloat(getComputedStyle(el).getPropertyValue(name))
  return Number.isFinite(read) ? read : fallback
}

type NameScroll = { ref: React.RefObject<HTMLSpanElement | null>; reduced: boolean; isCut: () => boolean; start: () => void; stop: () => void }

/**
 * Scrolls a cut-off name to its end while the row is pointed at or focused, at a reading speed, and
 * back when it isn't. The dots and the icon never move, and a name that fits stays still. With motion
 * off it never moves: the name is in a tooltip instead.
 */
function useNameScroll(): NameScroll {
  const ref = React.useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const frame = React.useRef<number | null>(null)
  const isCut = React.useCallback(() => Boolean(ref.current && ref.current.scrollWidth > ref.current.clientWidth + 1), [])
  const halt = React.useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current)
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    timer.current = null
    frame.current = null
  }, [])
  const start = React.useCallback(() => {
    const el = ref.current
    if (!el || reduced || timer.current !== null || frame.current !== null) return
    timer.current = setTimeout(() => {
      timer.current = null
      if (!isCut()) return
      const speed = knob(el, "--c-nav-item-scroll-speed", 60)
      // Right to left, a scroller counts down from 0.
      const way = getComputedStyle(el).direction === "rtl" ? -1 : 1
      const from = Math.abs(el.scrollLeft)
      let began: number | null = null
      const step = (now: number) => {
        began ??= now
        const end = el.scrollWidth - el.clientWidth
        const at = Math.min(end, from + ((now - began) / 1000) * speed)
        el.scrollLeft = at * way
        frame.current = at < end ? requestAnimationFrame(step) : null
      }
      frame.current = requestAnimationFrame(step)
    }, knob(el, "--c-nav-item-scroll-delay", 400))
  }, [isCut, reduced])
  const stop = React.useCallback(() => {
    halt()
    const el = ref.current
    if (el && el.scrollLeft !== 0) el.scrollTo?.({ left: 0, behavior: reduced ? "auto" : "smooth" })
  }, [halt, reduced])
  React.useEffect(() => halt, [halt])
  return { ref, reduced, isCut, start, stop }
}

function NavItemLabel({ scroll, label, tip, className }: { scroll: NameScroll; label: string; tip: boolean; className: string }) {
  const [open, setOpen] = React.useState(false)
  const words = (
    <span ref={scroll.ref} data-slot="nav-item-label" className={cn("fade-scroll", className)}>
      {label}
    </span>
  )
  if (!scroll.reduced || !tip) return words
  return (
    <Tooltip open={open} onOpenChange={(next) => setOpen(next && scroll.isCut())}>
      <TooltipTrigger render={words} />
      <TooltipContent side="bottom" align="start">
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

/** The box a checkable item shows: a hairline square, filled with ink and a check when on (a square in a square, for one-of-many). */
function CheckMark({ checked, radio }: { checked: boolean; radio: boolean }) {
  return (
    <span
      data-slot="nav-item-check"
      data-checked={checked ? "" : undefined}
      aria-hidden="true"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-sm",
        checked && !radio ? "bg-text-body text-surface-ground" : "bg-surface-raised inset-ring inset-ring-text-label"
      )}
    >
      {checked && radio ? <span className="bg-text-body size-2" /> : null}
      {checked && !radio ? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" strokeLinejoin="miter" className="size-4">
          <path d="M4 8.5 6.75 11.25 12 5.5" />
        </svg>
      ) : null}
    </span>
  )
}

export { NavItem, NavSection }
