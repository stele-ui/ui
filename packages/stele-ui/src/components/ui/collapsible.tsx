import { splitProps, type ComponentProps } from "solid-js";
import { Collapsible as KobalteCollapsible } from "@kobalte/core/collapsible";
import { cn } from "../../lib/cn";

/**
 * The opening block
 * `aria-expanded` and `aria-controls` (last one is open block only),
 * contents - a normal element with `id`, The trigger that’s referring to.
 *
 * `role="region"` on the content of Kobalte does not, unlike
 * `AccordionContent`This is a marked difference between the two components:
 * The accordion section is declared a reference, the single block is a reference unit
 * No, and only a trigger gives him a name.
 *
 * @example
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger>Details</CollapsibleTrigger>
 *   <CollapsibleContent>A text that was hidden.</CollapsibleContent>
 * </Collapsible>
 * ```
 */
export type CollapsibleProps = ComponentProps<typeof KobalteCollapsible>;
export type CollapsibleTriggerProps = ComponentProps<typeof KobalteCollapsible.Trigger>;
export type CollapsibleContentProps = ComponentProps<typeof KobalteCollapsible.Content>;

export function Collapsible(props: CollapsibleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteCollapsible
      data-slot="collapsible"
      class={cn("flex w-full flex-col", local.class)}
      {...rest}
    />
  );
}

/** The switch button `<button>` - works with keyboards and uniforms. */
export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteCollapsible.Trigger
      data-slot="collapsible-trigger"
      class={cn(
        "inline-flex items-center justify-between gap-2 rounded-xs px-3 py-2 text-start",
        "font-sans text-sm font-bold tracking-[0.01em] text-foreground",
        "transition-colors duration-base ease-out hover:bg-accent",
        "disabled:pointer-events-none disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Content: Height is captured by transition from `0` to the calculated Kobalte
 * height (`--kb-collapsible-content-height`); c) in the case of a vehicle with a vehicle or a vehicle or a vehicle or a vehicle or a vehicle or a vehicle or a vehicle or a vehicle or unit or unit of equipment; `prefers-reduced-motion`
 * The base layer is shutting down the transition, and the block just shows up.
 */
export function CollapsibleContent(props: CollapsibleContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteCollapsible.Content
      data-slot="collapsible-content"
      class={cn(
        "overflow-hidden text-sm text-muted-foreground",
        "transition-[height] duration-base ease-out",
        "data-[state=closed]:h-0 data-[state=open]:h-(--kb-collapsible-content-height)",
        local.class,
      )}
      {...rest}
    />
  );
}
