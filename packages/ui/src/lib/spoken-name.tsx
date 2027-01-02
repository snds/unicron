// Internal. A control's name with a mark's words after it ("Comments, 3"), said in one piece. A
// browser puts a space between two parts of a flex row when it works out a name, so words that start
// with the comma read "Comments , 3". jsdom adds no such space, so a unit test can't see it.
import * as React from "react"

import { Icon } from "../components/icon"

/**
 * The words a node shows, or null when they can't be known from here: a component of the app's own
 * may draw any words, so nothing is guessed. Decoration (an `Icon`, `aria-hidden`) adds none.
 */
export function spokenText(node: React.ReactNode): string | null {
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) {
    const parts = node.map(spokenText)
    return parts.includes(null) ? null : parts.join("")
  }
  if (!React.isValidElement<{ children?: React.ReactNode; "aria-hidden"?: boolean | "true" | "false"; "aria-label"?: string; "aria-labelledby"?: string; alt?: string }>(node)) return null
  const { props, type } = node
  if (props["aria-hidden"] === true || props["aria-hidden"] === "true") return ""
  if (props["aria-label"] || props["aria-labelledby"] || props.alt) return null
  if (type === Icon) return ""
  return type === React.Fragment || typeof type === "string" ? spokenText(props.children) : null
}

/** "Comments, 3", for an `aria-label`. Undefined when the label's words can't be known, or are none. */
export function spokenName(label: React.ReactNode, words: string): string | undefined {
  const text = spokenText(label)?.replace(/\s+/g, " ").trim()
  return text ? `${text}, ${words}` : undefined
}

/** The mark's words as hidden text, where no `aria-label` can hold them (a heading, or a control whose own words can't be known): after a space, with no comma to stray. */
export function SpokenWords({ children, ...props }: Omit<React.ComponentProps<"span">, "children" | "className"> & { children: string }) {
  return (
    <span className="sr-only" {...props}>
      {` ${children}`}
    </span>
  )
}
