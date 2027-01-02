#!/usr/bin/env node
// Figma parity: every built value that Figma also holds must equal Figma's.
//
// The reference is tokens/figma/theme-2026-11-24.json, a checked-in snapshot of the read-out of the
// Figma file (scripts/figma-snapshot.mjs writes it). This script reads what the build made,
// dist/tokens.css, resolves it as a browser would, and compares:
//
//   - every role but the five accent roles (surfaces, lines, inks, status, counts, labels, charts,
//     needs-you, critical, scrim): shared by every app since 2.0, so the same on a ground
//     for every app, with no data-theme
//   - the five accent roles a theme sets, with no data-theme, against the library's own
//     primary (the snapshot's `Default` modes: Figma's Unicron mode of Unicron / App color)
//   - the five apps' themes the playground carries as fixtures (apps/playground/src/app-themes/),
//     laid over the build, each on both grounds with its own mode of Unicron / App color: every role, and each slot's hex. Each app owns
//     its theme; these files are the playground's copies, so they must still be Figma's (or on that list).
//   - the snapshot against itself: a role that points at another role in Figma (`alias`: status/idle
//     at text/label) holds that role's value in every mode. A part re-read that took the new label
//     grey and left status/idle behind passed until this was checked.
//   - the type roles: family, weight, size, line height, letter spacing, case. A role marked
//     `"figma": "pending"` (mono-row, 1.1) is not in Figma yet, and one marked `"figma": "retired"`
//     is in Figma's Retired folder: both reported, not failed. One marked `"figma": "ahead"` (overline,
//     2.3) is in Figma but the code moved first, on Sean's word: its values are reported, not failed.
//   - the size variables, and the radius scale (each step, and Tailwind's keys for it)
//   - the spacing values, against Tailwind's 4px unit (spacing has no tokens of its own)
//
// It fails on any difference that tokens/figma/ahead-of-figma.json doesn't list. A value is normally
// changed in Figma first; then a new read-out, a new snapshot, and the sources follow. A change made
// in code first goes on that list until Figma has it.
//
// Run: pnpm --filter @unicron/tokens parity (also part of `pnpm test`).

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { hex, parseColor, toSrgb } from "./lib/color.mjs"
import { modeVars, parseTokensCss, readTheme, resolveValue } from "./lib/css.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const tokensDir = path.join(here, "..", "tokens")
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"))
const snapshot = readJson(path.join(tokensDir, "figma", "theme-2026-11-24.json"))
const built = readJson(path.join(here, "..", "dist", "tokens.json"))
const parsed = parseTokensCss()

const differences = []
// Code ahead of Figma: values that moved in code first, which Figma follows. They are listed in
// tokens/figma/ahead-of-figma.json, one entry per role, ground and (for the accent) app, each with
// the value in code and the one Figma still holds. An entry is reported while both are as listed,
// and fails once either moves: the list can't hide a later difference, and can't go stale.
// `--write-ahead` writes the list from what differs now; read its diff before you commit it.
const aheadFile = path.join(tokensDir, "figma", "ahead-of-figma.json")
const writeAhead = process.argv.includes("--write-ahead")
const AHEAD_OF_FIGMA = fs.existsSync(aheadFile) ? readJson(aheadFile).values : {}
const aheadSeen = new Map()
const differ = (where, got, want, key) => {
  if (key && (writeAhead || (AHEAD_OF_FIGMA[key]?.code === got && AHEAD_OF_FIGMA[key]?.figma === want))) {
    const before = aheadSeen.get(key)
    if (before && (before.code !== got || before.figma !== want)) differences.push(`${where}: Figma's modes disagree on ${key}`)
    aheadSeen.set(key, { code: got, figma: want })
    return
  }
  differences.push(`${where}: built ${got}, Figma ${want}`)
}
const same = (where, got, want) => {
  if (got !== want) differences.push(`${where}: built ${JSON.stringify(got)}, Figma ${JSON.stringify(want)}`)
}

// Which theme slot holds a role's value. The other roles are shared by every app (global.json).
const SLOT_OF = {
  "primary/fill": "primary-fill", "primary/on-fill": "primary-on-fill", "primary/text": "primary-text",
  "primary/soft": "primary-soft", "primary/display": "primary-display",
  "primary/fill-hover": "primary-fill-hover", "small/primary": "primary-strong",
}
// A role that follows the accent without being a theme slot: it differs by app, and code derives it.
const FOLLOWS_ACCENT = new Set(["line/focus"])
// A role named differently in code: Figma's focus line is the ring.
const CSS_NAME = { "line/focus": "--ring" }
// A message surface is named for the message alone in code: message/info/surface is --message-info.
const cssName = (figmaName) => CSS_NAME[figmaName] ?? `--${figmaName.replace(/^(message\/.+)\/surface$/, "$1").replace(/\//g, "-")}`

const gaps = []
const DEFAULT_MODE = "Default"

// ── Modes ────────────────────────────────────────────────────────────────────────────────────
const slotNames = built.themeSlots
const fixtureDir = path.join(here, "..", "..", "..", "apps", "playground", "src", "app-themes")
const fixtures = fs.existsSync(fixtureDir)
  ? fs.readdirSync(fixtureDir).filter((f) => f.endsWith(".json") && !f.endsWith(".exceptions.json") && readJson(path.join(fixtureDir, f)).theme).map((f) => {
      const json = readJson(path.join(fixtureDir, f))
      return { file: `apps/playground/src/app-themes/${f}`, json, ...readTheme(path.join(fixtureDir, f), slotNames) }
    })
  : []
const appModes = snapshot.modes.filter((m) => !m.startsWith(`${DEFAULT_MODE} /`))
same("the fixtures' modes", fixtures.flatMap((t) => ["graphite", "stone"].map((g) => `${t.name} / ${g}`)).sort().join(", "), [...appModes].sort().join(", "))

/** A role in one mode → { hex: "#RRGGBB", alpha } as a browser resolves it. */
function builtColor(name, vars) {
  const raw = vars.get(name)
  if (raw === undefined) return null
  const lab = parseColor(resolveValue(raw, vars))
  return { hex: hex(toSrgb(lab).rgb).toUpperCase(), alpha: lab.alpha }
}
let colorsCompared = 0
function compareRole(where, name, vars, want, key) {
  const got = builtColor(name, vars)
  colorsCompared++
  if (!got) return differences.push(`${where}: ${name} is not in the built CSS`)
  if (got.hex !== want.hex || Math.abs(got.alpha - want.alpha) > 0.6 / 255) {
    differ(where, `${got.hex} @ ${+got.alpha.toFixed(4)}`, `${want.hex} @ ${want.alpha}`, key)
  }
}

// ── Roles that point at another role in Figma ────────────────────────────────────────────────
// Each must equal its target in the snapshot. If not, the snapshot was re-read in part and is out of
// date: read the role again from Figma.
let linksCompared = 0
for (const [role, { alias, modes }] of Object.entries(snapshot.roles)) {
  if (!alias) continue
  const target = snapshot.roles[alias]
  if (!target) {
    differences.push(`${role}: points at ${alias}, which the snapshot does not hold`)
    continue
  }
  linksCompared++
  for (const mode of snapshot.modes) {
    const show = ({ hex, alpha }) => `${hex} @ ${alpha}`
    if (show(modes[mode]) !== show(target.modes[mode])) differences.push(`${role} (${mode}): the snapshot holds ${show(modes[mode])}, but in Figma it points at ${alias}, ${show(target.modes[mode])}. Read it again`)
  }
}

// ── Roles every theme shares, and the default theme ──────────────────────────────────────────
const hasDefault = snapshot.modes.includes(`${DEFAULT_MODE} / graphite`)
for (const [role, { modes }] of Object.entries(snapshot.roles)) {
  for (const ground of ["graphite", "stone"]) {
    const vars = modeVars(parsed, null, ground)
    if (!SLOT_OF[role] && !FOLLOWS_ACCENT.has(role)) {
      // Shared: the same in every Figma mode of this ground.
      for (const mode of appModes.filter((m) => m.endsWith(`/ ${ground}`))) compareRole(`${role} with no data-theme (${ground}), against ${mode}`, cssName(role), vars, modes[mode], `${role} ${ground}`)
    } else if (hasDefault) {
      compareRole(`${role} with no data-theme (${ground})`, cssName(role), vars, modes[`${DEFAULT_MODE} / ${ground}`])
    } else {
      gaps.push(`${role} (${ground})`)
    }
  }
}

// ── The fixtures: the four apps' themes, laid over the build ─────────────────────────────────
let slotsCompared = 0
for (const theme of fixtures) {
  for (const [role, { modes }] of Object.entries(snapshot.roles)) {
    for (const ground of ["graphite", "stone"]) {
      const mode = `${theme.name} / ${ground}`
      if (!modes[mode]) continue // already reported under "the fixtures' modes"
      compareRole(`${role} in ${mode} (${theme.file})`, cssName(role), modeVars(parsed, theme.name, ground, theme.slots), modes[mode], SLOT_OF[role] || FOLLOWS_ACCENT.has(role) ? `${role} ${theme.name} ${ground}` : `${role} ${ground}`)
    }
  }
  for (const [role, slot] of Object.entries(SLOT_OF)) {
    for (const ground of ["graphite", "stone"]) {
      const token = theme.json.theme?.[ground]?.[slot]
      const want = snapshot.roles[role].modes[`${theme.name} / ${ground}`]
      const where = `${theme.file} theme.${ground}.${slot}`
      slotsCompared++
      if (!token || !want) {
        differences.push(`${where}: missing`)
        continue
      }
      const alpha = want.alpha === 1 ? "" : Math.round(want.alpha * 255).toString(16).padStart(2, "0").toUpperCase()
      // The same value again, as the theme file writes it: listed above when the code is ahead.
      if (token.$value !== `${want.hex}${alpha}` && !aheadSeen.has(`${role} ${theme.name} ${ground}`)) same(where, token.$value, `${want.hex}${alpha}`)
    }
  }
  // The app's mode in Figma's Unicron / App color, by the name Figma shows.
  same(`${theme.file} figmaMode`, theme.json.$extensions?.["unicron.app"]?.figmaMode?.toLowerCase(), theme.name)
}

// ── Type roles ───────────────────────────────────────────────────────────────────────────────
const typeName = (figmaName) => figmaName.replace(/\//g, "-")
const pendingType = Object.keys(built.type).filter((role) => built.type[role].figma === "pending")
const retiredType = Object.keys(built.type).filter((role) => built.type[role].figma === "retired")
const aheadType = Object.keys(built.type).filter((role) => built.type[role].figma === "ahead")
for (const role of retiredType) gaps.push(`retired type role ${role}`)
for (const role of aheadType) gaps.push(`type role ${role}: the code is ahead of Figma's style`)
for (const role of pendingType) {
  if (Object.keys(snapshot.type).map(typeName).includes(role)) differences.push(`type ${role}: Figma has it now; take "figma": "pending" off it in tokens/type.json`)
  else gaps.push(`type role ${role}`)
}
same("type roles", Object.keys(built.type).filter((role) => !pendingType.includes(role) && !retiredType.includes(role)).sort().join(", "), Object.keys(snapshot.type).map(typeName).sort().join(", "))
const rootVars = modeVars(parsed, null, "stone")
const number = (value, unit) => {
  const m = new RegExp(`^(-?[\\d.]+)${unit}$`).exec(String(value))
  return m ? Number(m[1]) : NaN
}
for (const [figmaName, want] of Object.entries(snapshot.type)) {
  const role = typeName(figmaName)
  const part = (name) => rootVars.get(`--type-${role}-${name}`)
  if (part("size") === undefined) {
    differences.push(`type ${figmaName}: --type-${role}-* is not in the built CSS`)
    continue
  }
  if (aheadType.includes(role)) continue
  // The stack opens with the variable font, then the family as Figma names it.
  const stack = resolveValue(part("family"), rootVars).split(",").map((f) => f.trim().replace(/^"|"$/g, ""))
  same(`type ${figmaName} family`, stack.slice(0, 2).join(", "), `${want.family} Variable, ${want.family}`)
  same(`type ${figmaName} weight`, Number(part("weight")), want.weight)
  same(`type ${figmaName} size (px)`, number(part("size"), "rem") * 16, want.size)
  same(`type ${figmaName} line height (px)`, number(part("leading"), "rem") * 16, want.lineHeight)
  same(`type ${figmaName} letter spacing (%)`, +(number(part("tracking"), "em") * 100).toFixed(4), want.letterSpacingPercent)
  same(`type ${figmaName} case`, built.type[role]?.case ?? "as typed", want.case === "UPPER" ? "upper" : "as typed")
}

// ── Size and radius ──────────────────────────────────────────────────────────────────────────
const px = (name, vars = rootVars) => {
  const value = resolveValue(vars.get(name) ?? "", vars)
  const m = /^([\d.]+)(rem|px)$/.exec(value)
  return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : NaN
}
const themeVars = new Map([...rootVars, ...parsed.theme])
for (const [figmaName, { px: want }] of Object.entries(snapshot.size)) {
  same(`${figmaName} (px)`, px(`--${figmaName.replace("/", "-")}`), want)
}
same("size/control as Tailwind's --spacing-control (px)", px("--spacing-control", themeVars), snapshot.size["size/control"].px)
same("size/touch-min as Tailwind's --spacing-touch-min (px)", px("--spacing-touch-min", themeVars), snapshot.size["size/touch-min"].px)

// The radius scale: each step a role, and Tailwind's keys (a plain @theme block, literal values).
const plainTheme = new Map([...fs.readFileSync(path.join(here, "..", "dist", "tokens.css"), "utf8").matchAll(/\n@theme \{\n([\s\S]*?)\n\}/g)].flatMap((m) => [...m[1].matchAll(/(--[\w-]+): ([^;]+);/g)].map((d) => [d[1], d[2]])))
const remPx = (value) => (value?.endsWith("rem") ? parseFloat(value) * 16 : parseFloat(value))
for (const [figmaName, { px: want }] of Object.entries(snapshot.radius)) {
  const step = figmaName.split("/")[1]
  if (step === "none") continue // Tailwind's own rounded-none
  same(`${figmaName} (px)`, px(`--radius-${step}`), want)
}
same("radius/control as Tailwind's bare rounded (px)", remPx(plainTheme.get("--radius")), snapshot.radius["radius/control"].px)
for (const [step, figmaStep] of [["xs", "xs"], ["sm", "control"], ["md", "md"], ["lg", "lg"], ["xl", "xl"]]) {
  same(`radius/${figmaStep} as Tailwind's rounded-${step} (px)`, remPx(plainTheme.get(`--radius-${step}`)), snapshot.radius[`radius/${figmaStep}`].px)
}

// ── Spacing ──────────────────────────────────────────────────────────────────────────────────
// Spacing has no tokens: Tailwind's unit (0.25rem = 4px) is Figma's space/004, and a class such as
// `gap-3` is space/012. So each Figma step must be its own name in px, and a whole or half
// multiple of 4. The half steps (2, 6, 10, 14) are for inside a component only.
const TAILWIND_UNIT_PX = 4
for (const [name, { px: value }] of Object.entries(snapshot.space)) {
  same(`${name} (px, from its name)`, Number(name.split("/")[1]), value)
  const units = value / TAILWIND_UNIT_PX
  if (!Number.isInteger(units * 2)) differences.push(`${name}: ${value}px is not a whole or half multiple of Tailwind's ${TAILWIND_UNIT_PX}px unit`)
}

if (writeAhead) {
  const values = Object.fromEntries([...aheadSeen].sort(([a], [b]) => (a < b ? -1 : 1)))
  fs.writeFileSync(aheadFile, JSON.stringify({ $description: "Values that moved in code first and that Figma still has to take (scripts/figma-parity.mjs). Written by `parity --write-ahead`. Empty once the Figma library carries them and is read again.", values }, null, 2) + "\n")
} else {
  for (const key of Object.keys(AHEAD_OF_FIGMA)) {
    if (!aheadSeen.has(key)) differences.push(`${key}: no longer as tokens/figma/ahead-of-figma.json lists it. Read Figma again if it changed there, then run parity --write-ahead`)
  }
}

if (differences.length) {
  console.error(`✗ figma parity: ${differences.length} difference${differences.length === 1 ? "" : "s"} from tokens/figma/theme-2026-11-24.json (Figma, ${snapshot.source.extracted})`)
  for (const d of differences) console.error(`  ${d}`)
  process.exit(1)
}
if (gaps.length) {
  console.log(`figma parity: known gaps, reported and not failed (no Figma style for a role added in 1.1, and a Retired folder of styles): ${gaps.join(", ")}`)
}
console.log(
  `✓ figma parity: the shared roles on both grounds, ${fixtures.length} app themes (playground fixtures) × ${Object.keys(snapshot.roles).length} roles in their ${appModes.length} modes (${colorsCompared} colours), ` +
    `${linksCompared} links between roles, ${slotsCompared} fixture slots, ${Object.keys(snapshot.type).length} type roles, ` +
    `${Object.keys(snapshot.size).length} sizes, ${Object.keys(snapshot.radius).length} radii, ${Object.keys(snapshot.space).length} spacing steps on the ${TAILWIND_UNIT_PX}px unit — equal to Figma (read ${snapshot.source.extracted}), but for ${aheadSeen.size} colours where the code is ahead (tokens/figma/ahead-of-figma.json)`
)
