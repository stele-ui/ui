import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";
import { mergeDescribedBy, useField } from "./field";

export const inputGroupVariants = cva(
  [
    "flex h-control-md w-full min-w-0 items-center rounded-md border border-input bg-card",
    "font-sans text-sm text-foreground transition-colors duration-base ease-out",
    "hover:border-border-hover",
    // The focus and error are the overall frame: the ring and the color are in the group, not in the group
    // The field is embedded, otherwise the controls would look like two.
    "has-[input:focus-visible]:border-ring",
    "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
    // The error comes from the group itself(`invalid`), The main reason for this is that the anti-tank is not the same as the one used for the anti-personnel industry.
    "data-invalid:border-destructive",
    "has-aria-invalid:border-destructive",
    "has-[>input:disabled]:cursor-not-allowed has-[>input:disabled]:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-control-sm",
        md: "h-control-md",
        lg: "h-control-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type InputGroupProps = Omit<ComponentProps<"div">, "id"> &
  VariantProps<typeof inputGroupVariants> & {
    id?: string;
    invalid?: boolean;
    class?: string;
  };

/**
 * Field with addons: icon, unit of measure or button in common frame.
 *
 * The frame is here alone on the group `Input` He’s giving his border away
 * (`border-0 bg-transparent`), and the focus and error light the overall frame through
 * `has-[…]`: So the addon and field look like one undercut, not two.
 */
export function InputGroup(props: InputGroupProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "id",
    "invalid",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <div
      id={local.id}
      data-slot="input-group"
      role="group"
      data-invalid={local.invalid ?? field?.invalid() ? "" : undefined}
      aria-invalid={local["aria-invalid"] ?? local.invalid ?? field?.invalid() ?? undefined}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        inputGroupVariants({ size: local.size }),
        // The control inside gives the frame, background and focus ring to the group and takes over
        // The whole place between the Addons.
        "*:data-[slot=input]:h-full *:data-[slot=input]:flex-1",
        "*:data-[slot=input]:border-0 *:data-[slot=input]:bg-transparent",
        "*:data-[slot=input]:py-0 *:data-[slot=input]:leading-5 *:data-[slot=input]:disabled:opacity-100",
        "*:data-[slot=input]:focus-visible:border-0 *:data-[slot=input]:focus-visible:outline-hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

export type InputGroupAddonProps = ComponentProps<"div"> & {
  align?: "start" | "end";
  /** The muffled background and hairline between the addon and the field. */
  divider?: boolean;
  class?: string;
};

/** Addon on the left or right: icon, text, button. */
export function InputGroupAddon(props: InputGroupAddonProps) {
  const [local, rest] = splitProps(props, ["class", "align", "divider"]);
  const isEnd = () => local.align === "end";

  return (
    <div
      data-slot="input-group-addon"
      data-align={local.align ?? "start"}
      class={cn(
        // `self-stretch` It’s a big addon to the height of the group: without it
        // Division (`divider`) would be a short hell in the center.
        "flex shrink-0 items-center gap-2 self-stretch px-3 text-muted-foreground",
        "has-[>[data-slot=input-group-button]]:px-0.5",
        "[&_svg:not([class*='size-'])]:size-4",
        isEnd() ? "order-last" : "order-first",
        local.divider && "border-border bg-muted",
        local.divider && (isEnd() ? "rounded-e-sm border-s" : "rounded-s-sm border-e"),
        local.class,
      )}
      {...rest}
    />
  );
}

export type InputGroupTextProps = ComponentProps<"span"> & { class?: string };

/** Addon text: “,“, “kg“, “,“https://». */
export function InputGroupText(props: InputGroupTextProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="input-group-text"
      class={cn("font-mono text-sm leading-5 text-muted-foreground select-none", local.class)}
      {...rest}
    />
  );
}

export type InputGroupButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { class?: string };

/**
 * The button is inside the group. The default is ghost and small: the frame draws
 * The group, the second line inside the counterwall would look like a tear.
 */
export function InputGroupButton(props: InputGroupButtonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "type"]);

  return (
    <button
      data-slot="input-group-button"
      type={local.type ?? "button"}
      class={cn(
        buttonVariants({ variant: local.variant ?? "ghost", size: local.size ?? "sm" }),
        "max-h-full shrink-0",
        local.class,
      )}
      {...rest}
    />
  );
}
