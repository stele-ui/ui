import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Type of label: `separator` - visual flow line, `note` - normal line
 * The meaning is different, so the role in marking varies.
 */
export const markerVariants = cva("flex w-full items-center gap-3", {
  variants: {
    variant: {
      separator: "py-1",
      note: "text-sm text-muted-foreground",
    },
  },
  defaultVariants: { variant: "separator" },
});

export type MarkerProps = ComponentProps<"div"> &
  VariantProps<typeof markerVariants> & {
    /** Icon before signature: tool step, model switching. */
    icon?: JSX.Element;
    /**
     * The name of the divider is available `role="separator"` not inserted
     * is read out, so the signature is duplicated clearly — or from
     * Text children.
     */
    label?: string;
    class?: string;
  };

/**
 * Sub-set label inside message stream: “The dialogue started“, “The model“
 * Reset, tool step.
 *
 * `variant="separator"` Sets `role="separator"` And draw a hairline on the sides,
 * for pure navigation markings. `variant="note"` leaves the normal text:
 * He reads the screenwriter, and he makes sense, not just sharing the tape.
 *
 * @example
 * ```tsx
 * <Marker icon={<Sparkles />} label="Commencement of dialogue">Commencement of dialogue</Marker>
 * ```
 */
export function Marker(props: MarkerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "icon", "label", "children"]);
  const variant = () => local.variant ?? "separator";
  const isSeparator = () => variant() === "separator";
  const accessibleLabel = () =>
    local.label ?? (typeof local.children === "string" ? local.children : undefined);

  return (
    <div
      data-slot="marker"
      data-variant={variant()}
      role={isSeparator() ? "separator" : undefined}
      aria-orientation={isSeparator() ? "horizontal" : undefined}
      aria-label={isSeparator() ? accessibleLabel() : undefined}
      class={cn(markerVariants({ variant: variant() }), local.class)}
      {...rest}
    >
      <Show when={isSeparator()}>
        <span class="hairline flex-1" aria-hidden="true" />
      </Show>

      <span
        data-slot="marker-label"
        class={cn(
          "flex items-center gap-2",
          isSeparator() ? "label-mono whitespace-nowrap" : "text-center",
        )}
      >
        <Show when={local.icon}>
          <span data-slot="marker-icon" aria-hidden="true" class="[&_svg]:size-4">
            {local.icon}
          </span>
        </Show>
        {local.children}
      </span>

      <Show when={isSeparator()}>
        <span class="hairline flex-1" aria-hidden="true" />
      </Show>
    </div>
  );
}
