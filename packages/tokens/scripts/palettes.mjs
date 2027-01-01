#!/usr/bin/env node
// Palettes: every colour in Unicron starts as an original Radix step, and this script proves it.
//
//   tokens/palettes/named.json     Radix's 31 named palettes, copied from @radix-ui/colors 3.0.0
//   tokens/palettes/unicron.json   Unicron's own families, as Radix's palette generator
//                                  (radix-ui.com/colors/custom) returned them for Unicron's seeds
//   apps/playground/src/app-themes/palettes.json   the five apps' accents, generated the same way
//
// No step is ever edited, to reach a contrast target or for any other reason (Sean, 2026-12-31:
// "stick with original radix colors across the board"). Contrast is met by choosing another step.
//
//   node scripts/palettes.mjs            rewrite named.json from the package, and the alpha steps of
//                                        the generated files from their solid steps
//   node scripts/palettes.mjs --check    fail when a value is not Radix's (part of `pnpm test`):
//     - each named step, solid and alpha, equals the package's
//     - the generated solids are the recorded generator output (GENERATED below holds its hash), and
//       their alpha steps are Radix's alpha method applied to them
//     - needs-you is Radix's purple
//     - every tier 1 colour says which step it is ($extensions["unicron.step"]) and equals it, or is
//       one of the values that has no step (NO_STEP)
//     - each app's theme, and Unicron's default, takes its slots from the steps in SLOT_STEP

import crypto from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { ALPHA_PAGE, ALPHA_STEPS, MODES_KEY, STEPS, alphaOf, readFamily } from "./lib/palette.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const tokensDir = path.join(here, "..", "tokens")
const NAMED = path.join(tokensDir, "palettes", "named.json")
const UNICRON = path.join(tokensDir, "palettes", "unicron.json")
const APPS_DIR = path.join(here, "..", "..", "..", "apps", "playground", "src", "app-themes")
const APPS = path.join(APPS_DIR, "palettes.json")
const check = process.argv.includes("--check")

export const RADIX_NAMES = [
  "gray", "mauve", "slate", "sage", "olive", "sand",
  "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green",
  "grass", "bronze", "gold", "brown", "orange", "amber", "yellow", "lime", "mint", "sky",
]
// sha256 of the generator's solid steps, family by family. A new run of the generator changes it on
// purpose; a hand edit changes it by mistake.
const GENERATED = {
  "unicron.json": "ed63083ceb891119222336a8b1f74cb121f3f1b4faa3b6920efb52e22dca22a1",
  "palettes.json": "f23b9789e0337726dee232d0a89c91376a2a42648866bbea1ad6bd53eac98b48",
}
/** Which step of an accent each theme slot takes. `on-fill` is the generator's own text colour for the solid. */
export const SLOT_STEP = { "primary-fill": "9", "primary-fill-hover": "10", "primary-text": "11", "primary-strong": "12", "primary-soft": "3", "primary-display": "11" }
// Tier 1 colours that are no step, each with why.
const NO_STEP = [
  [/^base\.surface-(ground|raised|popover)\.stone$/, "stone's page is white, which Radix allows as its lightest background"],
  [/^base\.surface-popover-frost\./, "the popover surface at 72%"],
  [/^base\.line-/, "Unicron's fainter borders, kept (Sean, 2026-12-31)"],
  [/^viz\.(grid|axis)\./, "the same fainter lines, in a chart"],
  [/^base\.qr-/, "a code has to scan on any page"],
  [/^scrim\./, "the dim layer"],
  [/on-fill/, "the generator's text colour for the solid"],
]

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"))
const families = (json) => Object.entries(json).filter(([name]) => !name.startsWith("$"))
const errors = []

/** One step per line, so a palette file reads as a table and a diff shows steps. */
function write(file, json) {
  const lines = ["{"]
  const top = Object.entries(json)
  top.forEach(([key, value], i) => {
    const end = i < top.length - 1 ? "," : ""
    if (key.startsWith("$")) return lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(value)}${end}`)
    lines.push(`  ${JSON.stringify(key)}: {`)
    const inner = Object.entries(value)
    inner.forEach(([k, v], j) => lines.push(`    ${JSON.stringify(k)}: ${JSON.stringify(v)}${j < inner.length - 1 ? "," : ""}`))
    lines.push(`  }${end}`)
  })
  fs.writeFileSync(file, lines.join("\n") + "\n}\n")
}
const step = (stone, graphite) => ({ $value: stone.toUpperCase(), $extensions: { [MODES_KEY]: { dark: graphite.toUpperCase() } } })

// ── Radix's package ──────────────────────────────────────────────────────────────────────────
const packageDir = path.dirname(createRequire(import.meta.url).resolve("@radix-ui/colors/package.json"))
const packageVersion = readJson(path.join(packageDir, "package.json")).version
function published(name) {
  const read = (file, prefix) => {
    const css = fs.readFileSync(path.join(packageDir, file), "utf8").split("@supports")[0]
    return STEPS.map((n) => {
      const m = new RegExp(`--${name}-${prefix}${n}:\\s*(#[0-9a-fA-F]+)`).exec(css)
      if (!m) throw new Error(`@radix-ui/colors ${file}: no step ${prefix}${n}`)
      return m[1].toUpperCase()
    })
  }
  return { stone: [...read(`${name}.css`, ""), ...read(`${name}-alpha.css`, "a")], graphite: [...read(`${name}-dark.css`, ""), ...read(`${name}-dark-alpha.css`, "a")] }
}
function namedJson() {
  const out = {
    $description: `Radix's 31 named palettes, unedited: 12 solid and 12 alpha steps on both grounds, copied from @radix-ui/colors ${packageVersion} (MIT, Copyright (c) 2021 Radix) by scripts/palettes.mjs. An app loads one with @unicron/tokens/palettes/<name>.css. Unicron's parts never read them: a colour that means something is a role.`,
  }
  for (const name of RADIX_NAMES) {
    const { stone, graphite } = published(name)
    out[name] = { $type: "color", ...Object.fromEntries([...STEPS, ...ALPHA_STEPS].map((s, i) => [s, step(stone[i], graphite[i])])) }
  }
  return out
}

// ── The generated families ───────────────────────────────────────────────────────────────────
const solidsHash = (json) =>
  crypto.createHash("sha256").update(families(json).map(([name, family]) => `${name}:${STEPS.map((s) => `${family[s].$value}/${family[s].$extensions[MODES_KEY].dark}`).join(",")}`).join("\n")).digest("hex")
const alphasOf = (family) =>
  STEPS.map((s) => step(alphaOf(family[s].$value, ALPHA_PAGE.stone), alphaOf(family[s].$extensions[MODES_KEY].dark, ALPHA_PAGE.graphite)))

const same = (where, got, want) => {
  if (String(got).toUpperCase() !== String(want).toUpperCase()) errors.push(`${where}: ${got}, Radix ${want}`)
}

if (!check) {
  write(NAMED, namedJson())
  for (const file of [UNICRON, APPS]) {
    const json = readJson(file)
    for (const [, family] of families(json)) alphasOf(family).forEach((value, i) => (family[ALPHA_STEPS[i]] = value))
    write(file, json)
    console.log(`${path.basename(file)}: solids sha256 ${solidsHash(json)}`)
  }
}

const named = readJson(NAMED)
const unicron = readJson(UNICRON)
const apps = readJson(APPS)
same("@radix-ui/colors", packageVersion, "3.0.0")
same("named.json families", families(named).map(([n]) => n).join(" "), RADIX_NAMES.join(" "))
let compared = 0
for (const name of RADIX_NAMES) {
  const want = published(name)
  const got = readFamily(named[name])
  for (const ground of ["stone", "graphite"]) [...STEPS, ...ALPHA_STEPS].forEach((s, i) => (compared++, same(`named.json ${name}-${s} (${ground})`, got[ground][s], want[ground][i])))
}
for (const [file, json] of [["unicron.json", unicron], ["palettes.json", apps]]) {
  if (solidsHash(json) !== GENERATED[file]) errors.push(`${file}: a solid step differs from the recorded generator output. Steps are never edited: pick another step, or run the generator again and record its hash in scripts/palettes.mjs`)
  for (const [name, family] of families(json)) {
    alphasOf(family).forEach((want, i) => {
      const got = family[ALPHA_STEPS[i]]
      compared += 2
      same(`${file} ${name}-a${i + 1} (stone)`, got?.$value, want.$value)
      same(`${file} ${name}-a${i + 1} (graphite)`, got?.$extensions?.[MODES_KEY]?.dark, want.$extensions[MODES_KEY].dark)
    })
  }
}
for (const s of STEPS) for (const ground of ["stone", "graphite"]) same(`unicron.json needs-you-${s} (${ground})`, readFamily(unicron["needs-you"])[ground][s], readFamily(named.purple)[ground][s])

// ── Tier 1 and the themes take their colours from the steps ──────────────────────────────────
const stepValue = (source, ref, ground) => {
  const m = /^(.+)-(a?\d+)$/.exec(ref)
  const family = m && source[m[1]]
  return family ? readFamily(family)[ground][m[2]] : undefined
}
const globalJson = readJson(path.join(tokensDir, "global.json"))
let steps = 0
;(function walk(node, trail) {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$") || !value || typeof value !== "object") continue
    const at = [...trail, key]
    if (!("$value" in value)) {
      walk(value, at)
      continue
    }
    if (value.$type !== "color") continue
    const where = at.join(".")
    const ref = value.$extensions?.["unicron.step"]
    const ground = at.includes("graphite") ? "graphite" : "stone"
    if (!ref) {
      if (!NO_STEP.some(([pattern]) => pattern.test(where))) errors.push(`global.json ${where}: say which Radix step this is, in $extensions["unicron.step"]`)
      continue
    }
    const want = stepValue(unicron, ref, ground)
    steps++
    if (!want) errors.push(`global.json ${where}: no step "${ref}" in tokens/palettes/unicron.json`)
    else same(`global.json ${where} (${ref})`, value.$value, want)
  }
})(globalJson, [])
const themes = [["Unicron's default", globalJson.theme, unicron.accent]]
for (const [name, family] of families(apps)) themes.push([`${name}.json`, readJson(path.join(APPS_DIR, `${name}.json`)).theme, family])
for (const [where, theme, family] of themes) {
  for (const ground of ["graphite", "stone"]) {
    for (const [slot, s] of Object.entries(SLOT_STEP)) {
      steps++
      same(`${where} theme.${ground}.${slot} (step ${s})`, theme[ground][slot]?.$value, readFamily(family)[ground][s])
    }
  }
}

if (errors.length) {
  console.error(`✗ palettes: ${errors.length} problem${errors.length === 1 ? "" : "s"}`)
  for (const e of errors) console.error(`  ${e}`)
  process.exit(1)
}
console.log(`✓ palettes: ${RADIX_NAMES.length} named palettes equal @radix-ui/colors ${packageVersion}, ${families(unicron).length + families(apps).length} generated families equal the recorded generator output (${compared} values), ${steps} tier 1 and theme colours are original steps`)
