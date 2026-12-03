import { createContext, splitProps, useContext, type Accessor, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

type Orientation = "horizontal" | "vertical";

type ButtonGroupContextValue = { orientation: Accessor<Orientation> };

const ButtonGroupContext = createContext<ButtonGroupContextValue>();

export const buttonGroupVariants = cva(
  "inline-flex w-fit items-stretch [&>*:hover]:z-10 *:focus-visible:z-10",
  {
    variants: {
      orientation: {
        horizontal:
          "flex-row [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          "flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

export type ButtonGroupProps = Omit<ComponentProps<"div">, "role"> &
  VariantProps<typeof buttonGroupVariants> & {
    class?: string;
  };

/**
 * One-control button stick: common frame without doubling and rounding only
 * On the edges.
 *
 * Inside — Normal `Button`: the group does not impose options on them, but only withdraws
 * The sticker is a negative retreat(`-ml-px` / `-mt-px`) y
 * all children except the first — then the neighbouring framework lies on the other and
 * The stitch is exactly 1px. The roundings are not taken from the “medium“ but from the “R“
 * (`not(:first-child)` / `not(:last-child)`): so rule is not disputed with radius
 * The button itself is independent of the order of classes in the CSS collected.
 *
 * The orientation and focus are raised `z-index`, or the next frame
 * He’s covering the lighting.
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const [local, rest] = splitProps(props, ["class", "orientation"]);

  const orientation = () => local.orientation ?? "horizontal";

  return (
    <ButtonGroupContext.Provider value={{ orientation }}>
      <div
        data-slot="button-group"
        data-orientation={orientation()}
        role="group"
        class={cn(buttonGroupVariants({ orientation: orientation() }), local.class)}
        {...rest}
      />
    </ButtonGroupContext.Provider>
  );
}

export type ButtonGroupSeparatorProps = ComponentProps<"div"> & { class?: string };

/** The narline between the buttons of different groups of meaning. */
export function ButtonGroupSeparator(props: ButtonGroupSeparatorProps) {
  const group = useContext(ButtonGroupContext);
  const [local, rest] = splitProps(props, ["class"]);

  // The divider goes forward: in a row it is vertical, in a column -
  // Horizontal.
  const horizontal = () => group?.orientation() === "vertical";

  return (
    <div
      data-slot="button-group-separator"
      role="separator"
      aria-orientation={horizontal() ? "horizontal" : "vertical"}
      class={cn(
        "shrink-0 self-stretch bg-border",
        horizontal() ? "h-px w-full" : "w-px",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ButtonGroupTextProps = ComponentProps<"div"> & { class?: string };

/** Text sheet inside a series of buttons: “or“, units of measure, meter. */
export function ButtonGroupText(props: ButtonGroupTextProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="button-group-text"
      class={cn(
        // The cap is not clickable and should not look like a button: step `muted`
        // It’s different from the neighbors `bg-card`.
        "inline-flex items-center gap-2 rounded-md border border-border bg-muted px-4",
        "font-sans text-sm text-muted-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        local.class,
      )}
      {...rest}
    />
  );
}
