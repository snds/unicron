// Owned component (not generated): rows a person puts in order, by dragging a handle or with the arrow keys.
// Promoted from: Seeded in snds/unicron (Warpcore's list of agents, 2026-12-27; no app PR, no DSA record)
"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { IconButton } from "../icon-button"

export interface SortableItem {
  id: string
  /** What it's called, for the handle and for what is said after a move. */
  name: string
}

/** Where a row goes when `from` is dragged by `by` px: past each neighbour whose middle its leading edge has crossed. */
export function sortableTarget(rows: readonly { top: number; height: number }[], from: number, by: number): number {
  const held = rows[from]
  if (!held) return from
  const top = held.top + by
  const bottom = top + held.height
  let to = from
  for (let at = from + 1; at < rows.length && bottom > rows[at]!.top + rows[at]!.height / 2; at++) to = at
  for (let at = from - 1; at >= 0 && top < rows[at]!.top + rows[at]!.height / 2; at--) to = at
  return to
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items]
  const [held] = next.splice(from, 1)
  if (held !== undefined) next.splice(to, 0, held)
  return next
}

export interface SortableListProps<T extends SortableItem> extends Omit<React.ComponentProps<"ul">, "children"> {
  items: readonly T[]
  /** Every id, in the new order. Draw it at once: the list holds nothing. */
  onReorder: (ids: string[]) => void
  /** One row. Put `handle` in its leading slot. A row's own menu should offer the same moves: dragging is never the only way. */
  children: (item: T, row: { handle: React.ReactNode; index: number }) => React.ReactNode
  disabled?: boolean
}

type Drag = { id: string; from: number; to: number; by: number; startY: number; listTop: number; rows: { top: number; height: number }[] }

/**
 * SortableList: a Row Group whose rows can be put in another order. Drag the handle, or focus it and press the up and
 * down arrows. Escape puts a dragged row back.
 */
function SortableList<T extends SortableItem>({ items, onReorder, children, disabled = false, className, ...props }: SortableListProps<T>) {
  const list = React.useRef<HTMLUListElement>(null)
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [said, setSaid] = React.useState("")
  const refocus = React.useRef<string | null>(null)

  // Moving a row in the document drops its focus, so the handle takes it back.
  React.useLayoutEffect(() => {
    const id = refocus.current
    refocus.current = null
    if (id) list.current?.querySelector<HTMLElement>(`[data-sortable-handle="${CSS.escape(id)}"]`)?.focus()
  }, [items])

  React.useEffect(() => {
    if (!drag) return
    const stop = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setDrag(null)
    }
    window.addEventListener("keydown", stop, true)
    return () => window.removeEventListener("keydown", stop, true)
  }, [drag])

  const move = (from: number, to: number) => {
    if (to === from || to < 0 || to >= items.length) return
    const next = moveItem(items, from, to)
    setSaid(`${items[from]!.name}, ${to + 1} of ${items.length}`)
    onReorder(next.map((it) => it.id))
  }

  const pick = (event: React.PointerEvent, id: string, from: number) => {
    if (disabled || event.button !== 0 || !list.current) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    const listTop = list.current.getBoundingClientRect().top
    const rows = [...list.current.querySelectorAll<HTMLElement>(":scope > [data-slot=sortable-item]")].map((row) => {
      const { top, height } = row.getBoundingClientRect()
      return { top: top - listTop, height }
    })
    setDrag({ id, from, to: from, by: 0, startY: event.clientY, listTop, rows })
  }
  const pull = (event: React.PointerEvent) => {
    if (!drag || !list.current) return
    // Against the list, so a page that scrolls under the pointer still counts.
    const by = event.clientY - drag.startY - (list.current.getBoundingClientRect().top - drag.listTop)
    setDrag({ ...drag, by, to: sortableTarget(drag.rows, drag.from, by) })
  }
  const drop = () => {
    if (!drag) return
    setDrag(null)
    move(drag.from, drag.to)
  }

  const shift = (index: number) => {
    if (!drag) return undefined
    if (index === drag.from) return drag.by
    const height = drag.rows[drag.from]!.height
    if (index > drag.from && index <= drag.to) return -height
    if (index < drag.from && index >= drag.to) return height
    return 0
  }

  return (
    <>
      <ul ref={list} role="list" data-slot="sortable-list" data-dragging={drag ? "" : undefined} className={cn("row-group data-dragging:overflow-visible data-dragging:select-none", className)} {...props}>
        {items.map((item, index) => {
          const by = shift(index)
          const held = drag?.from === index
          return (
            <li
              key={item.id}
              data-slot="sortable-item"
              data-held={held ? "" : undefined}
              className={cn(
                "relative",
                // The Row Group's hairline goes on this wrapper, where a border would make the row a pixel too tall. So it's
                // drawn over the row above instead, in the same place.
                "not-first:mt-0 not-first:border-t-0 not-first:after:pointer-events-none not-first:after:absolute not-first:after:inset-x-0 not-first:after:-top-(--stroke-rule) not-first:after:h-(--stroke-rule) not-first:after:bg-line-rule",
                drag && !held && "transition-transform duration-(--motion-fast) ease-(--motion-ease-move) motion-reduce:transition-none",
                "data-held:z-10 data-held:rounded-xl data-held:surface-dialog",
              )}
              // How far it has been dragged, or made room: measured, not a design value.
              style={by ? { transform: `translateY(${by}px)` } : undefined}
            >
              {children(item, {
                index,
                handle: (
                  <IconButton
                    icon="draggable"
                    size="icon-sm"
                    label={`Move ${item.name}`}
                    tooltip="Drag, or press ↑ or ↓"
                    disabled={disabled}
                    data-sortable-handle={item.id}
                    className="relative z-10 cursor-grab touch-none text-text-label active:cursor-grabbing"
                    onPointerDown={(event) => pick(event, item.id, index)}
                    onPointerMove={pull}
                    onPointerUp={drop}
                    onPointerCancel={() => setDrag(null)}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
                      event.preventDefault()
                      refocus.current = item.id
                      move(index, index + (event.key === "ArrowUp" ? -1 : 1))
                    }}
                  />
                ),
              })}
            </li>
          )
        })}
      </ul>
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  )
}

export { SortableList }
