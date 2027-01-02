// Contrast recipes for the chat area: Composer, ChatMessage, ArtifactCard, SummaryBlock, Prose,
// CodeBlock, CopyButton, StatusOrb, IndicatorMark, RunTrace and AgentPrompt (packages/ui). One pair
// per row as the component paints it: the paint, the stack it sits on (bottom first), and what it
// is for. The kind follows the ink (scripts/recipes/README.md): body ink is `text-body`, secondary
// ink `text-secondary`, label ink and any coloured ink `text-label`, text on a solid fill
// `on-fill`, a mark, an edge or a bar `solid`.
//
// Every pair below passes. Some pairs these parts paint are Figma's own and miss their floor; the
// core table already measures each of them under the same roles and reports it as a named
// exception ("Figma value, flagged for Sean"), so they are not measured a second time here (a
// second copy would need its own row in contrast.mjs's docs summary). Each is listed, with the core
// recipe that holds it:
//
//   text-label on surface-raised: the Composer's placeholder, the Artifact Card's meta and arrow,
//     the CodeBlock's label, a StatusOrb glyph on a raised panel, an answered AgentPrompt's
//     overline ............................................................ label-raised
//   primary-fill as a focused field's 2px border, on surface-raised: the Composer box ... field-focus-raised
//   secondary-live on surface-raised: an agent's meta or a SummaryBlock overline in a raised
//     panel ............................................................... live-raised
//   critical-text on surface-raised: a failed StatusOrb glyph on a raised panel . critical-text-raised
//   primary-text on primary-soft: the Artifact Card's tile ............... primary-text-soft
//   the open Artifact Card and an answered AgentPrompt row (the selected look, contract §6.5):
//     text-body and text-label on primary-soft ...................... body-soft, label-soft
//     the tile's primary-text on surface-raised .............................. primary-text-raised
//     the 2px primary-fill edge on primary-soft ............................ primary-edge-soft
//   the Artifact Card's hover and pressed (state-hover, state-pressed over the card's fill):
//     body and label ink ...... body-raised-pressed, label-raised-hover, label-raised-pressed,
//                               body-soft-hover, label-soft-hover
//   an asking AgentPrompt: its words, its text options and their washes ... message-needs-you-ink*
//     its safe option, at rest and under the pointer ............ needs-you-on-fill, -on-fill-hover

const r = (role, alpha) => ({ role, alpha })

const GROUND = [r("surface-ground")]
const RAISED = [r("surface-raised")]
const SOFT = [r("surface-raised"), r("primary-soft")]
const NEEDS_YOU = [r("message-needs-you")]

export const recipes = [
  // ── Composer (Figma 32:91) ───────────────────────────────────────────────────────────────────
  { id: "composer-text", source: "composer field: type-ui text-text-body on bg-surface-raised", kind: "text-body", paint: r("text-body"), over: RAISED },
  { id: "composer-send", source: "composer send: Button default (bg-primary, the send--alt glyph in primary-foreground)", kind: "on-fill", paint: r("primary-on-fill"), over: [...RAISED, r("primary-fill")] },
  { id: "composer-reason", source: "composer reason line: type-caption text-text-secondary on the ground", kind: "text-secondary", paint: r("text-secondary"), over: GROUND },

  // ── ChatMessage (Figma 32:103) ───────────────────────────────────────────────────────────────
  { id: "message-user-meta", source: "chat message user: meta type-overline text-text-label on the ground", kind: "text-label", paint: r("text-label"), over: GROUND },
  { id: "message-bubble", source: "chat message user: the bubble, type-body text-text-body on bg-(--c-chat-bubble-fill) (surface-quiet-strong) over the ground", kind: "text-body", paint: r("text-body"), over: [...GROUND, r("surface-quiet-strong")] },
  { id: "message-bubble-raised", source: "chat message user in a raised pane: the bubble wash over surface-raised", kind: "text-body", paint: r("text-body"), over: [...RAISED, r("surface-quiet-strong")] },
  { id: "message-agent-meta", source: "chat message agent: meta type-overline text-secondary-live on the ground", kind: "text-label", paint: r("secondary-live"), over: GROUND },
  { id: "message-agent-body", source: "chat message agent: type-response text-text-body on the ground", kind: "text-body", paint: r("text-body"), over: GROUND },
  { id: "message-caret", source: "chat message streaming: the 8px live square, bg-secondary-live, on the ground", kind: "solid", paint: r("secondary-live"), over: GROUND },
  { id: "message-error", source: "chat message error: type-caption text-critical-text on the ground", kind: "text-label", paint: r("critical-text"), over: GROUND },

  // ── ArtifactCard (Figma 44:85) ───────────────────────────────────────────────────────────────
  { id: "artifact-title", source: "artifact card: title type-ui-emphasis text-text-body on bg-surface-raised", kind: "text-body", paint: r("text-body"), over: RAISED },

  // ── SummaryBlock (Figma 53:2448, Vale) ──────────────────────────────────────────────────────
  { id: "summary-overline", source: "summary block: overline type-overline text-secondary-live on the ground", kind: "text-label", paint: r("secondary-live"), over: GROUND },
  { id: "summary-edge", source: "summary block: the 2px edge, bg-secondary-live, on the ground", kind: "solid", paint: r("secondary-live"), over: GROUND },
  { id: "summary-line", source: "summary block: a line, type-body text-text-body on the ground", kind: "text-body", paint: r("text-body"), over: GROUND },
  { id: "summary-footer", source: "summary block: footer type-overline text-text-label on the ground", kind: "text-label", paint: r("text-label"), over: GROUND },
  { id: "summary-caption", source: "summary block: caption type-caption text-text-secondary on the ground", kind: "text-secondary", paint: r("text-secondary"), over: GROUND },
  { id: "summary-error", source: "summary block error: type-body text-critical-text on the ground", kind: "text-label", paint: r("critical-text"), over: GROUND },
  { id: "summary-loading-bar", source: "summary block loading: a bar, bg-running-surface, on the ground", kind: "surface", paint: r("running-surface"), over: GROUND },

  // ── Prose and CodeBlock ─────────────────────────────────────────────────────────────────────
  { id: "prose-link", source: "prose: a, text-primary-text underline, on the ground", kind: "text-label", paint: r("primary-text"), over: GROUND },
  { id: "prose-quote", source: "prose: blockquote text-text-secondary on the ground", kind: "text-secondary", paint: r("text-secondary"), over: GROUND },
  { id: "prose-head", source: "prose: th type-overline text-text-label, and a list marker, on the ground", kind: "text-label", paint: r("text-label"), over: GROUND },
  { id: "prose-code", source: "prose: inline code, type-code-inline text-text-body on bg-surface-raised", kind: "text-body", paint: r("text-body"), over: RAISED },
  { id: "code-block-text", source: "code block: type-code-inline text-text-body on bg-surface-raised", kind: "text-body", paint: r("text-body"), over: RAISED },

  // ── StatusOrb (component knobs, chat.json) ──────────────────────────────────────────────────
  // 2.0 Status Mark (Figma 143:540): every state is a filled or stroked shape, so each is a mark
  // (solid, Lc 30), the same floor as status/* in the core. The check and the cross sit on their
  // disc, so they are measured as ink on that fill.
  ...[["ground", GROUND], ["raised", RAISED]].flatMap(([on, stack]) => [
    { id: `orb-live-${on}`, source: "status mark thinking and working: --c-status-orb-working (status/working)", kind: "solid", paint: r("c-status-orb-working"), over: stack },
    { id: `orb-idle-${on}`, source: "status mark idle, offline, and the queued, paused and stopped glyphs: --c-status-orb-idle (status/idle)", kind: "solid", paint: r("c-status-orb-idle"), over: stack },
    { id: `orb-done-${on}`, source: "status mark done: the disc in --c-status-orb-done (status/done)", kind: "solid", paint: r("c-status-orb-done"), over: stack },
    { id: `orb-failed-${on}`, source: "status mark failed: the disc in --c-status-orb-failed (status/failed)", kind: "solid", paint: r("c-status-orb-failed"), over: stack },
    { id: `orb-needs-you-${on}`, source: "status mark needs-you: the dot in --c-status-orb-needs-you", kind: "solid", paint: r("c-status-orb-needs-you"), over: stack },
  ]),
  { id: "orb-done-check", source: "status mark done: the check in --c-status-orb-done-ink on its disc", kind: "solid", paint: r("c-status-orb-done-ink"), over: [...GROUND, r("c-status-orb-done")] },
  { id: "orb-failed-cross", source: "status mark failed: the cross in --c-status-orb-failed-ink on its disc", kind: "solid", paint: r("c-status-orb-failed-ink"), over: [...GROUND, r("c-status-orb-failed")] },

  // ── IndicatorMark (component knobs, chat.json) ──────────────────────────────────────────────
  ...[["ground", GROUND], ["raised", RAISED], ["soft", SOFT]].flatMap(([on, stack]) => [
    { id: `indicator-unread-${on}`, source: "indicator unread: the 6px square in --c-indicator-unread (text-body)", kind: "solid", paint: r("c-indicator-unread"), over: stack },
    { id: `indicator-attention-${on}`, source: "indicator attention: the dot in --c-indicator-attention", kind: "solid", paint: r("c-indicator-attention"), over: stack },
  ]),
  { id: "indicator-unread-count", source: "indicator badge unread: the count in --c-indicator-unread-badge-ink on --c-indicator-unread-badge-bg", kind: "on-fill", paint: r("c-indicator-unread-badge-ink"), over: [...GROUND, r("c-indicator-unread-badge-bg")] },
  { id: "indicator-attention-count", source: "indicator badge attention: the count in --c-indicator-attention-badge-ink on --c-indicator-attention-badge-bg", kind: "on-fill", paint: r("c-indicator-attention-badge-ink"), over: [...GROUND, r("c-indicator-attention-badge-bg")] },

  // ── RunTrace ────────────────────────────────────────────────────────────────────────────────
  { id: "trace-running", source: "run trace: the running step's label, type-meta text-status-working-word, on the ground", kind: "text-label", paint: r("status-working-word"), over: GROUND },
  { id: "trace-step", source: "run trace: a step's label, type-meta text-text-body, on the ground", kind: "text-body", paint: r("text-body"), over: GROUND },
  { id: "trace-reasoning", source: "run trace: reasoning, type-caption text-text-secondary, on the ground", kind: "text-secondary", paint: r("text-secondary"), over: GROUND },
  { id: "trace-failed", source: "run trace: the failed count, text-status-failed-word, on the ground", kind: "text-label", paint: r("status-failed-word"), over: GROUND },

  // ── AgentPrompt (the needs-you look, Figma 15:517) ──────────────────────────────────────────
  { id: "prompt-row-edge", source: "agent prompt row: inset-ring-message-needs-you-edge, the 1px edge of a row that is not the safe one", kind: "border-rest", paint: r("message-needs-you-edge"), over: NEEDS_YOU },
  { id: "prompt-answered-body", source: "agent prompt answered: text-text-body on bg-surface-raised", kind: "text-body", paint: r("text-body"), over: RAISED },
]

// Nothing here misses: see the list at the top for the Figma pairs the core reports.
export const exceptions = []
