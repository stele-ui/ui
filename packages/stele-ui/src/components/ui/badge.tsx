import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Clads options: Exported separately, just like `buttonVariants`:
 * The status cap may sometimes need to be pinned on a link or an element of the list.
 */
export const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap",
    "rounded-xs border px-2 py-0.5 font-sans text-sm font-semibold",
    "transition-colors duration-fast ease-out",
    // The icon inside the cap is 16px, and the size is re-defined by class.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Inverted cap: black on white. */
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-card text-foreground",
        /* Status options: the fill is the same gray step as the card,
           And the text of the cap and its boundary makes sense
           The only thing that makes sense. */
        success: "border-success/40 bg-success/10 text-success",
        warning: "border-warning/40 bg-warning/10 text-warning",
        destructive: "border-destructive/40 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    class?: string;
  };

/**
 * Stele UI: radius 2px, Inter 14px/600, height 26px.
 *
 * @example
 * ```tsx
 * <Badge variant="success">Published</Badge>
 * ```
 */
export function Badge(props: BadgeProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <span
      data-slot="badge"
      class={cn(badgeVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}
