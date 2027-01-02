// Generated from shadcn/ui (MIT) by the shadcn-material transform (base: Base UI, style: nova). See README → Regenerating components.
// Edit freely — this is owned source, like any shadcn component.
// Promoted from: snds/mailbird · PR snds/unicron#2 · DSA 17b338c6dfd5 (DialogActions / DialogAction); none (DialogTitle's Back-button layout, hand-raised)
// Promoted from: snds/mailbird · PR snds/unicron#14 · DSA none (DialogContent size and scrolling: ~20 width overrides, hand-raised in Mailbird ADR-0059)
// Promoted from: Seeded in snds/unicron (2026-11 design direction, drawn dialogs on the app pages: Lockdown D05 and D09, Vale D02 and D08; sizes by name from the cross-app decisions §14; no app PR, no DSA record)
"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "../../lib/utils"
import { useFocusFirstControl } from "../../lib/focus"

import { Button } from "./button"
import { DIALOG_EDGE_TO_EDGE, DIALOG_SIZES, DIALOG_WIDTH, dialogSizeName, useFittedSize, type DialogSize } from "./dialog-size"
import { Icon, type IconName } from "../icon"

function Dialog({
  closeOnOutsideClick = true,
  disablePointerDismissal,
  ...props
}: DialogPrimitive.Root.Props & {
  /**
   * Close when someone clicks or taps outside the dialog: on the backdrop, or anywhere else when
   * there is none. On by default. Turn it off where a stray click would lose something: a form
   * with unsaved work. Escape and the close button still close it, so give such a dialog a
   * visible Cancel. Base UI's `disablePointerDismissal`, if passed, wins.
   */
  closeOnOutsideClick?: boolean
}) {
  return (
    <DialogPrimitive.Root
      data-slot="dialog"
      disablePointerDismissal={disablePointerDismissal ?? !closeOnOutsideClick}
      {...props}
    />
  )
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

/** The dim behind a dialog: --surface-scrim at --c-scrim-dialog (60% on graphite, the role's own 64% on stone). Never opaque, never blurred. */
function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn("motion-fade scrim-dialog fixed inset-0 isolate z-50", className)}
      {...props}
    />
  )
}

// The sizes by name, and the rule that makes a size `full` when the space is too narrow for it,
// live in ./dialog-size (shared with the security review frame).
export { dialogSizeName, type DialogLegacySize, type DialogSize, type DialogSizeName } from "./dialog-size"

/** What DialogContent tells its parts: the header keeps clear of the close button only when there is one. */
const DialogContentContext = React.createContext<{ showCloseButton: boolean }>({ showCloseButton: false })

function DialogContent({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  beforeContent,
  container,
  size = "form",
  initialFocus,
  notice,
  ref,
  ...props
}: DialogPrimitive.Popup.Props & {
  /** The close button at the top right: a ghost icon button with the `close` glyph. On by default. */
  showCloseButton?: boolean
  /** The close button's accessible name and tooltip. */
  closeLabel?: string
  /** Its width, by name (DIALOG_SIZES): a share of the window between a floor and a cap. `form` (44%) by default. */
  size?: DialogSize
  /**
   * Rendered in the portal between the backdrop and the popup, so it paints above the
   * backdrop and below the popup. A desktop app puts its window drag strip here
   * (`data-tauri-drag-region`) so the window still moves while the dialog is open. A press
   * on it does not dismiss the dialog: only a press on the backdrop does.
   */
  beforeContent?: React.ReactNode
  /** Where the portal goes: `<body>` by default. A shadow root or an extension's own frame passes its own. */
  container?: DialogPrimitive.Portal.Props["container"]
  /**
   * A line across the top of the dialog, above its header, that does not scroll: the compact
   * needs-you line (`<NeedsYou size="compact" />`) when something with a time limit arrives while
   * the dialog is open (Lockdown LA8, contract 5.1c C19). The close button moves down under it.
   */
  notice?: React.ReactNode
}) {
  const asked = dialogSizeName(size)
  const [popup, setPopup] = React.useState<HTMLElement | null>(null)
  const name = useFittedSize(asked, popup, container)
  const popupRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      setPopup(node)
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )
  const context = React.useMemo(() => ({ showCloseButton }), [showCloseButton])
  const scroll = React.useRef<HTMLDivElement>(null)
  const focusFirst = useFocusFirstControl(scroll, "dialog-content")
  return (
    <DialogPortal container={container}>
      <DialogOverlay />
      {beforeContent}
      <DialogPrimitive.Popup
        ref={popupRef}
        data-slot="dialog-content"
        data-size={name}
        // The size it was asked for, when the space is too narrow for it and it draws `full` instead.
        data-size-asked={name === asked ? undefined : asked}
        initialFocus={initialFocus ?? focusFirst}
        className={cn(
          // 2.0 Dialog (Figma 76:139): the popover surface under the dialog's edge shadow, 12px
          // corners, no blur. Centred in the area below --c-dialog-titlebar-inset (0px by default),
          // so an app's title bar strip never overlaps it, and on the frame's content rather than the
          // window (overlay-center-x: the AppFrame says how far its content sits off centre).
          "surface-dialog text-text-body type-body fixed top-[calc(50%+var(--c-dialog-titlebar-inset)/2)] left-1/2 z-50 flex overlay-center-x -translate-y-1/2 flex-col overflow-hidden rounded-lg outline-none",
          // A percentage of a fixed box is of the screen it is fixed to (or a host's frame), and unlike
          // 100dvh it never runs past a home-screen app's real height.
          "max-h-[calc(100%-2*var(--dialog-edge)-var(--c-dialog-titlebar-inset))]",
          // The window sets the width: the size's share of it, between its floor and its cap.
          DIALOG_WIDTH,
          // Fades in place: no zoom, no slide. 200ms in, 120ms out, as a transition (motion-fade).
          "motion-fade",
          DIALOG_SIZES[name],
          name !== asked && DIALOG_EDGE_TO_EDGE,
          className
        )}
        {...props}
      >
        {notice ? (
          <div data-slot="dialog-notice" className="flex shrink-0 flex-col">
            {notice}
          </div>
        ) : null}
        <DialogContentContext.Provider value={context}>
          {/* The content scrolls here, inside the rule, so nothing that scrolls covers the edge. */}
          <div
            ref={scroll}
            data-slot="dialog-scroll"
            // 24 at the sides, 20 above, below and between the parts. The header and footer reach
            // out to the edges to draw their rules (Figma: header, body and footer bands).
            // With a DialogBody, the body is what scrolls and this box only takes over when the
            // window is too short for the header, the footer and a line of the body. Either way
            // its bottom fade stays off a footer.
            // A form around the body draws no box (`contents`), so its parts lay out as if they were
            // right inside. Its own padding, gap and background do nothing. A hidden form stays hidden.
            className="flex min-h-0 flex-1 flex-col gap-(--c-dialog-padding-top) overflow-y-auto overscroll-contain fade-y has-[>[data-slot=dialog-footer]]:[--fade-y-end:0px] has-[>[data-sticky]]:[--fade-y-end:0px] has-[>form>[data-slot=dialog-footer]]:[--fade-y-end:0px] [&>form:not([hidden]):has(>[data-slot=dialog-body])]:contents px-(--c-dialog-padding) py-(--c-dialog-padding-top)"
          >
            {children}
          </div>
        </DialogContentContext.Provider>
        {/* The 1px rule, drawn over the content so a sticky footer or a full-bleed child never covers it. */}
        <span aria-hidden data-slot="dialog-rule" className="rule-box pointer-events-none absolute inset-0 rounded-lg" />
        {showCloseButton && (
          // Last in the tab order, so focus starts in the content. Its box is the header's first lines (the
          // overline when there is one, and the title's first line), so it is centred on them, and in the
          // header's band when that is all it holds. The glyph, not the button's box, meets the padding.
          <span
            data-slot="dialog-close-anchor"
            className={cn(
              "absolute right-4.5 flex h-(--type-title-leading) items-center",
              "in-[[data-slot=dialog-content]:has([data-slot=dialog-overline])]:h-[calc(var(--type-overline-leading)+var(--type-title-leading)+--spacing(1))]",
              notice ? "top-[calc(var(--size-control)+var(--spacing)*5)]" : "top-5"
            )}
          >
            <DialogPrimitive.Close data-slot="dialog-close" render={<Button variant="ghost" size="icon" aria-label={closeLabel} />}>
              <Icon name="close" />
            </DialogPrimitive.Close>
          </span>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

/**
 * The top of a dialog: a `DialogOverline` (what the thing is), a `DialogTitle` in the lead role,
 * and an optional `DialogDescription`. It keeps clear of the close button.
 */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { showCloseButton } = React.useContext(DialogContentContext)
  return (
    <div
      data-slot="dialog-header"
      data-close={showCloseButton ? "" : undefined}
      // A band of its own: 20 over the title and 20 under it, then a rule edge to edge.
      className={cn("rule-b -mx-(--c-dialog-padding) flex min-w-0 shrink-0 flex-col gap-1 px-(--c-dialog-padding) pb-5", showCloseButton && "pr-[calc(var(--c-dialog-padding)+--spacing(12))]", className)}
      {...props}
    />
  )
}

/** The overline above a dialog's title: the thing it is about (`NEW LOGIN · PERSONAL VAULT`). */
function DialogOverline({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="dialog-overline" className={cn("type-overline text-text-label", className)} {...props} />
}

/**
 * What the dialog holds, between its header and its footer: fields, rows, a sentence. A dialog never
 * leaves its window (Sean, 2026-12-31): when it runs out of height the body scrolls, and the header
 * and the footer stay put. That needs the body right inside DialogContent, or right inside a
 * `<form>` that is; in any other wrapper of the app's own the whole content scrolls instead.
 */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "flex min-w-0 flex-col gap-4",
        // The scroller, as SheetBody is. It reaches out over the padding and the gaps to the edges
        // and the two rules, so nothing is cut short of them and a field's focus ring is not
        // clipped. At least one 24px line stays in view between the paddings.
        "[:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:-mx-(--c-dialog-padding) [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:-my-(--c-dialog-padding-top) [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:px-(--c-dialog-padding) [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:py-(--c-dialog-padding-top)",
        "[:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:min-h-[calc(2*var(--c-dialog-padding-top)+--spacing(6))] [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:flex-auto [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:overflow-y-auto [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:overscroll-contain [:is([data-slot=dialog-scroll],[data-slot=dialog-scroll]>form)>&]:fade-y",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  sticky = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
  /**
   * Keep the footer pinned to the bottom of the dialog while its content scrolls, so the actions
   * never scroll out of view. A footer beside a `DialogBody` stays put without it; this is for a
   * dialog with no body, or one in a wrapper of the app's own other than a `<form>`. Off by
   * default. The footer is then opaque, reaches the dialog's edges, and a hairline above it shows
   * that the content runs on under it.
   */
  sticky?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      data-sticky={sticky || undefined}
      className={cn(
        // A band of its own (Figma 76:139): a rule edge to edge, then the actions at the right, the
        // one primary last, 12 apart, 16 above and below. It takes the dialog's bottom padding.
        "rule-t -mx-(--c-dialog-padding) -mb-(--c-dialog-padding-top) flex shrink-0 flex-wrap items-start justify-end gap-3 px-(--c-dialog-padding) py-4",
        // Pinned to the bottom while the content scrolls under it.
        sticky && "bg-surface-popover sticky -bottom-(--c-dialog-padding-top) z-10",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="secondary" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      // A leading Back button sits inline with the title (a dialog with steps).
      className={cn("type-title text-text-body break-words has-[>[data-slot=button]]:flex has-[>[data-slot=button]]:items-center has-[>[data-slot=button]]:gap-2", className)}
      {...props}
    />
  )
}

/**
 * The sentence that describes the dialog to assistive tech. `size="caption"` (the default) is the
 * note Figma draws under a review's rows (Lockdown Desktop / 09: caption role, 13/20, secondary
 * ink). `size="body"` is for a question whose sentence is its whole content, as `ConfirmDialog`
 * and `AdaptiveDialog`'s `description` draw it.
 */
function DialogDescription({
  className,
  size = "caption",
  ...props
}: DialogPrimitive.Description.Props & { size?: "caption" | "body" }) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      data-size={size}
      className={cn(
        size === "body" ? "type-body" : "type-caption",
        "max-w-(--c-dialog-text-max-width) text-text-secondary *:[a]:hover:text-text-body *:[a]:underline *:[a]:underline-offset-3",
        className
      )}
      {...props}
    />
  )
}

/**
 * A dialog's actions as one row at the right, the same at every width: each keeps its words, so
 * nothing rides on an icon alone. `DialogFooter` under another name.
 */
function DialogActions({ className, ...props }: React.ComponentProps<typeof DialogFooter>) {
  return <DialogFooter className={className} {...props} />
}

type DialogActionKind = "confirm" | "cancel" | "destructive"
const ACTION: Record<DialogActionKind, { variant: "default" | "secondary" | "ghost-destructive"; lead?: boolean }> = {
  // The one primary of the layer.
  confirm: { variant: "default" },
  // The ink outline.
  cancel: { variant: "secondary" },
  // A destructive side action (report, remove), apart from the others at the start of the row.
  destructive: { variant: "ghost-destructive", lead: true },
}

/**
 * One action in `DialogActions`. `kind` sets its look; `icon` adds a 16px glyph before its words.
 * The words always show.
 */
function DialogAction({
  kind = "confirm",
  icon,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { kind?: DialogActionKind; icon?: IconName }) {
  const a = ACTION[kind]
  return (
    <Button data-kind={kind} variant={a.variant} className={cn(a.lead && "mr-auto", className)} {...props}>
      {icon ? <Icon name={icon} size="sm" /> : null}
      {children}
    </Button>
  )
}

export {
  Dialog,
  DialogAction,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogOverline,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
