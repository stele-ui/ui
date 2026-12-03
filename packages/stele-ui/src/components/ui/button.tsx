import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Options for buttons: Exported separately to be pinned on
 * `<a>` or for the router component: `class={buttonVariants({ variant: "primary" })}`.
 */
export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap",
    "rounded-md border font-sans text-sm font-bold tracking-[0.01em]",
    "transition-colors duration-base ease-out outline-none select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
    // Icons inside the button: 16px default, size can be reset by class.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Inverted monochrome button is the main action on the screen. */
        primary: "border-primary bg-primary text-primary-foreground hover:opacity-85 active:opacity-75",
        /** default button: a card with a hailine border. */
        outline:
          "border-border bg-card text-foreground hover:border-border-hover hover:bg-tag active:bg-accent",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-accent",
        ghost:
          "border-transparent bg-transparent text-muted-foreground hover:bg-tag hover:text-foreground",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:opacity-85 active:opacity-75",
        /** Text button reference. */
        link: "h-auto border-transparent bg-transparent p-0 text-foreground underline decoration-muted-foreground underline-offset-[3px] hover:decoration-foreground",
      },
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-4",
        lg: "h-control-lg px-5",
        /**
         * The square button is just under the icon `md`, not with
         * `size-icon-btn` (32px): The icon button is in the same row as the s
         * It’s normal, and the row has to be the same height.
         */
        icon: "size-control-md p-0",
        "icon-sm": "size-control-sm p-0",
        "icon-lg": "size-control-lg p-0",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Additional button classes (transmitted by the last argument in `cn`). */
    class?: string;
  };

/**
 * The Stele UI button: 36px default height, 4px radius, Inter 14px/70.
 *
 * @example
 * ```tsx
 * <Button variant="primary" size="md" onClick={save}>
 *   <Save /> Save
 * </Button>
 * ```
 */
export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "type"]);

  return (
    <button
      data-slot="button"
      type={local.type ?? "button"}
      class={cn(buttonVariants({ variant: local.variant, size: local.size }), local.class)}
      {...rest}
    />
  );
}
