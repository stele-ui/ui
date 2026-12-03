import { splitProps, type ComponentProps } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { Tooltip as KobalteTooltip } from "@kobalte/core/tooltip";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Tooltip Stele UI is a short signature to an element. It is delayed by
 * and focus, the focus does not intercept or hold: the clue is not
 * should interfere with keyboard work.
 *
 * Delays are set to root and redefined by props `openDelay` /
 * `closeDelay`.
 *
 * @example
 * ```tsx
 * <Tooltip>
 *   <TooltipTrigger aria-label="Save">…</TooltipTrigger>
 *   <TooltipContent>Save)</TooltipContent>
 * </Tooltip>
 * ```
 */

export type TooltipProps = ComponentProps<typeof KobalteTooltip>;

/** The root of the clue. The default delay: 200 ms, 100 ms. */
export function Tooltip(props: TooltipProps) {
  const [local, rest] = splitProps(props, ["openDelay", "closeDelay"]);

  return (
    <KobalteTooltip
      openDelay={local.openDelay ?? 200}
      closeDelay={local.closeDelay ?? 100}
      {...rest}
    />
  );
}

/** Portal at `document.body`. */
export const TooltipPortal = KobalteTooltip.Portal;

export type TooltipTriggerProps = ComponentProps<typeof KobalteTooltip.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/**
 * The element to which the clue is attached
 * `aria-label`: the clue does not replace the available name.
 */
export function TooltipTrigger(props: TooltipTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteTooltip.Trigger
      data-slot="tooltip-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

export type TooltipContentProps = ComponentProps<typeof KobalteTooltip.Content>;

/**
 * The contents of the clue: the role `tooltip` and communications `aria-describedby` - from Kobalte.
 *
 * No Hidden Arrow intentionally: the surface of a library is a square panel with
 * HARLINE-LINE LIKE THE HAIRLINE `select` and `combobox`The arrow would require a second
 * And it would be a sloppy frame and it would be out of the rest of the layers.
 */
export function TooltipContent(props: TooltipContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteTooltip.Portal>
      <KobalteTooltip.Content
        data-slot="tooltip-content"
        class={cn(
          "z-(--z-tooltip) w-fit max-w-72 rounded-md border border-border bg-popover px-3 py-1.5 text-sm",
          "text-popover-foreground shadow-popover",
          "transition-opacity duration-fast starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobalteTooltip.Content>
    </KobalteTooltip.Portal>
  );
}
