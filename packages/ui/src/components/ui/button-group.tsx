// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: Seeded in snds/unicron (2026-11 design direction: joined outlined buttons share one 1px edge; no app PR, no DSA record)
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

import { Separator } from "./separator"

// Joined: the inner corners square off. An edge is drawn inside its box (an inset ring or rule), so
// two outlined buttons side by side would show a 2px seam. Each part after the first draws no edge
// on the side it shares with the one before (join-l in a row, join-t in a column), which leaves the
// one 1px line between them. Nothing overlaps, so the group is exactly as tall and as wide as its
// parts: two 32px buttons in a column are 64, on the 4px grid (they were 63 while each part stepped
// back 1px over the one before). A part that is focused, open or invalid keeps its whole edge.
// A focused part comes forward, so its ring is never under its neighbour. A separator stands
// between two parts on its own 1px, and the part after it keeps its own edge.
// The outer ends are round, or the soft corner when the button there is `shape="soft"`.
// (The selector is written out in each class: Tailwind reads class names from the source as text.)
const buttonGroupVariants = cva(
  "has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-full flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-full! [&>[data-slot][data-shape=soft]:not(:has(~[data-slot]))]:rounded-r-sm! [&>[data-slot][data-shape=soft][data-size$=lg]:not(:has(~[data-slot]))]:rounded-r-md! *:data-slot:rounded-r-none [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]:not([data-slot=button-group-separator])+[data-slot]:not([data-slot=button-group-separator],:focus,:focus-within,[aria-invalid=true],[data-popup-open],:has([aria-invalid=true]))]:join-l",
        vertical:
          "[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-full! [&>[data-slot][data-shape=soft]:not(:has(~[data-slot]))]:rounded-b-sm! [&>[data-slot][data-shape=soft][data-size$=lg]:not(:has(~[data-slot]))]:rounded-b-md! flex-col *:data-slot:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]:not([data-slot=button-group-separator])+[data-slot]:not([data-slot=button-group-separator],:focus,:focus-within,[aria-invalid=true],[data-popup-open],:has([aria-invalid=true]))]:join-t",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "type-overline flex items-center gap-2 rounded-lg bg-surface-raised px-3 text-muted-foreground rule-box [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  })
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-line-rule data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
