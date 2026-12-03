import { splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { Popover as KobaltePopover, usePopoverContext } from "@kobalte/core/popover";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Popover Stele UI is a panel tied to an anchor
 * Nemodical: page remains available, focus does not lock, but clicks pass
 * and `Escape` The panel is closed.
 *
 * Positioning lives on the roots (in the case of the stratum(`placement`, `gutter`, `flip`, `sameWidth`) —
 * These are Kobalte Popper’s pills, not the contents.
 *
 * @example
 * ```tsx
 * <Popover placement="bottom-start">
 *   <PopoverTrigger>Settings</PopoverTrigger>
 *   <PopoverContent>…</PopoverContent>
 * </Popover>
 * ```
 */

/** The root of the truth: `open`, `defaultOpen`, `onOpenChange`, `placement`, `gutter`. */
export const Popover = KobaltePopover;
export type PopoverProps = ComponentProps<typeof Popover>;

/** Additional anchor: The panel can be tied to another node rather than a trigger. */
export const PopoverAnchor = KobaltePopover.Anchor;

/** Portal at `document.body`. */
export const PopoverPortal = KobaltePopover.Portal;

export type PopoverTriggerProps = ComponentProps<typeof KobaltePopover.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** A button opening the door. */
export function PopoverTrigger(props: PopoverTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobaltePopover.Trigger
      data-slot="popover-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type PopoverContentProps = ComponentProps<typeof KobaltePopover.Content>;

/** The contents of the post-mortem with the portal. */
export function PopoverContent(props: PopoverContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobaltePopover.Portal>
      <KobaltePopover.Content
        data-slot="popover-content"
        class={cn(
          "z-(--z-popover) w-72 rounded-lg border border-border bg-popover p-4 text-popover-foreground",
          "shadow-popover outline-none",
          // The unmodified layer: appearance only transparency, no change.
          "transition-opacity duration-fast starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobaltePopover.Content>
    </KobaltePopover.Portal>
  );
}

export type PopoverCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Call before closing. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/** A button that closes the surface: a clear exit for forms inside the panel. */
export function PopoverClose(props: PopoverCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = usePopoverContext();

  return (
    <button
      data-slot="popover-close"
      type="button"
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Close" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "sm" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * The cap is a single block title and description
 * And the title goes with the contents -- the retreats between the hat and the panel body
 * are set in one place, not selected by class on each element.
 */
export function PopoverHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="popover-header" class={cn("flex flex-col gap-1 text-sm", local.class)} {...rest} />
  );
}

/** The title is a pointless panel hat. */
export function PopoverTitle(props: ComponentProps<typeof KobaltePopover.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobaltePopover.Title
      data-slot="popover-title"
      class={cn("text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

/** Description under the heading. */
export function PopoverDescription(props: ComponentProps<typeof KobaltePopover.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobaltePopover.Description
      data-slot="popover-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
