// `unicron-codemod colors`: a 2.x app → the 3.0 colours (Radix palettes, purple needs-you).
//
// It rewrites only what has one right answer:
//   - a solid fill at 90% or 85% (`hover:bg-primary/90`) → the fill's hover step
//     (`hover:bg-primary-fill-hover`). 3.0 never fades a solid: Radix has a step for it.
//   - a read of `--g-needs-you-fill` or `--g-needs-you-on-fill`, which 3.0 split per ground →
//     the role that picks the ground (`--needs-you-fill`).
//   - the needs-you fill as a text or icon colour (`text-needs-you-fill`, `color: var(--needs-you-fill)`)
//     → `needs-you-text`. The old amber was one colour for both; the purple solid is about 3.4:1 on
//     graphite, so words and icons have their own role.
//
// Everything else is listed with its line, never rewritten, because the answer depends on what
// it draws: a removed knob, the old amber written by hand, a needs-you fill used as a surface,
// and a theme that lacks the new slots.

import { GROUNDS, lineOf } from "./theme.mjs"

/** The slots 3.0 adds, per ground. A theme that declares `primary-fill` needs both. */
export const NEW_SLOTS = ["primary-fill-hover", "primary-strong"]
export const REMOVED_KNOBS = ["--c-status-orb-needs-you-edge", "--c-indicator-attention-edge", "--c-status-stack-needs-you-edge"]

const FILLS = { primary: "primary-fill-hover", "primary-fill": "primary-fill-hover", "critical-fill": "critical-fill-hover", "needs-you-fill": "needs-you-fill-hover" }
const FADED = new RegExp(`(?<![\\w-])bg-(${Object.keys(FILLS).join("|")})/(?:90|85)(?![\\w.%-])`, "g")
const SHARED_READ = /var\(\s*--g-(needs-you-(?:on-)?fill)(?=\s*[,)])/g
// As ink: the utility, its `text-(--…)` and `text-[var(--…)]` forms, and the `color` property in CSS or
// a style object. Not `background-color`, `border-color` or `backgroundColor`.
const INK_CLASS = /(?<![\w-])text-needs-you-fill(?![\w-])/g
const INK_ARBITRARY = /(?<![\w-])text-(?:\(--(?:g-)?needs-you-fill\)|\[var\(--(?:g-)?needs-you-fill\)\])/g
const INK_PROPERTY = /(?<![\w-])(color\s*:\s*["'`]?\s*)var\(\s*--(?:g-)?needs-you-fill(?=\s*[,)])/g

const LISTED = [
  { re: new RegExp(`(?:${REMOVED_KNOBS.join("|")})(?![\\w-])`, "g"), why: "gone in 3.0: needs-you marks have no outline. Delete it" },
  { re: /#f0b429(?![0-9a-f])/gi, why: "the old needs-you amber. Use the needs-you roles, or warning if something is wrong" },
  { re: /(?<![\w-])bg-needs-you-fill(?![\w/-])/g, why: "a solid needs-you fill. Keep it on a button or a count; a message takes bg-message-needs-you with text-message-needs-you-ink" },
  { re: /(?<![\w-])(?:fill|stroke)-needs-you-fill(?![\w-])/g, why: "the solid needs-you fill on a drawing. An icon takes needs-you-text; a shape with a label on it keeps the fill" },
]

/** Rewrite one source or CSS file. Returns { output, rewrites, notes }. */
export function transformColors(source) {
  const notes = []
  for (const { re, why } of LISTED) for (const m of source.matchAll(re)) notes.push({ line: lineOf(source, m.index), text: m[0], why })
  notes.push(...missingSlots(source))
  notes.sort((a, b) => a.line - b.line)
  let rewrites = 0
  const output = source
    .replace(FADED, (_, fill) => (rewrites++, `bg-${FILLS[fill]}`))
    .replace(INK_CLASS, () => (rewrites++, "text-needs-you-text"))
    .replace(INK_ARBITRARY, () => (rewrites++, "text-needs-you-text"))
    .replace(INK_PROPERTY, (_, property) => (rewrites++, `${property}var(--needs-you-text`)) // before SHARED_READ, which would keep it a fill
    .replace(SHARED_READ, (_, role) => (rewrites++, `var(--${role}`))
  return { output, rewrites, notes }
}

/** The new slots a theme in this CSS lacks, for each ground whose `primary-fill` it declares. */
function missingSlots(source) {
  const notes = []
  for (const ground of GROUNDS) {
    const at = source.search(new RegExp(`--g-theme-${ground}-primary-fill\\s*:`))
    if (at < 0) continue
    for (const slot of NEW_SLOTS) {
      if (new RegExp(`--g-theme-${ground}-${slot}\\s*:`).test(source)) continue
      notes.push({ line: lineOf(source, at), text: `--g-theme-${ground}-${slot}`, why: `missing: 3.0 themes declare it (Radix step ${slot === "primary-strong" ? 12 : 10}). Without it the app shows Unicron's own blue` })
    }
  }
  return notes
}

/** The same check for a theme kept as JSON: an object under a ground key that holds `primary-fill`. */
export function missingJsonSlots(source) {
  let data
  try {
    data = JSON.parse(source)
  } catch {
    return []
  }
  const notes = []
  const visit = (node) => {
    if (!node || typeof node !== "object") return
    for (const [key, value] of Object.entries(node)) {
      if (GROUNDS.includes(key) && value && typeof value === "object" && "primary-fill" in value) {
        for (const slot of NEW_SLOTS) if (!(slot in value)) notes.push({ line: 1, text: `${key}.${slot}`, why: "missing: 3.0 themes declare it" })
      } else visit(value)
    }
  }
  visit(data)
  return notes
}
