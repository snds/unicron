#!/usr/bin/env node
// Token lint: the mechanical rules behind docs/06-contributing.md → "Token lint".
//
//   (a) Tiers 2 and 3 (tokens/semantic.json, tokens/component.json and every file in
//       tokens/component/) alias, they do not invent.
//       Every colour there — `$value` and every `$extensions["unicron.modes"].*` value — must be
//       a `{reference}` (or a composition such as `color-mix(in oklab, {ref} 45%, transparent)`
//       whose colours are all references). No hex / rgb() / hsl() / oklch() / oklab() literals,
//       no named colours except `transparent` and `currentcolor`, no raw `var(--…)` (that
//       bypasses the token graph; write `{name}` and let the builder emit the var()).
//       Every semantic token of any type must be a bare `{reference}`.
//       A reference may point at its own tier or a lower one, never a higher one.
//       Non-colour component knobs (sizes, axis numbers) may hold a literal: tier 3 exists to
//       hold per-component sizes (see component.json → $description).
//       A component knob that times a motion (its name ends in `-duration`) is the exception:
//       it must be a `{reference}` to a motion role, so no component invents its own speed.
//       Timers that are behaviour, not motion (`lifetime`, `arm-delay`, `expiring-at`), may
//       stay literal.
//       No role points at the legacy neutral ramp (`{neutral.*}`, `{white-alpha.*}`): it is not
//       themed. success, warning and info keep their accent ramps, labels included.
//       A component knob's colour reads a role, never tier 1: `{needs-you-fill}` (the role), not
//       `{needs-you.fill}` (the raw value).
//       Two files in tokens/component/ may not declare the same knob.
//       A component knob for a corner (a dimension whose last name part is `radius`: `x-radius`
//       or `x.radius`) is the one 2px corner: it must be the bare reference `{radius}`, so no
//       component draws a rounder part.
//   (t) The theme slots in global.json (Unicron's default accent, 14 of them): a raw six-digit hex
//       each, with where it came from in `$description`: the Figma variable id, or the
//       words "Unicron / App color" (the collection that holds it) and the palette step it is. No app's
//       theme lives in the core (Unicron 1): tokens/themes/ must not exist.
//   (y) Type roles (tokens/type.json) are typography composites: the family is a `{font.*}`
//       reference; size and line height are px, the line height a multiple of 4; letter spacing
//       is em; the weight is one of the four the fonts ship.
//   (b) Primitives (packages/ui/src) carry no colour literals: no hex, rgb(), hsl(), oklch(),
//       oklab() in any .ts/.tsx/.css file. Tailwind arbitrary values that reference a token,
//       e.g. `bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]`, are fine.
//   (c) Primitives carry no motion literals either (tests excluded): no Tailwind `duration-200`,
//       `delay-150`, `duration-[200ms]`, `ease-in`, `ease-out`, `ease-in-out`; no `cubic-bezier()`
//       or `linear()`; no raw time in a `transition` or `animation` declaration; no tier 1 motion
//       variable (`--g-duration-*`, `--g-ease-*`, `--g-spring-*`, `--g-stagger-*`, `--g-press-*`);
//       and no `transition-all`, which animates whatever happens to change. Write a motion role:
//       `duration-(--motion-base)`, `ease-exit`, `var(--motion-ease-move)`. `ease-linear` is
//       allowed: it is for a value that tracks a real quantity (a countdown, a progress bar).
//   (d) Primitives carry no raw values in their classes either (contract section 7 "No raw
//       values"; .ts and .tsx, tests excluded):
//       - no px or rem number in an arbitrary value (`w-[13px]`, `rounded-[9px]`, `text-[13px]`).
//         A token is fine there: `var(--…)`, Tailwind's `--spacing(n)`, a `(--knob)` shorthand.
//       - no colour from Tailwind's own palette (`bg-red-500`, `text-white`, `border-black/10`):
//         the palette is not themed. Write a role (`bg-critical-fill`, `text-text-body`).
//       - no raw type: `text-xs` … `text-9xl`, `font-medium` and the other weights, `leading-*`.
//         Write a type role (`type-ui`, `type-caption`). `leading-(--token)` and
//         `leading-[inherit]` are fine.
//       - no `rounded-full`: corners come from the 2.0 radius scale (4, 6, 8, 12, 16). The named
//         exceptions are in ROUND_ALLOWED below, each with its reason.
//       - no blur and no drop shadow: `backdrop-blur*`, `backdrop-filter`, `blur-*`, `shadow-sm`
//         … `shadow-2xl`, `drop-shadow-*`, `text-shadow-*`, a coloured shadow. `shadow-none` is
//         fine, and so is an inset shadow built from tokens (`shadow-[inset_…var(--…)]`): that is
//         how a stroke is drawn without adding height.
//
//   (p) Primitives never draw with a palette step (packages/ui/src, tests excluded): not Radix's
//       named palettes and not Unicron's own (`--blue-9`, `bg-blue-a3`, `--needs-you-9`). They read
//       a role. The palettes in @unicron/tokens/palettes/ are for an app's own categories and charts.
//
// Run: pnpm lint:tokens (root) · exit 1 with every violation listed, 0 when clean.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const tokensRoot = path.resolve(here, "..")
const repoRoot = path.resolve(tokensRoot, "..", "..")
const uiSrc = path.join(repoRoot, "packages", "ui", "src")

const MODES_KEY = "unicron.modes"
const jsonFiles = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => path.join(path.basename(dir), f)) : []
const TIERS = [
  { name: "global", rank: 1, files: ["global.json"] },
  { name: "semantic", rank: 2, files: ["semantic.json"] },
  { name: "component", rank: 3, files: ["component.json", ...jsonFiles(path.join(tokensRoot, "tokens", "component"))] },
]
const readTokens = (file) => JSON.parse(fs.readFileSync(path.join(tokensRoot, "tokens", file), "utf8"))
const REF = /\{([^}]+)\}/g
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/g
const NAMED_COLOR =
  /\b(?:black|white|red|green|blue|gray|grey|silver|yellow|orange|purple|pink|brown|cyan|magenta|teal|navy|maroon|olive|lime|aqua|fuchsia)\b/i

const errors = []
const fail = (where, msg) => errors.push(`${where}: ${msg}`)

/** Flatten a DTCG tree into [{ path, token }] (same walk as build.mjs). */
function flatten(node, trail = [], acc = []) {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$")) continue
    if (value && typeof value === "object" && "$value" in value) acc.push({ path: [...trail, key], token: value })
    else if (value && typeof value === "object") flatten(value, [...trail, key], acc)
  }
  return acc
}

// ── (a) tier rules ────────────────────────────────────────────────────────────────────────────
const tiers = TIERS.map((t) => ({
  ...t,
  tokens: t.files.flatMap((file) => flatten(readTokens(file)).map((entry) => ({ ...entry, file }))),
}))
const rankByPath = new Map()
const typeByPath = new Map()
for (const tier of tiers) {
  for (const { path: p, token } of tier.tokens) {
    rankByPath.set(p.join("."), tier.rank)
    typeByPath.set(p.join("."), token.$type)
  }
}
// A file in tokens/component/ may re-declare a knob of component.json (it owns that component from
// then on, and the build says so). Two of those files may not declare the same knob.
{
  const owner = new Map()
  for (const { path: p, file } of tiers[2].tokens) {
    if (file === "component.json") continue
    const dotted = p.join(".")
    if (owner.has(dotted)) fail(`${file} ${dotted}`, `also declared in ${owner.get(dotted)}; one area owns a knob`)
    owner.set(dotted, file)
  }
}

const LEGACY_RAMP = /^(neutral|white-alpha)\./
const KEEPS_RAMP = /^(success|warning|info)(-|$)/

function checkValue(tier, file, dotted, label, value, type) {
  if (typeof value !== "string") {
    // numbers and arrays are literals by construction
    if (tier.rank === 2) fail(`${file} ${dotted}`, `${label} must be a {reference}, got ${JSON.stringify(value)}`)
    return
  }
  const refs = [...value.matchAll(REF)].map((m) => m[1])
  for (const ref of refs) {
    const rank = rankByPath.get(ref)
    if (rank === undefined) fail(`${file} ${dotted}`, `${label} references {${ref}}, which does not exist`)
    else if (rank > tier.rank) fail(`${file} ${dotted}`, `${label} references {${ref}} from a higher tier (${TIERS[rank - 1].name})`)
  }
  const rest = value.replace(REF, "")
  const bareRef = refs.length === 1 && rest.trim() === ""

  if (type === "color") {
    const literal = rest.match(COLOR_LITERAL)
    if (literal) fail(`${file} ${dotted}`, `${label} contains a raw colour literal (${literal[0]}…); alias a lower-tier token instead`)
    if (/var\(/.test(rest)) fail(`${file} ${dotted}`, `${label} uses var(--…); write a {reference} so the token graph stays whole`)
    const named = rest.replace(/\btransparent\b|\bcurrentcolor\b/gi, "").match(NAMED_COLOR)
    if (named) fail(`${file} ${dotted}`, `${label} contains the named colour "${named[0]}"`)
    if (refs.length === 0) fail(`${file} ${dotted}`, `${label} is a colour with no {reference}: "${value}"`)
    for (const ref of refs) {
      if (LEGACY_RAMP.test(ref) && !(tier.rank === 2 && KEEPS_RAMP.test(dotted))) {
        fail(`${file} ${dotted}`, `${label} references {${ref}}: the legacy neutral ramp is not themed; point at a role (text-body, surface-raised, line-rule …)`)
      } else if (tier.rank === 3 && rankByPath.get(ref) === 1) {
        fail(`${file} ${dotted}`, `${label} references {${ref}}, a tier 1 value; a component knob's colour reads a role`)
      }
    }
    return
  }
  if (tier.rank === 3 && label === "$value" && /-duration$/.test(dotted) && !bareRef) {
    fail(`${file} ${dotted}`, `a motion duration must be a {reference} to a motion role (e.g. {motion-base}), got "${value}"`)
  }
  if (tier.rank === 3 && label === "$value" && /(^|[.-])radius$/.test(dotted) && !(bareRef && refs[0] === "radius")) {
    fail(`${file} ${dotted}`, `a corner knob must be {radius}, the one 2px corner (contract §1.6), got "${value}"`)
  }
  if (tier.rank === 2 && !bareRef) fail(`${file} ${dotted}`, `${label} must be a bare {reference} in the semantic tier, got "${value}"`)
}

let checked = 0
for (const tier of tiers) {
  if (tier.rank === 1) continue
  for (const { path: p, token, file } of tier.tokens) {
    const dotted = p.join(".")
    checked++
    checkValue(tier, file, dotted, "$value", token.$value, token.$type)
    for (const [mode, v] of Object.entries(token.$extensions?.[MODES_KEY] ?? {})) {
      checkValue(tier, file, dotted, `${mode} mode`, v, token.$type)
    }
  }
}

// ── (t) theme slots ───────────────────────────────────────────────────────────────────────────
// The theme axis is tier 1: raw values, one per Figma primitive. A slot is a six-digit hex, written
// as Figma writes it, and says where it came from.
const HEX = /^#[0-9A-F]{6}([0-9A-F]{2})?$/
function checkSlot(file, dotted, token) {
  if (token.$type !== "color") fail(`${file} ${dotted}`, `a theme slot is a colour, got $type ${JSON.stringify(token.$type)}`)
  if (typeof token.$value !== "string" || !HEX.test(token.$value)) {
    fail(`${file} ${dotted}`, `a theme slot is a raw six- or eight-digit hex in capitals, as Figma writes it; got ${JSON.stringify(token.$value)}`)
  }
  const said = token.$description ?? ""
  if (!/VariableID:\d+:\d+/.test(said) && !(/Unicron \/ App color/.test(said) && /step \d+/.test(said))) {
    fail(`${file} ${dotted}`, "$description must name the Figma variable the value came from (VariableID:…), or say \"Unicron / App color\" with the palette step it is")
  }
}
const defaultSlots = tiers[0].tokens.filter((t) => t.path[0] === "theme")
const slotPaths = defaultSlots.map((t) => t.path.join("."))
if (slotPaths.length !== 14) fail("global.json theme", `expected the 14 theme slots (the accent), found ${slotPaths.length}`)
for (const { path: p, token } of defaultSlots) checkSlot("global.json", p.join("."), token)
if (fs.existsSync(path.join(tokensRoot, "tokens", "themes"))) fail("tokens/themes", "no app's theme lives in the core (Unicron 1): an app declares its 14 slots in its own layer")

// ── (y) type roles ────────────────────────────────────────────────────────────────────────────
const TYPE_KEYS = ["fontFamily", "fontWeight", "fontSize", "lineHeight", "letterSpacing"]
const typeTokens = flatten(readTokens("type.json"))
for (const { path: p, token } of typeTokens) {
  const where = `type.json ${p.join(".")}`
  const v = token.$value
  if (p[0] !== "type" || p.length !== 2) fail(where, "a type role sits directly under `type`, so its variables are --type-<role>-…")
  if (token.$type !== "typography" || !v || typeof v !== "object") {
    fail(where, "a type role is a typography composite")
    continue
  }
  const keys = Object.keys(v)
  if (keys.length !== TYPE_KEYS.length || TYPE_KEYS.some((k) => !keys.includes(k))) fail(where, `$value holds exactly ${TYPE_KEYS.join(", ")}`)
  const family = /^\{([^}]+)\}$/.exec(String(v.fontFamily))?.[1]
  if (!family || rankByPath.get(family) !== 1 || typeByPath.get(family) !== "fontFamily") {
    fail(where, `fontFamily must be a {reference} to a tier 1 font ({font.sans}, {font.mono}), got ${JSON.stringify(v.fontFamily)}`)
  }
  if (![400, 500, 600, 700].includes(v.fontWeight)) fail(where, `fontWeight must be 400, 500, 600 or 700 (the weights the fonts ship), got ${JSON.stringify(v.fontWeight)}`)
  if (!/^[\d.]+px$/.test(String(v.fontSize))) fail(where, `fontSize must be in px, as Figma holds it; got ${JSON.stringify(v.fontSize)}`)
  const leading = /^([\d.]+)px$/.exec(String(v.lineHeight))?.[1]
  if (leading === undefined) fail(where, `lineHeight must be in px, as Figma holds it; got ${JSON.stringify(v.lineHeight)}`)
  else if (Number(leading) % 4 !== 0 && p[1] !== "large-title") fail(where, `lineHeight ${v.lineHeight} is off the 4px grid`) // the phone large title is Figma's 28/34
  if (!/^-?[\d.]+em$/.test(String(v.letterSpacing))) fail(where, `letterSpacing must be in em (Figma's percent ÷ 100); got ${JSON.stringify(v.letterSpacing)}`)
}

// ── (b) no colour literals in primitives ──────────────────────────────────────────────────────
function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, acc)
    else if (/\.(tsx?|css)$/.test(entry.name)) acc.push(full)
  }
  return acc
}
const files = walk(uiSrc)
for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split("\n")
  lines.forEach((line, i) => {
    const hits = line.match(COLOR_LITERAL)
    if (!hits) return
    const rel = path.relative(repoRoot, file)
    fail(`${rel}:${i + 1}`, `raw colour literal ${hits.join(", ")} — bind to a token (var(--…) / a semantic utility class) instead`)
  })
}

// ── (c) no motion literals in primitives ──────────────────────────────────────────────────────
const MOTION_RULES = [
  [/(?<![\w-])(?:duration|delay)-(?:\d+|\[\d[^\]]*\])(?![\w-])/g, "a raw duration; write duration-(--motion-…)"],
  [/(?<![\w-])ease-(?:in-out|in|out)(?![\w-])/g, "a generic curve; use a motion role (ease-enter, ease-exit, ease-move, var(--motion-ease-…))"],
  [/cubic-bezier\(|(?<![\w-])linear\(/g, "a hand-written curve; curves are tokens (var(--motion-ease-…), var(--motion-spring-…))"],
  [/--g-(?:duration|ease|spring|stagger|press)-[\w-]+/g, "a tier 1 motion value; use its --motion-* role"],
  [/(?<![\w-])transition-all(?![\w-])/g, "transition-all animates anything that changes; name the properties"],
]
const TIMED_DECLARATION = /(?:transition|animation)(?:-duration|-delay)?["']?\s*:/i
const RAW_TIME = /(?<![\w.(-])\d*\.?\d+m?s\b/g
// The expressive stylesheet is the one place spring.pop is read: it has no tier 2 role, so the
// core cannot reach it (check.mjs), and this file scopes it to a data-motion="expressive" box.
const POP_ALLOWED = new Set([path.join("packages", "ui", "src", "styles", "motion-expressive.css")])
let motionFiles = 0
for (const file of files) {
  if (/\.test\.tsx?$/.test(file) || file.includes(`${path.sep}test${path.sep}`)) continue
  motionFiles++
  const rel = path.relative(repoRoot, file)
  fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    for (const [pattern, why] of MOTION_RULES) {
      for (const hit of line.match(pattern) ?? []) {
        if (POP_ALLOWED.has(rel) && /^--g-spring-pop(?:-duration)?$/.test(hit)) continue
        fail(`${rel}:${i + 1}`, `motion literal ${hit} — ${why}`)
      }
    }
    if (TIMED_DECLARATION.test(line)) {
      for (const hit of line.match(RAW_TIME) ?? []) fail(`${rel}:${i + 1}`, `motion literal ${hit} in a transition or animation; use a --motion-* role`)
    }
  })
}

// ── (p) no palette step in primitives ─────────────────────────────────────────────────────────
const FAMILIES = ["named", "unicron"].flatMap((f) => Object.keys(readTokens(path.join("palettes", `${f}.json`))).filter((n) => !n.startsWith("$")))
const STEP = new RegExp(`(?:--|(?:bg|text|border|ring|inset-ring|outline|fill|stroke|from|via|to)-)(?:${FAMILIES.sort((a, b) => b.length - a.length).join("|")})-a?(?:1[0-2]|[1-9])(?![\\w-])`, "g")
for (const file of files) {
  if (/\.test\.tsx?$/.test(file)) continue
  fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    for (const hit of line.match(STEP) ?? []) fail(`${path.relative(repoRoot, file)}:${i + 1}`, `a palette step ${hit}; read the role that holds it (docs/02-tokens.md → Palettes)`)
  })
}

// ── (d) no raw values in the primitives' classes ───────────────────────────────────────────────
// Read from the source as text. A comment may name a class it rules out, so comment lines, a
// trailing `// …` and a `{/* … */}` are left out.
const PALETTE = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone"
const COLOR_PREFIX = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|inset-ring|outline|fill|stroke|decoration|divide|from|via|to|shadow|inset-shadow|accent|caret|placeholder"
const CLASS_RULES = [
  [
    new RegExp(`(?<![\\w-])(?:${COLOR_PREFIX})-(?:(?:${PALETTE})-(?:50|[1-9]00|950)|white|black)(?:\\/\\d+)?(?![\\w-])`, "g"),
    "a colour from Tailwind's palette, which is not themed; write a role (bg-surface-raised, text-text-body, bg-critical-fill …)",
  ],
  [/(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g, "a raw type size; write a type role (type-ui, type-caption …)"],
  [/(?<![\w-])font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\w-])/g, "a raw font weight; write a type role (type-ui-emphasis, type-body-strong …)"],
  [/(?<![\w-])leading-(?!\(|\[inherit\])[\w[.][^\s"'`]*/g, "a raw line height; a type role sets it (leading-(--token) and leading-[inherit] are fine)"],
  [/(?<![\w-])(?:backdrop-blur(?:-[\w[\]().-]+)?|backdrop-filter|blur-[\w[(][^\s"'`]*)(?![\w-])/g, "a blur; the one blur is the frosted menu, through the surface-frost utility (2.0)"],
  [/(?<![\w-])(?:drop-shadow|text-shadow)(?:-[\w[(][^\s"'`]*)?(?![\w-])/g, "a drop shadow; surfaces are solid with a 1px rule"],
  [/(?<![\w-])(?:inset-)?shadow-(?!none(?![\w-])|\[inset_)[\w[(][^\s"'`]*/g, "a shadow; surfaces are solid with a 1px rule (shadow-none and a token-built shadow-[inset_…] stroke are fine)"],
]
// `rounded-full` by name: file, how many times, and why it is round.
const ROUND_ALLOWED = [
  {
    file: "packages/ui/src/components/ui/avatar.tsx",
    count: 3,
    why: "a person: the photo or initials, the count that ends a row of them, and the badge on one (Sean, 2026-12-22: circular everywhere)",
  },
  {
    file: "packages/ui/src/components/ui/initial-tile.tsx",
    count: 1,
    why: "a person, as Avatar is (Sean, 2026-12-22: circular everywhere)",
  },
  {
    file: "packages/ui/src/components/ui/rail.tsx",
    count: 4,
    why: "the nav mark: the update dot, the unread dot (2.26) and the corner and needs-you counts are round, like every other status dot and count (Sean, 2026-11-30: everything is rounded now)",
  },
  {
    file: "packages/ui/src/components/ui/notification-row.tsx",
    count: 1,
    why: "a read notification's mark: the unread dot's hollow twin, round as it is",
  },
  {
    file: "packages/ui/src/components/ui/accessory.tsx",
    count: 1,
    why: "the running strip's live mark: a round 8px status dot, like the needs-you and unread dots (Warpcore visual QA, 2026-11-29)",
  },
  {
    file: "packages/ui/src/components/ui/needs-you.tsx",
    count: 1,
    why: "the card look's needs-you dot: a round 8px status mark in the purple, like the unread dot (Warpcore page review, 2026-11-28)",
  },
  {
    file: "packages/ui/src/components/ui/radio-group.tsx",
    count: 2,
    why: "the radio and its dot (Unicron 41), so one choice of many never looks like a checkbox",
  },
  {
    file: "packages/ui/src/components/ui/checkbox.tsx",
    count: 1,
    why: "the opt-in round shape, for picking cards or photos (Sean, 2026-12-27); the default is a square",
  },
  {
    file: "packages/ui/src/components/ui/filter-chip.tsx",
    count: 2,
    why: "the 2.0 Filter Chip is a pill in the published Figma library (Components page, Filter Chip), so a filter never reads as a button; and Chip Overflow's 6px dot when a folded chip is on, the round blue unread mark",
  },
  {
    file: "packages/ui/src/components/ui/chat-message.tsx",
    count: 2,
    why: "a message's actions, a reply's and a person's, each float as one round frosted group, like the round controls (Sean, 2026-11-28: circular corners on controls; page review: hover group at the reply's top right)",
  },
  {
    file: "packages/ui/src/components/ui/diff-section.tsx",
    count: 1,
    why: "the controls on a line of code are the same round frosted group a message has (Sean, 2026-12-26: one set of hover controls)",
  },
  {
    file: "packages/ui/src/components/ui/task-row.tsx",
    count: 1,
    why: "the unread dot: the library's round Status Mark Unread (Figma 143:540), 6px in the count blue",
  },
  {
    file: "packages/ui/src/components/ui/list-row.tsx",
    count: 1,
    why: "the message layout's unread dot, the same round 6px blue mark as the Task Row's (Figma List Row 9:181)",
  },
  {
    file: "packages/ui/src/components/ui/composer.tsx",
    count: 1,
    why: "the 2.0 Composer's Send is a 32px circle on the accent fill (Figma Composer 32:91, radius/round)",
  },
  {
    file: "packages/ui/src/components/ui/button-group.tsx",
    count: 3,
    why: "its first and last button's outer ends: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/button.tsx",
    count: 1,
    why: "every button but the inline one: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/float-button.tsx",
    count: 1,
    why: "the float button: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/switch.tsx",
    count: 2,
    why: "the track and its knob: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/tab-bar.tsx",
    count: 2,
    why: "the bar and each tab: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/segmented-toggle.tsx",
    count: 2,
    why: "the track and each segment: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls); the toggle Sean asked for in the visual QA (2026-12-10)",
  },
  {
    file: "packages/ui/src/components/ui/filter-bar.tsx",
    count: 2,
    why: "a filter token and its remove button: round, as the Filter Chip and every control are (Sean, 2026-11-28; filters as filters, visual QA 2026-12-10)",
  },
  {
    file: "packages/ui/src/components/ui/tabs.tsx",
    count: 1,
    why: "each trigger: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/toggle-group.tsx",
    count: 5,
    why: "each item, and the group's ends in both directions: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
  {
    file: "packages/ui/src/components/ui/toggle.tsx",
    count: 1,
    why: "the toggle: round controls (Sean, 2026-11-28, every app: circular corners on the tab bar, buttons and other controls, away from the Swiss layout)",
  },
]
const ROUND = /(?<![\w-])rounded(?:-[trblse]{1,2})?-full(?![\w-])/g
// An arbitrary value: `…-[value]`. Inside it a raw length is a number with px or rem that is not
// inside var(…) or --spacing(…).
const ARBITRARY = /(?<![\w-])[\w:/.()=,&>~+*@-]*-\[([^\]\s]+)\]/g
const RAW_LENGTH = /(?<![\w.])-?\d*\.?\d+(?:px|rem)(?![\w-])/g
const stripTokens = (value) => {
  let out = value
  // Innermost first, so a var() or --spacing() inside a calc() is taken out whole.
  for (let i = 0; i < 4; i++) out = out.replace(/(?:var|--spacing)\([^()]*\)/g, "")
  return out
}
let classFiles = 0
const roundSeen = new Map()
for (const file of files) {
  if (!/\.tsx?$/.test(file) || /\.test\.tsx?$/.test(file) || file.includes(`${path.sep}test${path.sep}`)) continue
  classFiles++
  const rel = path.relative(repoRoot, file)
  fs.readFileSync(file, "utf8").split("\n").forEach((raw, i) => {
    const trimmed = raw.trim()
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return
    const line = raw.replace(/\s\/\/ .*$/, "").replace(/\{\/\*.*?\*\/\}/g, "")
    for (const [pattern, why] of CLASS_RULES) {
      for (const hit of line.match(pattern) ?? []) fail(`${rel}:${i + 1}`, `raw value ${hit} — ${why}`)
    }
    for (const hit of line.match(ROUND) ?? []) {
      roundSeen.set(rel, (roundSeen.get(rel) ?? 0) + 1)
      if (!ROUND_ALLOWED.some((entry) => entry.file === rel)) fail(`${rel}:${i + 1}`, `raw value ${hit} — corners come from the radius scale (rounded-xs … rounded-xl); a round part needs a named exception in ROUND_ALLOWED`)
    }
    for (const match of line.matchAll(ARBITRARY)) {
      for (const hit of stripTokens(match[1]).match(RAW_LENGTH) ?? []) {
        fail(`${rel}:${i + 1}`, `raw value ${hit} in ${match[0]} — a length is a spacing step (w-10, --spacing(2)) or a knob (w-(--c-…), var(--…))`)
      }
    }
  })
}
// The list of round parts has to match the source exactly: an entry nothing uses must go.
for (const entry of ROUND_ALLOWED) {
  const seen = roundSeen.get(entry.file) ?? 0
  if (seen !== entry.count) fail(`lint.mjs ROUND_ALLOWED ${entry.file}`, `lists ${entry.count} rounded-full, the file has ${seen}; keep the list exact`)
}

if (errors.length) {
  console.error(`✗ token lint: ${errors.length} violation${errors.length === 1 ? "" : "s"}`)
  for (const e of errors) console.error(`  ${e}`)
  process.exit(1)
}
console.log(
  `✓ token lint: ${checked} tier-2/3 tokens alias lower tiers (${TIERS[2].files.length} component file${TIERS[2].files.length === 1 ? "" : "s"}); ` +
    `the default theme holds the ${slotPaths.length} slots, and no app's theme is in the core; ${typeTokens.length} type roles; ` +
    `${files.length} files in packages/ui/src carry no colour literals and no palette step, ${motionFiles} carry no motion literals, ${classFiles} carry no raw values in their classes`
)
