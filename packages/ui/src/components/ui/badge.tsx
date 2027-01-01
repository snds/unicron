// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: Seeded in snds/unicron (2026-11 design direction; status words on the Synapse and Warpcore frames, no Figma component; no app PR, no DSA record)
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

/** What a badge says about its subject. The word carries it; the tone only backs it up. */
export type BadgeTone = "neutral" | "live" | "needs-you" | "critical" | "warning" | "success"

/** The names from before 1.0. Each draws as a tone. */
export type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "ghost" | "link"

const TONE_OF_VARIANT: Record<BadgeVariant, BadgeTone> = {
  default: "neutral",
  secondary: "neutral",
  outline: "neutral",
  ghost: "neutral",
  link: "neutral",
  destructive: "critical",
}

const tones = cva(
  // A mono caps word in a 20px box on the 2px control radius. Edges are inset, so they add no size.
  // Focus (a badge drawn as a link) is the stylesheet's one ring; nothing here resets it.
  "group/badge type-overline inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-lg px-1.5 whitespace-nowrap transition-[color,background-color,box-shadow] [a]:underline-offset-2 [a]:hover:underline [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      tone: {
        // A plain fact ("Stale", "No triggers"): label ink in a hairline box.
        neutral: "rule-box text-muted-foreground",
        // Live or agent activity ("Running"): the blue.
        live: "bg-message-info text-message-info-ink inset-ring inset-ring-message-info-edge",
        // Waits on the person: the purple. Every colored tone is soft: step 3 behind, 6 for the edge, 12 for the word.
        "needs-you": "on-needs-you bg-message-needs-you text-message-needs-you-ink inset-ring inset-ring-message-needs-you-edge",
        // An error ("Failed", "Clash"): the critical banner at badge size.
        critical: "bg-message-critical text-message-critical-ink inset-ring inset-ring-message-critical-edge",
        // Worth a look, not an error.
        warning: "bg-message-warning text-message-warning-ink inset-ring inset-ring-message-warning-edge",
        // Finished well ("Passing").
        success: "bg-message-success text-message-success-ink inset-ring inset-ring-message-success-edge",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
)

type BadgeVariantProps = {
  /** What it says about its subject. Default `neutral`. */
  tone?: BadgeTone | null
  /** @deprecated Use `tone`. Kept so older call sites still draw: each name maps to a tone. */
  variant?: BadgeVariant | null
}

function toneOf({ tone, variant }: BadgeVariantProps): BadgeTone {
  return tone ?? (variant ? TONE_OF_VARIANT[variant] : "neutral")
}

/** A badge's classes, for something that is drawn as one (a link). `tone` wins over a legacy `variant`. */
function badgeVariants(props?: BadgeVariantProps & { className?: string }): string {
  return cn(tones({ tone: toneOf(props ?? {}) }), props?.className)
}

/**
 * Badge: one or two status words with a tone, in the overline ("Running", "Stale", "Clash"). Type the
 * word in sentence case; the type role sets the capitals. The tone never carries the meaning by
 * itself: the word does. A screen has at most one needs-you mark.
 */
function Badge({
  className,
  tone,
  variant,
  render,
  ...props
}: useRender.ComponentProps<"span"> & BadgeVariantProps) {
  const resolved = toneOf({ tone, variant })
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: badgeVariants({ tone: resolved, className }),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      tone: resolved,
    },
  })
}

export { Badge, badgeVariants }
