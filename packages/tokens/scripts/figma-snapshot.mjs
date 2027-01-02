#!/usr/bin/env node
// Writes tokens/figma/theme-2026-11-24.json from a Figma read-out (figma-tokens.json).
//
// The read-out is made outside this repo, by read-only Plugin API scripts against the Figma file
// the published library "Unicron — Theme Studies v0.2" (file key nmLJwY8cugquuZqs8xyZr9). This script keeps only what the
// tokens package holds to Figma: the theme roles on both grounds for the library and each app, the text styles, and the space, radius and size numbers. scripts/figma-parity.mjs then holds every built value to the snapshot.
//
// Run it only when Figma has changed and a new read-out exists:
//   node scripts/figma-snapshot.mjs <path/to/figma-tokens.json>
// Then fix the sources until `pnpm --filter @unicron/tokens test` passes again: tokens/global.json
// (the shared roles, and the default theme),
// tokens/type.json, and the playground's copies of the apps' themes
// (apps/playground/src/app-themes/<app>.json; each app's own layer follows them). Unicron / Theme
// has a mode per ground, and Unicron / App color one per app, so a mode in the snapshot is a pair:
// `Default / graphite` and `Default / stone` are the library's own primary (the Unicron mode), and
// every other pair is an app's (`vale / stone`).
// The snapshot is never edited by hand.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const outFile = path.join(here, "..", "tokens", "figma", "theme-2026-11-24.json")

const input = process.argv[2]
if (!input) {
  console.error("usage: node scripts/figma-snapshot.mjs <path/to/figma-tokens.json>")
  process.exit(1)
}
const readout = JSON.parse(fs.readFileSync(input, "utf8"))
const collection = (name) => {
  const found = readout.collections.find((c) => c.name === name)
  if (!found) throw new Error(`the read-out has no collection named "${name}"`)
  return found
}

const primitives = collection("Unicron / Primitives")
const theme = collection("Unicron / Theme")
const appColor = collection("Unicron / App color")
const space = collection("Unicron / Space")
const primitiveId = new Map(primitives.variables.map((v) => [v.name, v.id]))

const themeNames = new Set(theme.variables.map((v) => v.name))

// "Graphite (dark)" → graphite; "Unicron" → Default, "Vale" → vale.
const groundOf = (name) => name.split(" ")[0].toLowerCase()
const appOf = (name) => (name === "Unicron" ? "Default" : name.toLowerCase())
const pairs = appColor.modes.flatMap((app) => theme.modes.map((ground) => ({ app: app.name, ground: ground.name, name: `${appOf(app.name)} / ${groundOf(ground.name)}` })))
const modes = pairs.map((p) => p.name)
const themeByName = new Map(theme.variables.map((v) => [v.name, v]))
const appColorByName = new Map(appColor.variables.map((v) => [v.name, v]))
/** A role's value for a pair, following its link to another role or to the app's color. */
function valueIn(variable, { app, ground }) {
  const own = variable.valuesByMode[ground]
  if (appColorByName.has(own.alias)) return appColorByName.get(own.alias).valuesByMode[app]
  if (themeByName.has(own.alias)) return { ...valueIn(themeByName.get(own.alias), { app, ground }), alias: own.alias }
  return own
}
const roles = {}
for (const variable of theme.variables) {
  const byMode = {}
  for (const pair of pairs) {
    const v = valueIn(variable, pair)
    byMode[pair.name] = {
      hex: v.hex.toUpperCase(),
      alpha: v.alpha,
      ...(v.alias && { primitive: v.alias, primitiveId: primitiveId.get(v.alias) }),
    }
  }
  // A role that points at another role (status/idle at text/label) keeps the link, so the parity
  // check can hold the two together.
  const targets = new Set(theme.modes.map((ground) => variable.valuesByMode[ground.name].alias))
  const [target] = targets
  roles[variable.name] = {
    id: variable.id,
    ...(targets.size === 1 && themeNames.has(target) && { alias: target }),
    ...(variable.description && { description: variable.description }),
    modes: byMode,
  }
}

const type = {}
for (const style of readout.textStyles) {
  if (style.lineHeight.unit !== "PIXELS") throw new Error(`${style.name}: line height is not in pixels`)
  if (style.letterSpacing.unit !== "PERCENT") throw new Error(`${style.name}: letter spacing is not a percent`)
  type[style.role] = {
    id: style.id,
    family: style.fontFamily,
    style: style.fontStyle,
    weight: style.fontWeight,
    size: style.fontSize,
    lineHeight: style.lineHeight.value,
    letterSpacingPercent: style.letterSpacing.value,
    case: style.textCase,
  }
}

const numbers = { space: {}, radius: {}, size: {} }
for (const variable of space.variables) {
  const group = variable.name.split("/")[0]
  if (!numbers[group]) throw new Error(`unexpected variable group in Unicron / Space: ${variable.name}`)
  numbers[group][variable.name] = { id: variable.id, px: Object.values(variable.valuesByMode)[0] }
}

const snapshot = {
  $description:
    "Snapshot of the Figma read-out: the theme roles in every mode, the type roles, and the space, radius and size numbers. Written by scripts/figma-snapshot.mjs; never edited by hand. scripts/figma-parity.mjs (run by `pnpm test`) fails when a built value differs from it.",
  source: {
    file: "nmLJwY8cugquuZqs8xyZr9",
    name: "Unicron — Theme Studies v0.2",
    extracted: readout.$meta.extracted,
    method: readout.$meta.method,
  },
  modes,
  defaultMode: modes[0],
  roles,
  type,
  ...numbers,
}

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2) + "\n")
console.log(
  `✓ figma snapshot: ${Object.keys(roles).length} roles × ${modes.length} modes, ${Object.keys(type).length} type roles, ` +
    `${Object.keys(numbers.space).length} space, ${Object.keys(numbers.radius).length} radius, ${Object.keys(numbers.size).length} size → ${path.relative(process.cwd(), outFile)}`
)
