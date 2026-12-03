import { splitProps, type ComponentProps } from "solid-js";
import { HoverCard as KobalteHoverCard } from "@kobalte/core/hover-card";
import { cn } from "../../lib/cn";

/**
 * HomeCard Stele UI is a top-down guide: avatar, name, description, and a new one,
 * Unlike the reference `Tooltip` He’s keeping the interactor inside, so..
 * Opens with more delay and does not close as long as the italics is inside.
 *
 * @example
 * ```tsx
 * <HoverCard>
 *   <HoverCardTrigger href="/u/rosherh">@rosherh</HoverCardTrigger>
 *   <HoverCardContent>…</HoverCardContent>
 * </HoverCard>
 * ```
 */

export type HoverCardProps = ComponentProps<typeof KobalteHoverCard>;

/** The root of the vault: default delay: 300 ms, 200 ms open. */
export function HoverCard(props: HoverCardProps) {
  const [local, rest] = splitProps(props, ["openDelay", "closeDelay"]);

  return (
    <KobalteHoverCard
      openDelay={local.openDelay ?? 300}
      closeDelay={local.closeDelay ?? 200}
      {...rest}
    />
  );
}

/** Portal at `document.body`. */
export const HoverCardPortal = KobalteHoverCard.Portal;

export type HoverCardTriggerProps = ComponentProps<typeof KobalteHoverCard.Trigger>;

/**
 * Reference to the preveitous, to be defined as a text reference: a reference to the text: a reference to the text of the text
 * is a complement to the transition, not a substitute.
 */
export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteHoverCard.Trigger
      data-slot="hover-card-trigger"
      class={cn(
        "rounded-xs text-sm underline decoration-muted-foreground underline-offset-[3px]",
        "transition-colors duration-fast hover:decoration-foreground",
        "data-expanded:decoration-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type HoverCardContentProps = ComponentProps<typeof KobalteHoverCard.Content>;

/**
 * Prevey contents: card on `bg-popover` With shadow `shadow-popover`.
 *
 * Without a tail-and-tailer-like arrow `tooltip`, `select` and `combobox`: whales have one
 * The shape of the opening surface and the advantage should not look different.
 */
export function HoverCardContent(props: HoverCardContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteHoverCard.Portal>
      <KobalteHoverCard.Content
        data-slot="hover-card-content"
        class={cn(
          "z-(--z-tooltip) w-80 rounded-lg border border-border bg-popover p-4 text-popover-foreground",
          "shadow-popover outline-none",
          "transition-opacity duration-fast starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobalteHoverCard.Content>
    </KobalteHoverCard.Portal>
  );
}
