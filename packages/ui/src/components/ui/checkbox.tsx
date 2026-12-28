// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: Seeded in snds/unicron (2026-11 design direction; drawn by hand on Vale's Notes frames, no Figma component; no app PR, no DSA record)
"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "../../lib/utils"

export type CheckboxShape = "default" | "round"

export type CheckboxProps = CheckboxPrimitive.Root.Props & {
  /** `default`: a square, for forms and lists. `round`: a circle, for picking cards or photos. */
  shape?: CheckboxShape
}

/**
 * Checkbox: 16px, a square with a 4px corner by default. `shape="round"` draws it as a circle, for a
 * tick on something picked from a set, such as a photo or a card; its check tells it from a radio's
 * dot. Unchecked is the raised surface with a 1px
 * edge in the label ink (`--c-checkbox-edge`): that edge is the only thing that shows an empty
 * box, so it is held to 3:1, where the line-rule hairline measures 1.3:1. It is still the rule-box
 * layer, pointed at the knob, so an invalid box's 2px edge (the invalid line, `--line-invalid`) draws over it. Checked is an
 * ink fill with the check drawn in the ground colour, so the state shows by shape as well as by
 * fill. A dash stands for "some of these" (`indeterminate`).
 *
 * The marks are an inline SVG, not an icon: they need no icon set and they never take a label's
 * case or tracking. Focus is the stylesheet's one ring for every control. On a coarse pointer the
 * target widens to 44px (`hit-area`). The root is a
 * `peer`, so a label beside it can follow its state (`peer-data-checked:line-through` on a done
 * item).
 */
function Checkbox({ shape = "default", className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-shape={shape}
      className={cn(
        "peer group/checkbox hit-area inline-flex size-4 shrink-0 items-center justify-center text-background transition-[background-color,box-shadow] data-unchecked:rule-box data-unchecked:[--line-rule:var(--c-checkbox-edge)] data-unchecked:bg-surface-raised data-unchecked:hover:bg-accent data-checked:bg-foreground data-indeterminate:bg-foreground aria-invalid:inset-ring-2 aria-invalid:inset-ring-(--line-invalid) data-disabled:pointer-events-none data-disabled:opacity-50 group-has-disabled/field:opacity-50",
        shape === "round" ? "rounded-full" : "rounded-xs",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        // The mark fades in when checked and out when cleared, short both ways (motion-fade-fast).
        className="motion-fade motion-fade-fast grid place-content-center text-current"
      >
        <svg
          data-slot="checkbox-mark"
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="size-4"
        >
          <path data-mark="check" className="group-data-indeterminate/checkbox:hidden" d="M4 8.5 6.75 11.25 12 5.5" />
          <path data-mark="indeterminate" className="hidden group-data-indeterminate/checkbox:block" d="M4.5 8h7" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
