#!/usr/bin/env node
// Copy lint: the words the parts and the playground show carry none of the retired Swiss habits
// (Sean, 2026-12-10: scrub the Swiss look from Unicron).
//   1. No `//` between the parts of a line ("Inbox // 12 unread"): write ` · `.
//   2. No zero-padded count ("03 of 06", "Step 02", "012 unread"): write the plain number.
// It reads every string, template and JSX text in packages/ui/src and apps/playground/src (tests
// aside) with the TypeScript parser, so code comments are never read as copy. Code samples (text
// with a line break, or a string a part shows as code) are skipped: see `isCode`.
//
//   node scripts/lint-copy.mjs          report, exit 1 on a finding
//   node scripts/lint-copy.mjs --fix    rewrite the findings in place, then report what is left
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const root = fileURLToPath(new URL("..", import.meta.url))
const DIRS = ["packages/ui/src", "apps/playground/src"]
const fix = process.argv.includes("--fix")

// A `//` with a space on each side, between two words.
const SLASHES = / \/\/ /g
// A count written with leading zeros: not part of a time (09:16), a date (2026-01-12), an id
// (K-02, SEA-048), a version (v0.2) or a decimal (0.05), and not a lone 0.
const PADDED = /(?<![\w:.\-/#$+])0+(\d+)(?![\w:.\-/%])/g

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (/\.(tsx?|mts)$/.test(name) && !/\.(test|spec)\./.test(name) && !name.endsWith(".d.ts")) out.push(path)
  }
  return out
}

/** Text that is a code sample, not copy: it spans lines, or it reads as code. */
function isCode(text) {
  // A `;` only marks code at the end of the text: copy uses it mid-sentence ("waiting; then …").
  return text.includes("\n") || /[{}]|=>|;\s*["'`]?$|^["'`]?\s*(import|const|let|function|export)\b/.test(text)
}

const findings = []
for (const dir of DIRS) {
  for (const file of walk(join(root, dir))) {
    const source = readFileSync(file, "utf8")
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
    const edits = []
    const visit = (node) => {
      const kind = node.kind
      const isText =
        kind === ts.SyntaxKind.StringLiteral ||
        kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral ||
        kind === ts.SyntaxKind.TemplateHead ||
        kind === ts.SyntaxKind.TemplateMiddle ||
        kind === ts.SyntaxKind.TemplateTail ||
        kind === ts.SyntaxKind.JsxText
      // Import paths, and the keys and class names that are not copy.
      const skip =
        ts.isImportDeclaration(node.parent ?? node) ||
        ts.isExportDeclaration(node.parent ?? node) ||
        (node.parent && ts.isJsxAttribute(node.parent) && /^(className|href|src|id|data-|key|view|name|swatch|value)$|^data-/.test(node.parent.name.getText(sf))) ||
        // A key ("01": …) or a type ("01" | "02"): the swatch ids, never shown.
        (node.parent && ts.isPropertyAssignment(node.parent) && node.parent.name === node) ||
        (node.parent && ts.isLiteralTypeNode(node.parent)) ||
        (node.parent && (ts.isAsExpression(node.parent) || (ts.isPropertyAssignment(node.parent) && /^(swatch|id|key|value)$/.test(node.parent.name.getText(sf))))) ||
        // A one-time code or another all-digit value ("019552"): its zeros are digits, not padding.
        /^["'`]?\d{5,}["'`]?$/.test(node.getText(sf))
      if (isText && !skip) {
        const start = node.getStart(sf)
        const raw = source.slice(start, node.getEnd())
        if (!isCode(raw)) {
          let next = raw.replace(SLASHES, " · ")
          next = next.replace(PADDED, "$1")
          if (next !== raw) {
            const { line } = sf.getLineAndCharacterOfPosition(start)
            findings.push(`${relative(root, file)}:${line + 1}  ${raw.trim().slice(0, 90)}`)
            edits.push({ start, end: node.getEnd(), text: next })
          }
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(sf)
    if (fix && edits.length) {
      let out = source
      for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end)
      writeFileSync(file, out)
    }
  }
}

if (fix) {
  console.log(`lint-copy: rewrote ${findings.length} strings`)
} else if (findings.length) {
  console.error(`lint-copy: ${findings.length} strings carry "//" or a zero-padded count:\n${findings.join("\n")}`)
  process.exit(1)
} else {
  console.log("lint-copy: clean")
}
