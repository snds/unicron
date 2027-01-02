// Owned component (not generated): the one purple block per screen, for the thing that waits on the person.
// Promoted from: Seeded in snds/unicron (2026-11 design direction, Figma 15:517; no app PR, no DSA record)
"use client"

import * as React from "react"

import { SpokenWords, spokenName } from "../../lib/spoken-name"
import { cn } from "../../lib/utils"

/** The words in a node, as a screen reader gets them: what is under `aria-hidden` is left out. */
function wordsOf(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(wordsOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode; "aria-hidden"?: unknown }>(node)) {
    const hidden = node.props["aria-hidden"]
    return hidden === true || hidden === "true" ? "" : wordsOf(node.props.children)
  }
  return ""
}

// ── one purple shape: a compact line on a layer hides the block behind its scrim ──────────────────

/**
 * Which NeedsYou parts are on screen, per scope: while any compact line shows, every full block in
 * the same scope hides (contract 5.1c C19, Lockdown LA8: one purple shape for one thing). A store,
 * so the line in a layer and the block on the page find each other wherever React puts them.
 */
interface NeedsYouScope {
  subscribe: (onChange: () => void) => () => void
  /** True while a compact line shows. */
  compactShowing: () => boolean
  /** A compact line arrived; call what it returns when it leaves. */
  addCompact: () => () => void
}

function createNeedsYouScope(): NeedsYouScope {
  let compact = 0
  const listeners = new Set<() => void>()
  const changed = () => listeners.forEach((l) => l())
  return {
    subscribe(onChange) {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    compactShowing: () => compact > 0,
    addCompact() {
      compact++
      changed()
      let gone = false
      return () => {
        if (gone) return
        gone = true
        compact--
        changed()
      }
    },
  }
}

/** The document's scope, when no NeedsYouProvider sets one. */
const documentScope = createNeedsYouScope()
const NeedsYouScopeContext = React.createContext<NeedsYouScope>(documentScope)

/**
 * A scope of its own for the NeedsYou parts inside it: a compact line hides only the blocks of its
 * scope. Without one, the whole document is one scope, which is what an app wants. A host that
 * draws several separate screens on one page (a gallery, a test) gives each its own.
 */
function NeedsYouProvider({ children }: { children: React.ReactNode }) {
  const [scope] = React.useState(createNeedsYouScope)
  return <NeedsYouScopeContext.Provider value={scope}>{children}</NeedsYouScopeContext.Provider>
}

/** True while a compact NeedsYou line shows in this scope, so the full block hides. */
function useNeedsYouCompactShowing(): boolean {
  const scope = React.useContext(NeedsYouScopeContext)
  return React.useSyncExternalStore(scope.subscribe, scope.compactShowing, () => false)
}

export type NeedsYouSize = "default" | "compact"

/**
 * `block`: the purple block. `card`: a quiet card on the raised surface, its title led by the needs-you dot, for
 * a page that already says something waits (a task's panel, a Needs you row): purple stays the mark, never a
 * full-width fill (Warpcore page review, 2026-11-28: "Review is a row in Needs you, and a card in the task's panel").
 * A card's actions are ordinary Buttons: `default` for the one action, `secondary` for the rest.
 */
export type NeedsYouLook = "block" | "card"

export type NeedsYouProps = Omit<React.ComponentProps<"section">, "title"> & {
  /**
   * `default`: the block (Figma 15:517). `compact`: one 48px line, the title and one solid action,
   * for the top of an open dialog or sheet (`notice` on DialogContent, SheetContent,
   * AdaptiveDialog), when something with a time limit arrives under a layer (Lockdown LA8). While
   * a compact line shows, the full block on the page behind the scrim hides, so one purple shape
   * shows. A compact line takes no body, no text actions and no children.
   */
  size?: NeedsYouSize
  /** `block` (default) or `card`. A compact line is always purple. */
  look?: NeedsYouLook
  /** What waits, in the overline ("Awaiting your review · SEA-51"). */
  title: React.ReactNode
  /**
   * How many more things wait besides this one. The title ends `// +1`; the others are ordinary
   * rows under a "Waiting on you" header (decisions §2). Read as "1 more waiting".
   */
  more?: number
  /** One sentence on what it is, in body/strong ("Claude Code changed 6 files."). */
  body?: React.ReactNode
  /**
   * The one solid action: a `Button variant="needs-you"`. In the compact line the line sets its
   * height: 40, and 44 on a coarse pointer (Unicron 88), whatever size the Button asks for.
   */
  action?: React.ReactNode
  /** The second action, text only: a `Button variant="needs-you-text"`. */
  secondaryAction?: React.ReactNode
  /**
   * Up to two text actions (`needs-you-text`), for a block that offers two ways out ("See both",
   * "Pause task"). Use this or `secondaryAction`, not both.
   */
  secondaryActions?: readonly [React.ReactNode, React.ReactNode?]
  /**
   * Say the block to assistive tech when it appears and when its words change, politely, without
   * moving focus. Default true. Turn it off where the block is already on screen when the page
   * opens and saying it again would be noise.
   */
  announce?: boolean
}

/**
 * NeedsYou: the purple block: a soft purple behind, its edge, and the darkest purple for the words. Same in every app, no corner, 24px in from
 * every side. One solid action, and one or two text actions; no dismiss, and it cannot be swiped
 * away. At most one per screen, with no other solid primary within 96px of it.
 *
 * It is a region named by its title and described by its body, so it can be reached from the
 * landmarks list. `data-slot="needs-you"` turns every focus ring inside it to the message's ink.
 */
function NeedsYou({ size = "default", ...props }: NeedsYouProps) {
  return size === "compact" ? <NeedsYouCompact {...props} /> : <NeedsYouBlock {...props} />
}

/** The purple block. It hides (and leaves its space) while a compact line shows in its scope. */
function NeedsYouBlock({
  title,
  more,
  body,
  action,
  secondaryAction,
  secondaryActions,
  announce = true,
  look = "block",
  className,
  children,
  ...props
}: Omit<NeedsYouProps, "size">) {
  const card = look === "card"
  const covered = useNeedsYouCompactShowing()
  const uid = React.useId()
  const titleId = `${uid}-title`
  const bodyId = body ? `${uid}-body` : undefined
  // The type holds the list to two; nothing given is dropped.
  const textActions = [secondaryAction, ...(secondaryActions ?? [])].filter(Boolean)

  // The live region starts empty and its words are written once the block is on screen (and
  // again when they change), so a screen reader hears a change: a region that arrives already
  // full is not reliably read. Written through the DOM, the one place the words go.
  const words = [wordsOf(title), more ? `, ${more} more waiting` : "", body ? `. ${wordsOf(body)}` : ""].join("")
  const name = more ? spokenName(title, `${more} more waiting`) : undefined
  const announcer = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    if (announcer.current) announcer.current.textContent = words
  }, [words, announce])

  return (
    <section
      data-slot="needs-you"
      data-size="default"
      data-look={look}
      data-covered={covered ? "" : undefined}
      aria-label={name}
      aria-labelledby={name ? undefined : titleId}
      aria-describedby={bodyId}
      // Covered by a compact line on a layer: invisible and out of the reading order, but it keeps
      // its space, so nothing on the page moves when the layer closes and it comes back.
      aria-hidden={covered || undefined}
      className={cn(
        "flex min-w-0 flex-col data-covered:invisible",
        card ? "rule-box gap-3 rounded-xl bg-surface-raised p-4 text-text-body" : "gap-4 bg-message-needs-you p-6 text-message-needs-you-ink inset-ring inset-ring-message-needs-you-edge",
        className
      )}
      {...props}
    >
      <p id={titleId} data-slot="needs-you-title" className={card ? "type-label flex items-center gap-2 text-text-body" : "type-overline text-message-needs-you-ink"}>
        {card ? <span aria-hidden="true" data-slot="needs-you-dot" className="size-2 shrink-0 rounded-full bg-needs-you-text" /> : null}
        {title}
        {more ? (
          <>
            <span aria-hidden="true">{` · +${more}`}</span>
            <SpokenWords>{`${more} more waiting`}</SpokenWords>
          </>
        ) : null}
      </p>
      {body ? (
        <p id={bodyId} data-slot="needs-you-body" className={card ? "type-body text-text-secondary" : "type-body-strong"}>
          {body}
        </p>
      ) : null}
      {children}
      {action || textActions.length ? (
        <div data-slot="needs-you-actions" className="flex flex-wrap items-center gap-3">
          {action}
          {textActions.map((node, i) => (
            <React.Fragment key={i}>{node}</React.Fragment>
          ))}
        </div>
      ) : null}
      {announce ? (
        <span ref={announcer} role="status" data-slot="needs-you-announcer" className="sr-only" />
      ) : null}
    </section>
  )
}

/**
 * The compact line: 48 tall, the purple, the title (one line, cut with an ellipsis, the whole of
 * it read) and one solid action, 40 high (44 on a coarse pointer: the touch floor, Unicron 88). It
 * is the layer's needs-you while it shows; it registers with its scope so the full block behind
 * the scrim hides. Like the block, it is said to a screen reader each time it appears.
 */
function NeedsYouCompact({
  title,
  more,
  action,
  announce = true,
  className,
  // A compact line holds no body, no text actions and nothing else.
  body: _body,
  secondaryAction: _secondaryAction,
  secondaryActions: _secondaryActions,
  children: _children,
  ...props
}: Omit<NeedsYouProps, "size">) {
  const scope = React.useContext(NeedsYouScopeContext)
  React.useLayoutEffect(() => scope.addCompact(), [scope])
  const uid = React.useId()
  const titleId = `${uid}-title`
  const words = [wordsOf(title), more ? `, ${more} more waiting` : ""].join("")
  const name = more ? spokenName(title, `${more} more waiting`) : undefined
  const announcer = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    if (announcer.current) announcer.current.textContent = words
  }, [words, announce])
  return (
    <section
      data-slot="needs-you"
      data-size="compact"
      aria-label={name}
      aria-labelledby={name ? undefined : titleId}
      className={cn("flex h-control min-w-0 shrink-0 items-center gap-4 bg-message-needs-you pr-2 pl-4 text-message-needs-you-ink inset-ring inset-ring-message-needs-you-edge", className)}
      {...props}
    >
      {/* `relative`: the title is the box of its own hidden words ("1 more waiting"). They sit after
          the cut text, past the title's edge; without it they would escape the cut and widen the page. */}
      <p id={titleId} data-slot="needs-you-title" className="type-overline text-message-needs-you-ink relative min-w-0 flex-1 truncate">
        {title}
        {more ? (
          <>
            <span aria-hidden="true">{` · +${more}`}</span>
            <SpokenWords>{`${more} more waiting`}</SpokenWords>
          </>
        ) : null}
      </p>
      {action ? (
        <div
          data-slot="needs-you-actions"
          // The action is 40 high, 44 on touch: a thing that needs a person gets a full-size target.
          className="flex shrink-0 items-center [&>[data-slot=button]]:h-10 pointer-coarse:[&>[data-slot=button]]:h-touch-min"
        >
          {action}
        </div>
      ) : null}
      {announce ? <span ref={announcer} role="status" data-slot="needs-you-announcer" className="sr-only" /> : null}
    </section>
  )
}

export { NeedsYou, NeedsYouProvider, useNeedsYouCompactShowing }
