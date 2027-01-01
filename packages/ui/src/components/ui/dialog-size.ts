// Owned module (not generated): a dialog's sizes by name and the rule that turns a size into `full`
// when the space is too narrow for it. Shared by Dialog and by the security review frame, so the
// two cannot drift (one set of width knobs, one margin). Internal: not exported from the package
// root and not a subpath (`"./dialog-size": null` in package.json); Dialog re-exports the public
// names (`dialogSizeName` and the size types).
// Promoted from: Seeded in snds/unicron (2026-11 design direction; cross-app decisions §14, contract 5.1b #15 and 5.1c C10; no app PR, no DSA record)
"use client"

import * as React from "react"
import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { readLength } from "../../lib/length"

/**
 * Sizes by name (cross-app decisions §14; contract §5.1b row 15). The window sets the width (Sean,
 * 2026-12-31): each size is a share of it, `--c-dialog-<size>-width`, between a floor and a cap,
 * `-min-width` and `-max-width`, and never past --c-dialog-margin on a side. What a dialog holds
 * does not change its width. Where the floor no longer fits it goes edge to edge (`useFittedSize`),
 * and `data-size-asked` keeps the name it was given; a `question` keeps its margin instead.
 *
 * | size       | each side | of the window | floor | cap  | job                                  |
 * |------------|-----------|---------------|-------|------|--------------------------------------|
 * | `question` | 32%       | 36%           | 400   | 560  | a confirmation, one field, the gate  |
 * | `review`   | 32%       | 36%           | 480   | 720  | read one thing and answer it         |
 * | `form`     | 28%       | 44%           | 560   | 960  | a form (the default)                 |
 * | `compose`  | 24%       | 52%           | 640   | 1120 | writing at length                    |
 * | `viewer`   | 16%       | 68%           | 800   | none | a diff, a merge, a page to read large |
 * | `full`     |           | all           |       |      | the window less the margin, both ways |
 *
 * The names before 1.0 still work and take the nearest new one: `xs` and `sm` → question,
 * `md` → review, `lg` → form, `xl` → compose, `2xl` → viewer.
 */
export const DIALOG_SIZES = {
  question: "[--dialog-width:var(--c-dialog-question-width)] [--dialog-min-width:var(--c-dialog-question-min-width)] [--dialog-max-width:var(--c-dialog-question-max-width)]",
  review: "[--dialog-width:var(--c-dialog-review-width)] [--dialog-min-width:var(--c-dialog-review-min-width)] [--dialog-max-width:var(--c-dialog-review-max-width)]",
  form: "[--dialog-width:var(--c-dialog-form-width)] [--dialog-min-width:var(--c-dialog-form-min-width)] [--dialog-max-width:var(--c-dialog-form-max-width)]",
  compose: "[--dialog-width:var(--c-dialog-compose-width)] [--dialog-min-width:var(--c-dialog-compose-min-width)] [--dialog-max-width:var(--c-dialog-compose-max-width)]",
  viewer: "[--dialog-width:var(--c-dialog-viewer-width)] [--dialog-min-width:var(--c-dialog-viewer-min-width)] [--dialog-max-width:var(--c-dialog-viewer-max-width)]",
  full: "[--dialog-width:100%] [--dialog-min-width:100%] [--dialog-max-width:100%] h-[calc(100%-2*var(--dialog-edge)-var(--c-dialog-titlebar-inset))]",
} as const

/**
 * The width every dialog takes from its size's three knobs, clear of its window by `--dialog-edge`
 * on each side. `--dialog-edge` is --c-dialog-margin, or 0 when the dialog is edge to edge. The
 * scroll margin has no effect on a fixed box: it is there so script can read the margin in pixels
 * (`marginPx`), as the knob is a formula.
 */
export const DIALOG_WIDTH =
  "scroll-m-(--c-dialog-margin) [--dialog-edge:var(--c-dialog-margin)] w-(--dialog-width) min-w-[min(var(--dialog-min-width),calc(100%-2*var(--dialog-edge)))] max-w-[min(var(--dialog-max-width),calc(100%-2*var(--dialog-edge)))]"

/** A dialog in a window too narrow for its floor: on all four edges, square, its content clear of a phone's notch and home bar. */
export const DIALOG_EDGE_TO_EDGE =
  "[--dialog-edge:0px] rounded-none pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]"

export type DialogSizeName = keyof typeof DIALOG_SIZES
/** @deprecated The names before 1.0. Each takes the nearest named size (see `dialogSizeName`). */
export type DialogLegacySize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
export type DialogSize = DialogSizeName | DialogLegacySize

const LEGACY_SIZES: Record<DialogLegacySize, DialogSizeName> = {
  xs: "question",
  sm: "question",
  md: "review",
  lg: "form",
  xl: "compose",
  "2xl": "viewer",
}

/** The named size a dialog draws at: a name passes through, a name from before 1.0 maps to the nearest one. */
export function dialogSizeName(size: DialogSize): DialogSizeName {
  return size in LEGACY_SIZES ? LEGACY_SIZES[size as DialogLegacySize] : (size as DialogSizeName)
}

export type PortalContainer = DialogPrimitive.Portal.Props["container"]

/**
 * The box a dialog opens in: the portal's container when it is an element of its own (an
 * extension's frame, a stage with a transform, which is what a fixed dialog is placed in), else the
 * window.
 */
function containerElement(container: PortalContainer): HTMLElement | null {
  const value = container && "current" in container ? container.current : container
  if (!value || !(value instanceof HTMLElement)) return null
  const doc = value.ownerDocument
  return value === doc.body || value === doc.documentElement ? null : value
}

function availableWidth(box: HTMLElement | null, view: Window): number {
  if (box) return box.clientWidth
  return view.document.documentElement.clientWidth || view.innerWidth
}

/** --c-dialog-margin in pixels: the knob itself when an app set a plain length, else what the formula comes to on this popup. */
function marginPx(popup: HTMLElement): number {
  const plain = readLength(popup, "--c-dialog-margin", Number.NaN)
  return Number.isFinite(plain) ? plain : Number.parseFloat(getComputedStyle(popup).scrollMarginTop)
}

/**
 * Below a size's floor, a dialog uses `full` (Synapse SNA5, contract 5.1c C10): when the space it
 * opens in, less --c-dialog-margin on each side, is narrower than the size's
 * `--c-dialog-<size>-min-width`, it takes the whole space, edge to edge (Sean, 2026-12-31), instead
 * of a squeezed copy of its size. A `question` never does: it narrows and keeps its margin. Read
 * again when the window or the container changes size. Without the knobs (no stylesheet) it keeps
 * the size it was given.
 */
export function useFittedSize(name: DialogSizeName, popup: HTMLElement | null, container: PortalContainer): DialogSizeName {
  const [fits, setFits] = React.useState(true)
  React.useLayoutEffect(() => {
    if (!popup || name === "full" || name === "question") return setFits(true)
    const view = popup.ownerDocument.defaultView
    if (!view) return
    const box = containerElement(container)
    const measure = () => {
      const width = readLength(popup, `--c-dialog-${name}-min-width`, Number.NaN)
      const margin = marginPx(popup)
      if (!Number.isFinite(width) || !Number.isFinite(margin)) return setFits(true)
      setFits(availableWidth(box, view) - 2 * margin >= width)
    }
    measure()
    view.addEventListener("resize", measure)
    const observer = box && typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null
    if (box) observer?.observe(box)
    return () => {
      view.removeEventListener("resize", measure)
      observer?.disconnect()
    }
  }, [popup, name, container])
  return fits ? name : "full"
}
