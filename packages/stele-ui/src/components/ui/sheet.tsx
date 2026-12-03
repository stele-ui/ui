import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { Dialog as KobalteDialog, useDialogContext } from "@kobalte/core/dialog";
import { X } from "lucide-solid";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Shet Stele UI is a panel that moves from the edge of the screen
 * Kobalte (focal-trip, Escape, substrate), but pushed to the side and stretched
 * I’m going to do content.
 *
 * The Show — A Change to `duration-slow`; at `prefers-reduced-motion` theme
 * leaves only a change in transparency, so the panel just shows up on
 * No, no, no, no, no, no, no, no, no, no, no, no, no.
 *
 * @example
 * ```tsx
 * <Sheet>
 *   <SheetTrigger>Filters</SheetTrigger>
 *   <SheetContent side="right">
 *     <SheetHeader>
 *       <SheetTitle>Filters</SheetTitle>
 *     </SheetHeader>
 *   </SheetContent>
 * </Sheet>
 * ```
 */

export type SheetSide = "top" | "right" | "bottom" | "left";
export type SheetSize = "content" | "half" | "wide";

/** The root of the curtains: the same props as the dialogue `SheetContent`. */
export const Sheet = KobalteDialog;
export type SheetProps = ComponentProps<typeof Sheet>;

/** Portal at `document.body`. */
export const SheetPortal = KobalteDialog.Portal;

/** The blackout under the curtain. */
export function SheetOverlay(props: ComponentProps<typeof KobalteDialog.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Overlay
      data-slot="sheet-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay transition-opacity duration-base starting:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Position, boundary and starting point are dependent on the side.
 */
const sideClasses: Record<SheetSide, string> = {
  right: "inset-y-0 right-0 h-dvh border-l starting:translate-x-full",
  left: "inset-y-0 left-0 h-dvh border-r starting:-translate-x-full",
  top: "inset-x-0 top-0 w-full border-b starting:-translate-y-full",
  bottom: "inset-x-0 bottom-0 w-full border-t starting:translate-y-full",
};

// The percentage is calculated by the axis of motion
// The area available is the same as the one on the selected side.
const horizontalSizes: Record<SheetSize, string> = {
  content: "w-fit min-w-[min(100%,18rem)] max-w-[calc(100vw-3rem)]",
  half: "w-full max-md:border-0 md:w-1/2",
  wide: "w-full max-md:border-0 md:w-4/5",
};

const verticalSizes: Record<SheetSize, string> = {
  content: "h-fit min-h-24 max-h-[calc(100dvh-3rem)]",
  half: "h-dvh max-md:border-0 md:h-[50dvh]",
  wide: "h-dvh max-md:border-0 md:h-[80dvh]",
};

export type SheetContentProps = ComponentProps<typeof KobalteDialog.Content> & {
  /** The side that the panel is leaving with. */
  side?: SheetSide;
  /** Axle-to-axle dimension. `half` and `wide` take the whole screen below `md`. */
  size?: SheetSize;
  /** The cross is in the upper right corner. */
  showCloseButton?: boolean;
};

/** The contents of the curtains with the portal and the substrate. */
export function SheetContent(props: SheetContentProps) {
  const [local, rest] = splitProps(props, ["class", "children", "side", "size", "showCloseButton"]);
  const context = useDialogContext();
  const side = () => local.side ?? "right";
  const size = () => local.size ?? "content";

  return (
    <KobalteDialog.Portal>
      <SheetOverlay />
      <KobalteDialog.Content
        data-slot="sheet-content"
        data-side={side()}
        data-size={size()}
        aria-modal={context.modal() ? "true" : undefined}
        class={cn(
          "fixed z-(--z-overlay) flex flex-col gap-4 overflow-y-auto border-border bg-popover p-4",
          "text-popover-foreground shadow-overlay",
          "transition-transform duration-slow",
          sideClasses[side()],
          (side() === "left" || side() === "right" ? horizontalSizes : verticalSizes)[size()],
          local.class,
        )}
        {...rest}
      >
        {local.children}
        <Show when={local.showCloseButton ?? true}>
          <SheetClose
            aria-label="Close"
            variant="ghost"
            size="icon-sm"
            class="absolute right-2 top-2"
          >
            <X aria-hidden="true" />
          </SheetClose>
        </Show>
      </KobalteDialog.Content>
    </KobalteDialog.Portal>
  );
}

export type SheetTriggerProps = ComponentProps<typeof KobalteDialog.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** The button opening the curtain. */
export function SheetTrigger(props: SheetTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteDialog.Trigger
      data-slot="sheet-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SheetCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Call before closing. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/** The button that closes the curtain. */
export function SheetClose(props: SheetCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = useDialogContext();

  return (
    <button
      data-slot="sheet-close"
      type="button"
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Close" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/** A curtain hat. */
export function SheetHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="sheet-header"
      class={cn("flex flex-col gap-1.5 pr-8 text-left", local.class)}
      {...rest}
    />
  );
}

/** The basement of the curtain: action is pressed to the lower edge. */
export function SheetFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="sheet-footer"
      class={cn("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    />
  );
}

/** The curtain title. */
export function SheetTitle(props: ComponentProps<typeof KobalteDialog.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Title
      data-slot="sheet-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/** Description of the curtain. */
export function SheetDescription(props: ComponentProps<typeof KobalteDialog.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Description
      data-slot="sheet-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
