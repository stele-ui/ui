import { createSignal, splitProps, type ComponentProps } from "solid-js";
import { ToggleButton } from "@kobalte/core/toggle-button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Options for a switch button. Exported to `ToggleGroupItem`
 * (and their buttons) looked exactly like a single one `Toggle`.
 *
 * Active state is held on two channels at once: `accent` and frame
 * `ring`. One fill is not enough — `hover:bg-tag` and `data-pressed:bg-accent` in
 * This palette indicates the same gray step(`--tag-bg` ===
 * `--accent`), The current system is not designed to distinguish between the two modes (i.e. the one with the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the control of the
 */
export const toggleVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border",
    "font-sans text-sm font-medium transition-colors duration-base ease-out select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Transparent button: Lives in tool panels and tulbars. */
        default:
          "border-transparent bg-transparent text-muted-foreground hover:bg-tag hover:text-foreground data-pressed:border-ring data-pressed:bg-accent data-pressed:text-accent-foreground",
        /** Box button: when the switch is separate from the other switch. */
        outline:
          "border-border bg-card text-foreground hover:border-border-hover hover:bg-tag data-pressed:border-ring data-pressed:bg-accent data-pressed:text-accent-foreground",
      },
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-4",
        lg: "h-control-lg px-5",
        /** Square switch under icon only: 36×36 as `md`. */
        icon: "size-control-md p-0",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export type ToggleProps = Omit<ComponentProps<"button">, "onChange"> &
  VariantProps<typeof toggleVariants> & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onChange?: (pressed: boolean) => void;
    class?: string;
  };

/**
 * Switch button: Includes mode (fat, grid, filter).
 *
 * It’s also a native condition `aria-pressed`/`data-pressed` from Kobalte, and
 * normalized `data-state` (`on`/`off`) — It is written in styles and tests.
 */
export function Toggle(props: ToggleProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "size",
    "pressed",
    "defaultPressed",
    "onChange",
  ]);

  const [pressed, setPressed] = createSignal(local.defaultPressed ?? false);
  const isPressed = () => (local.pressed !== undefined ? local.pressed : pressed());

  return (
    <ToggleButton
      data-slot="toggle"
      data-state={isPressed() ? "on" : "off"}
      pressed={local.pressed}
      defaultPressed={local.defaultPressed}
      onChange={(value) => {
        if (local.pressed === undefined) setPressed(value);
        local.onChange?.(value);
      }}
      class={cn(toggleVariants({ variant: local.variant, size: local.size }), local.class)}
      {...rest}
    />
  );
}
