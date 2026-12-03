import { splitProps, type ComponentProps } from "solid-js";
import { Separator as KobalteSeparator } from "@kobalte/core/separator";
import { cn } from "../../lib/cn";

export type SeparatorProps = ComponentProps<"div"> & {
  /** `horizontal` - a line between blocks, `vertical` - the divider inside the line. */
  orientation?: "horizontal" | "vertical";
  /** Decorative separation is hidden from the screenriders (in the case of the original Screenrider(`role="none"`). */
  decorative?: boolean;
};

/**
 * The default is the default point: `role="separator"` and
 * `aria-orientation="vertical"` for vertical as required by ARIA.
 *
 * Draw `div`, not `hr`: `hr` in the dark topic and inside the flex string
 * He’s different in different browsers, and we need a predictable one
 * 1px-boarder on the current `--border`.
 *
 * @example
 * ```tsx
 * <Separator />
 * <Separator orientation="vertical" class="h-4" />
 * ```
 */
export function Separator(props: SeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "orientation", "decorative"]);

  return (
    <KobalteSeparator
      as="div"
      data-slot="separator"
      orientation={local.orientation ?? "horizontal"}
      // Kobalte puts roll="separator" Just for not--`hr`, so we ask
      // The semantics are the same for both orientations.
      role={local.decorative ? "none" : "separator"}
      aria-orientation={local.decorative ? undefined : local.orientation === "vertical" ? "vertical" : undefined}
      class={cn(
        "shrink-0 border-border bg-border",
        local.orientation === "vertical" ? "h-full w-px self-stretch" : "h-px w-full",
        local.class,
      )}
      {...rest}
    />
  );
}
