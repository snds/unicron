// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: snds/mailbird · PR snds/unicron#2 · DSA 389e81101949 (shape="pill"); none (ghost-muted, ghost-destructive, raised from correct-use override counts)
// Promoted from: snds/mailbird · PR snds/unicron#9 · DSA none (size="inline"; hand-raised in Mailbird ADR-0057)
// Promoted from: Seeded in snds/unicron (2026-11 design direction, Figma 15:478; no app PR, no DSA record)
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "../../lib/utils"
import { useDisabledReason } from "./field"
import { indicatorOnControl, type IndicatorProp } from "./indicator"
import { Spinner } from "./spinner"

// The label of every boxed size. Every one also takes `hit-area` (@unicron/ui's styles), which
// widens the touch target to 44px on a coarse pointer. `inline` takes neither.
// 2.0 (Figma Button 15:478): the label is ui/emphasis at S and M, control/strong at L, in sentence case.
const LABEL = "type-ui-emphasis"
const LABEL_L = "type-control-strong"

// Transparent kinds: an ink wash on hover and a stronger one while pressed or while their menu is open.
const WASH = "hover:bg-state-hover active:bg-state-pressed aria-expanded:bg-state-pressed"
// On a needs-you message the washes are the page's own; only the words and the focus ring
// (`on-needs-you`) take the message's ink.
const ON_NEEDS_YOU = cn("on-needs-you text-message-needs-you-ink", WASH)
// A 1px edge drawn inside the box, so an outlined button is exactly as wide as a solid one.
// Secondary: a 1px line/field edge and body ink (2.0).
const OUTLINE = "inset-ring inset-ring-line-field text-text-body"

const variants = cva(
  // No border, and nothing about focus: the edge of an outlined kind is an inset ring, and the
  // focus ring is the stylesheet's one rule for every control (2px solid --ring, 2px clear of it).
  // A control opts out of that rule with outline-none; this one must not.
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full whitespace-nowrap select-none motion-push disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:not-aria-busy:opacity-50 aria-busy:[&>svg]:hidden aria-invalid:inset-ring-2 aria-invalid:inset-ring-(--line-invalid) [&_svg:not([class*='size-'])]:size-icon [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary: the app's identity. One per screen.
        default: "bg-primary text-primary-foreground hover:bg-primary-fill-hover active:bg-primary-fill-hover",
        // Secondary: transparent, a 1px ink edge, an ink label.
        secondary: cn(OUTLINE, WASH),
        // The same button under its older name.
        outline: cn(OUTLINE, WASH),
        // Text only. The same padding as the boxed kinds, so it lines up beside one.
        ghost: cn("text-foreground", WASH),
        // Quiet (2.0): a resting hover wash in body ink; the selected wash when pressed.
        quiet: "bg-surface-quiet text-text-body hover:bg-surface-quiet-strong active:bg-surface-quiet-strong aria-expanded:bg-surface-quiet-strong",
        destructive: "bg-critical-fill text-critical-on-fill hover:bg-critical-fill-hover active:bg-critical-fill-hover",
        // Pressed, the label takes the body ink, underlined: a press that differs from the hover and
        // reads on every ground. It used to dim to 80%, which fell under the label floor on every
        // graphite ground (Lc 43 to 45) and which no contrast recipe measured.
        link: "text-primary-text underline-offset-4 hover:underline active:text-text-body active:underline",
        // Quiet secondary actions ("Add holidays and more"): ghost, in label ink until hovered.
        "ghost-muted": cn("text-muted-foreground hover:text-foreground aria-expanded:text-foreground", WASH),
        // A destructive action that shouldn't shout (Delete in a dialog footer): ghost, in critical
        // ink. Under the pointer it becomes the critical fill: a wash under critical ink falls
        // below the label floor on graphite (Lc 58.6), and the fill shows on any surface.
        "ghost-destructive":
          "text-destructive hover:bg-critical-fill hover:text-critical-on-fill active:bg-critical-fill-hover active:text-critical-on-fill aria-expanded:bg-critical-fill aria-expanded:text-critical-on-fill",
        // The three kinds for a needs-you message, and only there. One solid action per block;
        // the second action is `needs-you-text`.
        "needs-you":
          "on-needs-you bg-needs-you-fill text-needs-you-on-fill hover:bg-needs-you-fill-hover active:bg-needs-you-fill-hover",
        "needs-you-outline": cn("inset-ring inset-ring-message-needs-you-edge", ON_NEEDS_YOU),
        "needs-you-text": ON_NEEDS_YOU,
      },
      size: {
        // M: 32 tall, 12 in (Figma Button Size=M). The default.
        default: cn(LABEL, "hit-area h-control-m px-3 py-1.5"),
        // S: 28 tall, 12 in. For rows and toolbars.
        sm: cn(LABEL, "hit-area h-control-s px-3 py-1"),
        // L: 40 tall, 16 in, control/strong: sheet buttons, stacked full width.
        lg: cn(LABEL_L, "hit-area h-control-l px-4 py-2.5"),
        // Older names, kept working: each is the nearest of the three heights.
        xs: cn(LABEL, "hit-area h-control-s px-3 py-1"),
        // Icon only (Icon Button 99:668): squares of the same heights, a 20px glyph.
        icon: "hit-area size-control-m",
        "icon-xs": "hit-area size-control-s",
        "icon-sm": "hit-area size-control-s",
        "icon-lg": "hit-area size-control-l",
        // A text action inside a line of text ("Sign in again"): no box and no caps of its own, so
        // it sits on the sentence's baseline in its size. Pair with variant="link". Underlined at
        // rest: its colour alone does not separate it from the sentence around it.
        inline: "h-auto gap-1 rounded-sm p-0 align-baseline underline underline-offset-3 text-[length:inherit] leading-[inherit] [&_svg:not([class*='size-'])]:size-[1em]",
      },
      // Fully round (`default`, and `pill`, which says so), or the 6px control radius. A large
      // button takes the next step up, 8 (compoundVariants below).
      shape: {
        default: "",
        pill: "",
        soft: "rounded-sm",
      },
      // Stretch to the container (a sidebar's "Compose").
      block: {
        true: "flex w-full",
        false: "",
      },
      // A long label takes a second line instead of spilling out of the box (a block button in a
      // narrow column: "Approve with Face ID" on a 320px phone). The height then follows the text;
      // with one line it is the size's own (the size's padding and the label's 16px line).
      wrap: {
        true: "h-auto text-center whitespace-normal",
        false: "",
      },
    },
    compoundVariants: [
      { shape: "soft", size: ["lg", "icon-lg"], class: "rounded-md" },
      // One line is never shorter than the size.
      { wrap: true, size: "default", class: "min-h-control-m" },
      { wrap: true, size: ["sm", "xs"], class: "min-h-control-s" },
      { wrap: true, size: "lg", class: "min-h-control-l" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
      block: false,
      wrap: false,
    },
  }
)

/**
 * A button's classes, merged, so a link drawn as a button
 * (`<Link className={buttonVariants({ variant: "secondary" })}>`) gets exactly what Button gets,
 * and a caller's class replaces the variant's instead of landing beside it.
 */
function buttonVariants(props?: Parameters<typeof variants>[0]): string {
  return cn(variants(props))
}

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Something behind the button wants the person (`attention`, `unread`): a mark in its corner, and the words in its name. */
    indicator?: IndicatorProp
    /**
     * The action is running. The button says so (`aria-busy`), stops taking presses, keeps its
     * label and its place in the tab order, and shows a spinner where its icon goes.
     */
    loading?: boolean
    /**
     * Why the button is disabled, shown as a line under it (contract 5.1b #37: "Fix or remove the
     * address in red."). With `disabled`, the button then stays in the tab order (`aria-disabled`)
     * and points at the line with `aria-describedby`, so the reason is read with its name.
     */
    disabledReason?: React.ReactNode
  }

/**
 * Button: a sentence-case label in a round or a soft corner (`shape`). `default` is the screen's one primary action;
 * `secondary` (and `outline`) the ink outline; `ghost` text only; `destructive` the critical fill;
 * the `needs-you*` kinds belong on a needs-you message and nowhere else. Sizes `default` (32), `sm` (28,
 * rows and toolbars) and `lg` (40); `icon*` are squares of those heights and need an `aria-label`.
 * An icon is a child (`<Icon name="add" />`) and draws at 20px. `block` stretches it to its
 * container; `wrap` lets a long label take a second line there instead of leaving the box.
 */
function Button({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  block = false,
  wrap = false,
  loading = false,
  disabled,
  focusableWhenDisabled,
  indicator,
  disabledReason,
  children,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  ...props
}: ButtonProps) {
  const on = indicatorOnControl(indicator, ariaLabel, children)
  const reason = useDisabledReason(disabled && !loading, disabledReason, describedBy)
  const button = (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      aria-label={on?.label ?? ariaLabel}
      aria-busy={loading || undefined}
      aria-describedby={reason.describedBy}
      disabled={disabled || loading}
      // A button that goes busy under the keyboard keeps focus: it is aria-disabled, not removed.
      // So does one disabled with a reason: the reason must be reachable.
      focusableWhenDisabled={focusableWhenDisabled ?? ((loading && !disabled) || reason.active)}
      className={cn(buttonVariants({ variant, size, shape, block, wrap, className: cn(on && "relative", className) }))}
      {...props}
    >
      {loading ? (
        // Decorative here: the button's own aria-busy says it, and its name stays the label.
        <span data-slot="button-spinner" aria-hidden="true" className="inline-flex">
          {/* In place of the icon: 16 beside words, the icon's own 20 when there are none. */}
          <Spinner className={size?.startsWith("icon") ? "size-icon" : undefined} />
        </span>
      ) : null}
      {children}
      {on ? " " : null}
      {on?.mark}
      {on?.words}
    </ButtonPrimitive>
  )
  if (!reason.active) return button
  // The reason sits under the button, left-aligned with it (a `block` button keeps its width).
  return (
    <span data-slot="button-with-reason" className={cn("inline-flex flex-col items-start gap-1", block && "flex w-full items-stretch")}>
      {button}
      {reason.line}
    </span>
  )
}

export { Button, buttonVariants, type ButtonProps }
