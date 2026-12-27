// Owned component (not generated): one file in a list of changes: a header that sticks and folds, its lines, rows for what stayed the same, controls on a line, and notes under it.
// Promoted from: Warpcore's changes panel (canvas "Ask in chat", 2026-12-26; approved by Sean on the canvas, no DSA record)
"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import { cn } from "../../lib/utils"
import { Icon } from "../icon"
import { Badge } from "./badge"
import { Button } from "./button"
import type { DiffFileState, DiffLine } from "./diff-block"

/** A run of lines left out because nothing in them changed. `after` is the index of the line before it. */
export interface DiffGap {
  after: number
  /** The first line left out, by its number after the change. */
  from: number
  count: number
}

/** The words this part says by itself. */
export const diffSectionCopy = {
  same: (count: number) => `${count} ${count === 1 ? "line" : "lines"} the same`,
  more: (count: number) => `Show ${count} more ${count === 1 ? "line" : "lines"}`,
  state: { added: "New", modified: null, deleted: "Deleted", renamed: "Renamed" } satisfies Record<DiffFileState, string | null>,
  lines: (path: string) => `Lines of ${path}`,
}

/** Names a line for as long as the diff stays: its side and number. A removed line is known by its old number. */
export const diffLineKey = (line: Pick<DiffLine, "kind" | "oldNumber" | "newNumber">) => (line.kind === "removed" ? `old:${line.oldNumber}` : `new:${line.newNumber}`)

type Row = { type: "line"; line: DiffLine; at: number } | { type: "gap"; gap: DiffGap }

/** The lines without their `@@` headings, and a row where some were left out between two parts. */
function rowsOf(lines: readonly DiffLine[]): Row[] {
  const rows: Row[] = []
  let last: DiffLine | null = null
  let lastAt = -1
  lines.forEach((line, at) => {
    if (line.kind === "hunk") return
    const previous = lines[at - 1]
    if (previous?.kind === "hunk" && last) {
      // Either side can end or start with a line only the other has, so the count comes from whichever both know.
      const start = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(previous.text)
      const ends = lastNumbers(lines, lastAt)
      const count = start && ends.new !== null ? Number(start[2]) - ends.new - 1 : 0
      if (count > 0) rows.push({ type: "gap", gap: { after: lastAt, from: ends.new! + 1, count } })
    }
    rows.push({ type: "line", line, at })
    last = line
    lastAt = at
  })
  return rows
}

/** The number the new file had reached by this line. */
function lastNumbers(lines: readonly DiffLine[], at: number): { new: number | null } {
  for (let i = at; i >= 0 && lines[i].kind !== "hunk"; i--) if (lines[i].newNumber !== undefined) return { new: lines[i].newNumber! }
  // A part of nothing but removed lines: its heading says where the new file stands.
  for (let i = at; i >= 0; i--) {
    const start = lines[i].kind === "hunk" ? /\+(\d+)(?:,(\d+))? @@/.exec(lines[i].text) : null
    if (start) return { new: Number(start[1]) + (start[2] === "0" ? 0 : -1) }
  }
  return { new: null }
}

type Pair = { type: "pair"; left: Row & { type: "line" } | null; right: Row & { type: "line" } | null } | { type: "gap"; gap: DiffGap }

/** For two columns: a run of removed lines beside the added ones that take its place. */
function pairsOf(rows: readonly Row[]): Pair[] {
  const pairs: Pair[] = []
  for (let i = 0; i < rows.length; ) {
    const row = rows[i]
    if (row.type === "gap") {
      pairs.push(row)
      i++
    } else if (row.line.kind === "context") {
      pairs.push({ type: "pair", left: row, right: row })
      i++
    } else {
      const removed: (Row & { type: "line" })[] = []
      const added: (Row & { type: "line" })[] = []
      for (; i < rows.length; i++) {
        const next = rows[i]
        if (next.type === "gap" || next.line.kind === "context") break
        ;(next.line.kind === "removed" ? removed : added).push(next)
      }
      for (let n = 0; n < Math.max(removed.length, added.length); n++) pairs.push({ type: "pair", left: removed[n] ?? null, right: added[n] ?? null })
    }
  }
  return pairs
}

export type DiffSectionProps = Omit<React.ComponentProps<"section">, "children"> & {
  /** The file, as it is named in the repository ("src/settings/settings.css"). Its own name leads; its folder follows, quieter. */
  path: string
  previousPath?: string
  state: DiffFileState
  /** From `parseUnifiedDiff`. Lines with no `@@` heading between them are shown as one run (a whole file). */
  lines: readonly DiffLine[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** A word after the name ("Left out"), instead of the state's own. */
  badge?: React.ReactNode
  /** The file isn't part of what goes on: its name is struck and quiet. */
  leftOut?: boolean
  /** At the header's end: a menu. */
  actions?: React.ReactNode
  /** No header at all: a page that already names the file. */
  headless?: boolean
  /** Before and after in two columns. */
  split?: boolean
  /** Long lines wrap instead of scrolling sideways. Two columns always wrap. */
  wrap?: boolean
  /** Shows the lines left out. Without it, their row only counts them. */
  onShowSame?: (gap: DiffGap) => void
  /**
   * What can be done with a line: Icon Buttons, in the frosted group messages use. Shown on the line pointed at,
   * and on the one the arrow keys reach (the lines are one tab stop).
   */
  lineActions?: (line: DiffLine) => React.ReactNode
  /** A finger held on a line, where there is no pointer to show `lineActions`. */
  onLineHold?: (line: DiffLine) => void
  /** Under a line, across the file: a box to write in, or what was said about it. */
  lineNote?: (line: DiffLine) => React.ReactNode
  /** The line being talked about, by `diffLineKey`: a bar at its start. */
  markedLine?: string | null
  /** Past this many lines the rest wait behind a button. Default 400. */
  maxLines?: number
}

const HOLD_MS = 450

const Line = React.memo(function Line({ line, wrap, digits, marked, active, actions, controls, half, stop }: { line: DiffLine; wrap: boolean; digits: number; marked: boolean; active: boolean; actions?: DiffSectionProps["lineActions"]; controls: boolean; half?: "left" | "right"; stop: boolean }) {
  const kind = line.kind
  const number = kind === "removed" || half === "left" ? line.oldNumber : line.newNumber
  return (
    <div
      data-slot="diff-section-line"
      data-kind={kind}
      data-line={diffLineKey(line)}
      data-marked={marked || undefined}
      tabIndex={controls ? (stop ? 0 : -1) : undefined}
      role={controls ? "listitem" : undefined}
      className={cn(
        "relative flex min-w-0 flex-1 items-baseline type-code-inline focus-visible:z-10",
        kind === "added" && "bg-diff-added",
        kind === "removed" && "bg-diff-removed",
        marked && "before:absolute before:inset-y-0 before:left-0 before:w-0.75 before:bg-primary"
      )}
    >
      <span data-slot="diff-section-number" aria-hidden="true" className={cn("shrink-0 py-1 pl-3 text-right type-meta tabular-nums select-none", kind === "removed" ? "text-critical-text" : "text-muted-foreground")} style={{ minWidth: `calc(${digits}ch + var(--spacing) * 3)` }}>
        {number ?? ""}
      </span>
      <span aria-hidden="true" className={cn("w-[1ch] shrink-0 py-1 mx-2 select-none", kind === "removed" ? "text-critical-text" : "text-foreground")}>
        {kind === "added" ? "+" : kind === "removed" ? "−" : ""}
      </span>
      {kind === "context" ? null : <span className="sr-only">{kind === "added" ? "Added: " : "Removed: "}</span>}
      <code data-slot="diff-section-code" className={cn("min-w-0 flex-1 py-1 pr-4 font-[inherit] text-foreground [tab-size:4]", wrap ? "wrap-anywhere whitespace-pre-wrap" : "whitespace-pre")}>
        {line.text || " "}
      </code>
      {active && actions ? (
        // No width of its own, so the line doesn't move; it holds to the edge while a long line scrolls under it.
        <span data-slot="diff-section-line-actions" className="sticky right-2 z-10 flex h-control-s w-0 items-center justify-end self-start">
          <span className="flex shrink-0 items-center gap-0.5 rounded-full p-0.5 surface-frost pointer-coarse:hidden">{actions(line)}</span>
        </span>
      ) : null}
    </div>
  )
})

/**
 * DiffSection: one file among many in a list of changes that is read in one scroll. DiffBlock is a
 * diff on its own, in a box; this has no box, so files run one after another, edge to edge.
 *
 * - Header: a chevron, the file's name with its folder after it, a word for a file that is new,
 *   deleted or renamed, how many lines were added and taken out, and a menu. It sticks to the top
 *   while its lines scroll, and folds them.
 * - Lines: one number each (a removed line keeps its old one), the `+` or `−` mark, and DiffBlock's
 *   washes. What stayed the same is one row that counts it, and opens it with `onShowSame`.
 * - `split`: before on the left, after on the right.
 * - `lineActions`, `lineNote`, `markedLine`: talking about a line, where it is.
 */
function DiffSection({
  path,
  previousPath,
  state,
  lines,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  badge,
  leftOut = false,
  actions,
  headless = false,
  split = false,
  wrap: wrapProp = false,
  onShowSame,
  lineActions,
  onLineHold,
  lineNote,
  markedLine = null,
  maxLines = 400,
  className,
  ...props
}: DiffSectionProps) {
  const id = React.useId()
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = headless || (openProp ?? openState)
  const [all, setAll] = React.useState(false)
  const [active, setActive] = React.useState<number | null>(null)
  const wrap = wrapProp || split
  const listRef = React.useRef<HTMLDivElement>(null)
  const hold = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  React.useEffect(() => () => void (hold.current && clearTimeout(hold.current)), [])

  const rows = React.useMemo(() => rowsOf(lines), [lines])
  const hidden = !all && rows.length > maxLines ? rows.length - maxLines : 0
  const shown = hidden ? rows.slice(0, maxLines) : rows
  const pairs = React.useMemo(() => (split ? pairsOf(shown) : null), [split, shown])
  const digits = String(Math.max(1, ...lines.map((l) => Math.max(l.oldNumber ?? 0, l.newNumber ?? 0)))).length
  const added = lines.filter((l) => l.kind === "added").length
  const removed = lines.filter((l) => l.kind === "removed").length
  const cut = path.lastIndexOf("/")
  const word = badge ?? diffSectionCopy.state[state]
  const controls = Boolean(lineActions)
  const firstLine = shown.find((row) => row.type === "line")
  const stopAt = active ?? (firstLine?.type === "line" ? firstLine.at : -1)

  const toggle = () => {
    if (openProp === undefined) setOpenState(!open)
    onOpenChange?.(!open)
  }

  const lineAt = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>("[data-at]") : null
    return el && listRef.current?.contains(el) ? Number(el.dataset.at) : null
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!controls || !(event.target instanceof HTMLElement) || event.target.dataset.slot !== "diff-section-line") return
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const all = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-slot="diff-section-line"]') ?? [])
    const next = all[all.indexOf(event.target) + (event.key === "ArrowDown" ? 1 : -1)]
    if (!next) return
    event.preventDefault()
    next.focus()
  }
  const letGo = () => {
    if (hold.current) clearTimeout(hold.current)
    hold.current = null
  }

  const gapRow = (gap: DiffGap) => {
    const words = (
      <>
        <Icon name="unfold--open" size="sm" />
        {diffSectionCopy.same(gap.count)}
      </>
    )
    const look = "flex w-full items-center gap-2 px-3 py-1 text-left type-meta text-muted-foreground"
    // Among the lines it is one more item of their list; a button or a note can't sit in a list by itself.
    return (
      <div key={`gap-${gap.after}`} role={controls ? "listitem" : undefined}>
        {onShowSame ? (
          <ButtonPrimitive data-slot="diff-section-same" onClick={() => onShowSame(gap)} className={cn(look, "hit-area hover:bg-state-hover active:bg-state-pressed")}>
            {words}
          </ButtonPrimitive>
        ) : (
          <p data-slot="diff-section-same" className={look}>
            {words}
          </p>
        )}
      </div>
    )
  }
  const lineOf = (row: Row & { type: "line" }, half?: "left" | "right") => (
    <div data-at={row.at} data-half={half} className={cn("flex min-w-0 flex-1", !half && "min-w-full")}>
      <Line line={row.line} wrap={wrap} digits={digits} half={half} marked={markedLine !== null && markedLine === diffLineKey(row.line)} active={active === row.at && half !== "left"} actions={lineActions} controls={controls} stop={stopAt === row.at} />
    </div>
  )
  const noteOf = (row: (Row & { type: "line" }) | null) => {
    const note = row && lineNote?.(row.line)
    // Stays in view while the lines scroll sideways, and no wider than what's in view.
    return note ? (
      <div data-slot="diff-section-note" role={controls ? "listitem" : undefined} className="sticky left-0 w-[100cqi] max-w-full py-2 pr-3 pl-10">
        {note}
      </div>
    ) : null
  }

  return (
    <section data-slot="diff-section" data-state={state} data-open={open || undefined} aria-label={`Changes to ${path}`} className={cn("flex min-w-0 flex-col", className)} {...props}>
      {headless ? null : (
        <div data-slot="diff-section-header" className="sticky top-0 z-20 flex h-10 min-w-0 shrink-0 items-center gap-2 bg-surface-sunken pr-2 pl-3 rule-b">
          <h3 className="flex min-w-0 flex-1 items-center">
            <ButtonPrimitive data-slot="diff-section-fold" aria-expanded={open} aria-controls={`${id}-lines`} onClick={toggle} className="hit-area -ml-1 inline-flex min-w-0 items-center gap-2 rounded-md px-1 py-0.5 text-left hover:bg-state-hover active:bg-state-pressed">
              <span aria-hidden="true" className={cn("inline-flex shrink-0 text-muted-foreground transition-transform duration-(--motion-fast) motion-reduce:transition-none", !open && "-rotate-90")}>
                <Icon name="chevron--down" size="sm" />
              </span>
              <span data-slot="diff-section-name" className={cn("min-w-0 shrink-0 truncate type-ui-emphasis max-w-full", leftOut ? "text-muted-foreground line-through" : "text-foreground")}>
                {path.slice(cut + 1)}
              </span>
              {word ? <Badge>{word}</Badge> : null}
              {cut > 0 || previousPath ? (
                <span data-slot="diff-section-folder" className="min-w-0 truncate type-caption text-muted-foreground">
                  {previousPath ? `from ${previousPath}` : path.slice(0, cut)}
                </span>
              ) : null}
            </ButtonPrimitive>
          </h3>
          <span data-slot="diff-section-stats" className="flex shrink-0 gap-1.5 type-meta whitespace-nowrap tabular-nums">
            {added ? <span aria-hidden="true">+{added}</span> : null}
            {removed ? (
              <span aria-hidden="true" className="text-critical-text">
                −{removed}
              </span>
            ) : null}
            <span className="sr-only">
              {added} lines added, {removed} removed
            </span>
          </span>
          {actions}
        </div>
      )}
      <div id={`${id}-lines`} hidden={!open} data-slot="diff-section-lines" className={cn("@container py-1 rule-b", leftOut && "opacity-60")}>
        {open ? (
          <div className={wrap ? undefined : "overflow-x-auto overscroll-x-contain"}>
            <div
              ref={listRef}
              role={controls ? "list" : undefined}
              aria-label={controls ? diffSectionCopy.lines(path) : undefined}
              className={cn("flex flex-col", wrap ? "w-full" : "w-max min-w-full")}
              onKeyDown={onKeyDown}
              onPointerOver={controls ? (event) => event.pointerType !== "touch" && setActive(lineAt(event.target) ?? active) : undefined}
              onPointerLeave={controls ? () => setActive(lineAt(document.activeElement)) : undefined}
              onFocus={controls ? (event) => setActive(lineAt(event.target) ?? active) : undefined}
              onPointerDown={
                onLineHold
                  ? (event) => {
                      const at = event.pointerType === "touch" ? lineAt(event.target) : null
                      letGo()
                      if (at !== null) hold.current = setTimeout(() => onLineHold(lines[at]), HOLD_MS)
                    }
                  : undefined
              }
              onPointerUp={onLineHold ? letGo : undefined}
              onPointerCancel={onLineHold ? letGo : undefined}
              onContextMenu={onLineHold ? (event) => hold.current && event.preventDefault() : undefined}
            >
              {pairs
                ? pairs.map((pair, i) =>
                    pair.type === "gap" ? (
                      gapRow(pair.gap)
                    ) : (
                      <React.Fragment key={i}>
                        <div className="grid grid-cols-2">
                          {pair.left ? lineOf(pair.left, "left") : <span aria-hidden="true" className="bg-surface-sunken" />}
                          <div className="flex min-w-0 rule-l">{pair.right ? lineOf(pair.right, "right") : <span aria-hidden="true" className="flex-1 bg-surface-sunken" />}</div>
                        </div>
                        {pair.left !== pair.right && noteOf(pair.left)}
                        {noteOf(pair.right)}
                      </React.Fragment>
                    )
                  )
                : shown.map((row) =>
                    row.type === "gap" ? (
                      gapRow(row.gap)
                    ) : (
                      <React.Fragment key={row.at}>
                        {lineOf(row)}
                        {noteOf(row)}
                      </React.Fragment>
                    )
                  )}
            </div>
          </div>
        ) : null}
        {open && hidden > 0 ? (
          <div className="px-3 py-1">
            <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
              {diffSectionCopy.more(hidden)}
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export { DiffSection }
