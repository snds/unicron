// Owned component (not generated): the round chip that filters a list, and the row that holds them.
// Promoted from: Seeded in snds/unicron (2026-11 design direction, Figma 15:503; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority"

import type { ControlShape } from "../../lib/control-shape"
import { cn } from "../../lib/utils"
import { Icon, type IconName } from "../icon"
import { formatListCount } from "./list-row"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "./dropdown-menu"

export type FilterChipGroupType = "single" | "multiple"
/**
 * What a chip does. `toggle` (the default) filters: on or off, or one of a group. `trigger` opens
 * something from the chip in place (a picker, a menu): a trailing `chevron--down` and
 * `aria-haspopup`; while its picker is open (`aria-expanded`) it draws inverted, as Figma draws it.
 * `button` is a plain action (the repository chip opens Envs). Neither of the last
 * two has an on look (contract 5.1c C13, Warpcore NA2).
 */
export type FilterChipKind = "toggle" | "trigger" | "button"

const chip = cva(
  // Figma Filter Chip 15:503 (2.0): a round pill, 28 tall, 10 in, 6 to an icon. Since 2.26 fill-only:
  // at rest the ui role in secondary ink on the 5% wash, no edge; on, a 12% wash and ui/emphasis in
  // body ink. Under 44, so a touch reaches it across 44 (hit-area).
  "hit-area inline-flex h-control-s shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 whitespace-nowrap select-none transition-colors duration-(--motion-fast) disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      active: {
        // Fill-only (2.26): a 5% wash at rest, no line; the composer is the one thing with a line.
        false: "type-ui text-text-secondary bg-surface-quiet hover:bg-surface-quiet-strong active:bg-[color-mix(in_oklab,var(--text-body)_11%,transparent)]",
        true: "type-ui-emphasis bg-[color-mix(in_oklab,var(--text-body)_12%,transparent)] text-text-body hover:bg-[color-mix(in_oklab,var(--text-body)_15%,transparent)] active:bg-[color-mix(in_oklab,var(--text-body)_18%,transparent)]",
      },
    },
    defaultVariants: { active: false },
  }
)

// A trigger chip while its picker is open: the on look, with a trailing chevron.
const TRIGGER_OPEN =
  "gap-1 pr-1.5 aria-expanded:bg-[color-mix(in_oklab,var(--text-body)_12%,transparent)] aria-expanded:text-text-body"

/** A filter chip's classes, for something drawn as one. */
function filterChipVariants({ active = false, shape = "default", className }: { active?: boolean; shape?: ControlShape; className?: string } = {}): string {
  return cn(chip({ active }), shape === "soft" && "rounded-sm", className)
}

interface GroupValue {
  type: FilterChipGroupType
  isActive: (value: string) => boolean
  toggle: (value: string) => void
  /** Single: which chip takes the Tab stop (the checked one, else the first). */
  tabStop: string | null
  register: (value: string, disabled: boolean, element: HTMLElement | null) => () => void
  shape: ControlShape
}

const GroupContext = React.createContext<GroupValue | null>(null)

export type FilterChipProps = Omit<ButtonPrimitive.Props, "value" | "children" | "className"> & {
  className?: string
  /** `toggle` (default), `trigger` (opens a picker or a menu in place) or `button` (a plain action). */
  kind?: FilterChipKind
  /**
   * An icon before the words. Pass it here, not inside `children`: the words are one inline run, so an icon in
   * them sits on the text's baseline and lifts the whole label off the chip's centre.
   */
  icon?: IconName
  /** Something drawn in the icon's place: a `BranchMark`, a `LeftRing`. */
  mark?: React.ReactNode
  /** The words, in sentence case ("All"). The chip sets the capitals, unless `keepCase`. */
  children: React.ReactNode
  /**
   * Keep the label's own case instead of setting capitals: for a label that is data, such as a
   * person's name ("Ana McKay", "Joris van der Berg"), which capitals would mangle. Same role, same
   * size; only the case is kept (Vale 8).
   */
  keepCase?: boolean
  /** In a group: what this chip stands for. */
  value?: string
  /** After the label: how many rows the filter shows ("All 12"). A number is written as decisions §13 says. */
  count?: number | React.ReactNode
  /** Outside a group: on or off, as a toggle (`aria-pressed`). */
  active?: boolean
  defaultActive?: boolean
  onActiveChange?: (active: boolean) => void
  /** The corner: fully round, or `soft` (6px). In a group, the group's, unless set here. */
  shape?: ControlShape
}

/**
 * FilterChip (Figma Filter Chip 15:503): a round or a soft chip (`shape`). Off is secondary ink on a
 * light wash; on, body ink on a stronger one. In a `FilterChipGroup` of `type="single"` it is a radio (`aria-checked`, arrow keys); of
 * `type="multiple"`, or on its own, a toggle button (`aria-pressed`).
 *
 * `kind="trigger"` and `kind="button"` are plain buttons in the chip's look, never on: no
 * `aria-pressed`, no radio role, and a group does not count them. Put them beside a group, or in
 * its `action` slot. A trigger works as the `render` of a `PopoverTrigger` or `DropdownMenuTrigger`,
 * which then sets its `aria-haspopup` and `aria-expanded`; while its layer is open it draws inverted
 * ink, the on look, and still says `aria-expanded` (Unicron 50). Being open is not being on: it
 * takes no `aria-pressed`.
 */
function FilterChip({
  kind = "toggle",
  icon,
  mark,
  children,
  keepCase = false,
  value,
  count,
  active: activeProp,
  defaultActive = false,
  onActiveChange,
  shape: shapeProp,
  disabled,
  className,
  onClick,
  onKeyDown,
  ref: forwardedRef,
  ...props
}: FilterChipProps) {
  const toggle = kind === "toggle"
  const group = React.useContext(GroupContext)
  const shape = shapeProp ?? group?.shape ?? "default"
  const [own, setOwn] = React.useState(defaultActive)
  const inGroup = toggle && group !== null && value !== undefined
  const active = toggle && (inGroup ? group.isActive(value) : (activeProp ?? own))
  const register = toggle ? group?.register : undefined
  const ref = React.useRef<HTMLButtonElement>(null)
  // A trigger's own ref and the one a `PopoverTrigger` hands it, both.
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      ref.current = node
      if (typeof forwardedRef === "function") forwardedRef(node)
      else if (forwardedRef) (forwardedRef as React.RefObject<HTMLButtonElement | null>).current = node
    },
    [forwardedRef]
  )
  React.useEffect(
    () => (register && value !== undefined ? register(value, Boolean(disabled), ref.current) : undefined),
    [register, value, disabled]
  )

  const radio = inGroup && group.type === "single"
  const countShown = count !== undefined && count !== null && count !== false

  return (
    <ButtonPrimitive
      ref={setRef}
      data-slot="filter-chip"
      data-kind={kind}
      data-shape={shape}
      data-value={value}
      data-active={active || undefined}
      data-keep-case={keepCase ? "" : undefined}
      role={radio ? "radio" : undefined}
      aria-checked={radio ? active : undefined}
      aria-pressed={radio || !toggle ? undefined : active}
      // A trigger says it opens something; the layer's own trigger overrides this with its kind.
      aria-haspopup={kind === "trigger" ? "dialog" : undefined}
      tabIndex={radio ? (group.tabStop === value ? 0 : -1) : undefined}
      disabled={disabled}
      className={filterChipVariants({ active, shape, className: cn(kind === "trigger" && TRIGGER_OPEN, className) })}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !toggle) return
        if (inGroup) group.toggle(value)
        else {
          const next = !active
          if (activeProp === undefined) setOwn(next)
          onActiveChange?.(next)
        }
      }}
      onKeyDown={onKeyDown}
      {...props}
    >
      {mark ?? (icon ? <Icon name={icon} size="sm" /> : null)}
      {/* One inline run, so the space before the count survives the chip's flex box ("All 12"). */}
      <span data-slot="filter-chip-label" className={keepCase ? "normal-case" : undefined}>
        {children}
        {countShown ? (
          <>
            {" "}
            <span data-slot="filter-chip-count">{typeof count === "number" ? formatListCount(count) : count}</span>
          </>
        ) : null}
      </span>
      {kind === "trigger" ? <Icon name="chevron--down" size="sm" /> : null}
    </ButtonPrimitive>
  )
}

type SingleProps = {
  /** One of many, as radios (the default): one chip is on, and the arrow keys move and choose. */
  type?: "single"
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
}
type MultipleProps = {
  /** Any of many, as toggle buttons. */
  type: "multiple"
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
}

export type FilterChipGroupProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> &
  (SingleProps | MultipleProps) & {
    /** One line that scrolls sideways, cut at the column's edge with no fade. Default: chips wrap. */
    scroll?: boolean
    /**
     * Chip Overflow: one line, and the chips that don't fit fold into a "+N" chip at the end whose
     * menu lists them, checked as they are. The "+N" chip draws a dot when a folded chip is on. With a
     * fine pointer only: on touch the row scrolls, as `scroll` does.
     */
    overflow?: boolean
    /** One control after the chips, outside the scroll (a severity filter, a "More" menu). */
    action?: React.ReactNode
    /** The group's name ("Filter tasks"), when no visible heading names it. */
    label?: string
    /** Every chip's corner, the "+N" chip's too: fully round, or `soft` (6px). */
    shape?: ControlShape
  }

const NONE: readonly string[] = []

/**
 * FilterChipGroup: a row of FilterChips, 8 apart. `type="single"` is a radio group (Left/Right or
 * Up/Down move and choose, Home and End, one Tab stop); `type="multiple"` is a group of toggles.
 * `scroll` keeps it to one line that scrolls; `action` sits after the chips.
 */
function FilterChipGroup(props: FilterChipGroupProps) {
  const {
    type = "single",
    value: valueProp,
    defaultValue,
    onValueChange,
    scroll: scrollProp = false,
    overflow = false,
    action,
    label,
    shape = "default",
    children,
    className,
    onKeyDown,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...rest
  } = props as FilterChipGroupProps & { value?: string | null | readonly string[]; defaultValue?: string | null | readonly string[]; onValueChange?: (value: never) => void }

  const multiple = type === "multiple"
  const [own, setOwn] = React.useState<string | null | readonly string[]>(defaultValue ?? (multiple ? NONE : null))
  const value = valueProp !== undefined ? valueProp : own
  const selected = React.useMemo<readonly string[]>(
    () => (multiple ? ((value as readonly string[] | null) ?? NONE) : value ? [value as string] : NONE),
    [multiple, value]
  )

  // The chips in the group, in the page's order, so the Tab stop falls on the first enabled one
  // when none is checked.
  const [chips, setChips] = React.useState<{ value: string; disabled: boolean; element: HTMLElement | null }[]>([])
  const register = React.useCallback((chipValue: string, disabled: boolean, element: HTMLElement | null) => {
    setChips((list) =>
      [...list.filter((c) => c.value !== chipValue), { value: chipValue, disabled, element }].sort((a, b) =>
        a.element && b.element && a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1
      )
    )
    return () => setChips((list) => list.filter((c) => c.value !== chipValue))
  }, [])

  const rootRef = React.useRef<HTMLDivElement>(null)
  const folds = useFolds(overflow, rootRef, chips)
  // Touch, or a host that can't tell: the row scrolls instead.
  const scroll = scrollProp || (overflow && !folds.fine)
  const checked = !multiple && typeof value === "string" ? value : null
  const enabled = chips.filter((c) => !c.disabled)
  const tabStop = checked !== null && enabled.some((c) => c.value === checked) ? checked : (enabled[0]?.value ?? null)

  const commit = React.useCallback(
    (next: string | readonly string[]) => {
      if (valueProp === undefined) setOwn(next)
      ;(onValueChange as ((v: unknown) => void) | undefined)?.(Array.isArray(next) ? [...next] : next)
    },
    [valueProp, onValueChange]
  )

  const ctx = React.useMemo<GroupValue>(
    () => ({
      type,
      isActive: (chipValue) => selected.includes(chipValue),
      toggle: (chipValue) => {
        if (multiple) commit(selected.includes(chipValue) ? selected.filter((v) => v !== chipValue) : [...selected, chipValue])
        else if (chipValue !== checked) commit(chipValue)
      },
      tabStop,
      register,
      shape,
    }),
    [type, selected, multiple, commit, checked, tabStop, register, shape]
  )

  const moveRadio = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (multiple || event.defaultPrevented) return
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"]
    if (!keys.includes(event.key)) return
    const radios = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-slot="filter-chip"][role="radio"]') ?? []).filter(
      (el) => !el.hasAttribute("disabled") && !el.hasAttribute("data-disabled")
    )
    if (radios.length === 0) return
    const at = radios.indexOf(event.target as HTMLElement)
    const last = radios.length - 1
    const to =
      event.key === "Home" ? 0 : event.key === "End" ? last : event.key === "ArrowRight" || event.key === "ArrowDown" ? (at + 1) % radios.length : (at - 1 + radios.length) % radios.length
    event.preventDefault()
    const target = radios[to]
    target.focus()
    target.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    const next = target.dataset.value
    if (next !== undefined && next !== checked) commit(next)
  }

  return (
    <GroupContext.Provider value={ctx}>
      <div
        data-slot="filter-chip-group"
        data-type={type}
        data-scroll={scroll || undefined}
        className={cn("flex min-w-0 items-center gap-2", className)}
        {...rest}
      >
        <div
          ref={rootRef}
          role={multiple ? "group" : "radiogroup"}
          aria-label={ariaLabel ?? label}
          aria-labelledby={ariaLabelledBy}
          data-slot="filter-chip-list"
          onKeyDown={moveRadio}
          className={cn(
            "flex min-w-0 items-center gap-2",
            // One line that scrolls; room above and below for a 44px touch target, which a
            // scroller would otherwise clip.
            scroll
              ? "no-scrollbar flex-1 flex-nowrap overflow-x-auto overscroll-x-contain pointer-coarse:-my-2.5 pointer-coarse:py-2.5"
              : overflow
                ? "flex-1 flex-nowrap overflow-hidden [&>[data-folded]]:invisible"
                : "flex-wrap"
          )}
        >
          {children}
        </div>
        {overflow && folds.fine && folds.hidden.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <FilterChip kind="trigger" keepCase aria-label={`${folds.hidden.length} more${folds.hidden.some((c) => selected.includes(c.value)) ? ", one on" : ""}`}>
                  <span data-slot="filter-chip-overflow" className="inline-flex items-center gap-1">
                    {`+${folds.hidden.length}`}
                    {folds.hidden.some((c) => selected.includes(c.value)) ? <span aria-hidden data-slot="filter-chip-overflow-dot" className="bg-secondary-live size-1.5 rounded-full" /> : null}
                  </span>
                </FilterChip>
              }
            />
            <DropdownMenuContent align="end">
              {multiple ? (
                folds.hidden.map((c) => (
                  <DropdownMenuCheckboxItem key={c.value} checked={selected.includes(c.value)} onCheckedChange={() => ctx.toggle(c.value)}>
                    {c.label}
                  </DropdownMenuCheckboxItem>
                ))
              ) : (
                <DropdownMenuRadioGroup value={checked ?? ""} onValueChange={(next) => ctx.toggle(String(next))}>
                  {folds.hidden.map((c) => (
                    <DropdownMenuRadioItem key={c.value} value={c.value} closeOnClick>
                      {c.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        {action ? (
          <span data-slot="filter-chip-group-action" className="inline-flex shrink-0 items-center">
            {action}
          </span>
        ) : null}
      </div>
    </GroupContext.Provider>
  )
}

/** Room kept at the row's end for the "+N" chip, so the last chip that shows never sits under it. */
const FOLD_ROOM = 56

/**
 * Which chips don't fit on one line (Chip Overflow): measured on every resize, marked `data-folded`
 * (hidden, out of the tab order), and returned with their words for the "+N" menu.
 */
function useFolds(on: boolean, rootRef: React.RefObject<HTMLDivElement | null>, chips: { value: string; element: HTMLElement | null }[]) {
  const [fine] = React.useState(() => on && typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: fine)").matches)
  const [hidden, setHidden] = React.useState<{ value: string; label: string }[]>([])
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!on || !fine || !root) return
    const measure = () => {
      const width = root.clientWidth
      // Where each chip ends, from the row's own start. Not offsetLeft: that counts from the nearest
      // positioned ancestor, so a row inside a panel read every chip as past its end and folded them all.
      const start = root.getBoundingClientRect().left
      const end = (el: HTMLElement) => el.getBoundingClientRect().right - start
      const all = chips.filter((c) => c.element)
      const fits = all.every((c) => end(c.element!) <= width)
      const next: { value: string; label: string }[] = []
      for (const c of all) {
        const el = c.element!
        const fold = !fits && end(el) > width - FOLD_ROOM
        el.toggleAttribute("data-folded", fold)
        el.inert = fold
        if (fold) next.push({ value: c.value, label: el.textContent ?? c.value })
      }
      setHidden((now) => (now.length === next.length && now.every((c, i) => c.value === next[i].value) ? now : next))
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [on, fine, rootRef, chips])
  return { fine, hidden }
}

export { FilterChip, FilterChipGroup, filterChipVariants }
