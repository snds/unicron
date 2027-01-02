// Tests for `unicron-codemod colors`. Run with: node --test "codemod/**/*.test.mjs"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { after, describe, it } from "node:test"

import { runColors } from "../cli.mjs"
import { missingJsonSlots, transformColors } from "../colors.mjs"

const TSX = `<button className="bg-primary hover:bg-primary/90 active:bg-primary/85" />
<button className="hover:bg-critical-fill/90 dark:hover:bg-needs-you-fill/90" />
<div className="bg-primary/10 bg-primary-soft/90 my-bg-primary/90" />
`

describe("colors codemod", () => {
  it("turns a faded solid into the hover step, and leaves other fades alone", () => {
    const { output, rewrites } = transformColors(TSX)
    assert.equal(rewrites, 4)
    assert.match(output, /bg-primary hover:bg-primary-fill-hover active:bg-primary-fill-hover"/)
    assert.match(output, /hover:bg-critical-fill-hover dark:hover:bg-needs-you-fill-hover"/)
    assert.match(output, /bg-primary\/10 bg-primary-soft\/90 my-bg-primary\/90/)
    assert.equal(transformColors(output).rewrites, 0, "a second pass changes nothing")
  })

  it("points a read of the split global at its role", () => {
    const { output } = transformColors("a { border-color: var(--g-needs-you-fill); background: var( --g-needs-you-on-fill, #000); b: var(--g-needs-you-fill-stone) }")
    assert.equal(output, "a { border-color: var(--needs-you-fill); background: var(--needs-you-on-fill, #000); b: var(--g-needs-you-fill-stone) }")
  })

  it("gives words and icons the needs-you text colour, not the solid", () => {
    const source = `<Icon className="text-needs-you-fill dark:hover:text-needs-you-fill/80 text-(--needs-you-fill) text-[var(--g-needs-you-fill)]" style={{ color: "var(--needs-you-fill)" }} />
.a { color: var( --g-needs-you-fill, #000) }`
    const { output, rewrites } = transformColors(source)
    assert.equal(output, `<Icon className="text-needs-you-text dark:hover:text-needs-you-text/80 text-needs-you-text text-needs-you-text" style={{ color: "var(--needs-you-text)" }} />
.a { color: var(--needs-you-text, #000) }`)
    assert.equal(rewrites, 6)
    assert.equal(transformColors(output).rewrites, 0, "a second pass changes nothing")
  })

  it("leaves the needs-you solid alone where it is a surface, an edge, or a drawing", () => {
    const source = `<p className="text-needs-you-on-fill border-needs-you-fill fill-needs-you-fill" style={{ backgroundColor: "var(--needs-you-fill)" }} />
.a { background-color: var(--needs-you-fill); border-color: var(--needs-you-fill) }`
    const { output, notes } = transformColors(source)
    assert.equal(output, source)
    assert.deepEqual(notes.map((n) => n.text), ["fill-needs-you-fill"])
  })

  it("lists what needs a person, with its line", () => {
    const source = `\n.a { --c-indicator-attention-edge: red; color: #f0b429 }\n<p className="bg-needs-you-fill" />`
    const { output, notes } = transformColors(source)
    assert.equal(output, source)
    assert.deepEqual(notes.map((n) => [n.line, n.text]), [[2, "--c-indicator-attention-edge"], [2, "#f0b429"], [3, "bg-needs-you-fill"]])
  })

  it("names the slots a theme lacks, in CSS and JSON", () => {
    const css = `[data-theme="acme"] {\n  --g-theme-stone-primary-fill: #5146EE;\n  --g-theme-stone-primary-fill-hover: #4136DD;\n}`
    assert.deepEqual(transformColors(css).notes.map((n) => n.text), ["--g-theme-stone-primary-strong"])
    assert.deepEqual(missingJsonSlots('{"graphite":{"primary-fill":"#111"}}').map((n) => n.text), ["graphite.primary-fill-hover", "graphite.primary-strong"])
    assert.deepEqual(missingJsonSlots("not json"), [])
  })

  it("writes files unless dry", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "unicron-colors-"))
    after(() => fs.rmSync(dir, { recursive: true, force: true }))
    fs.writeFileSync(path.join(dir, "a.tsx"), TSX)
    assert.equal(runColors(dir, { dry: true }).written, 0)
    assert.equal(fs.readFileSync(path.join(dir, "a.tsx"), "utf8"), TSX)
    assert.equal(runColors(dir).written, 1)
  })
})
