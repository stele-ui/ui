import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Card options:
 * - `plain` - surface without visible framework and without default response);
 * - `hover` - the frame is displayed when facing (`hover:border-border-hover`);
 * - `bordered` - permanent hairline frame(`border-border`).
 */
export const cardVariants = cva(
  [
    "flex flex-col rounded-md border border-transparent bg-card text-card-foreground",
    "transition-colors duration-base ease-out",
  ].join(" "),
  {
    variants: {
      variant: {
        plain: "",
        hover: "hover:border-border-hover",
        bordered: "border-border",
      },
    },
    defaultVariants: {
      variant: "plain",
    },
  },
);

export type CardProps = ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    class?: string;
  };

/**
 * Card is the base surface of a library: `--card` background `--background`,
 * A radius of 4px, no shadow.
 *
 * default used `variant="plain"` With a transparent frame, so grid
 * The cards do not “call“ with more lines
 * Use `variant="hover"`, for permanent hairline frame--
 * `variant="bordered"`.
 */
export function Card(props: CardProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <div
      data-slot="card"
      class={cn(cardVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

export type CardHeaderProps = ComponentProps<"div"> & { class?: string };

/** Card hat: title, description and action on the right. */
export function CardHeader(props: CardHeaderProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-header"
      class={cn("grid gap-1 p-4 has-data-[slot=card-action]:grid-cols-[1fr_auto]", local.class)}
      {...rest}
    />
  );
}

export type CardTitleProps = ComponentProps<"h3"> & { class?: string };

/** Card title: Inter 14px/700, color like h1. */
export function CardTitle(props: CardTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <h3
      data-slot="card-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-card-foreground", local.class)}
      {...rest}
    />
  );
}

export type CardDescriptionProps = ComponentProps<"p"> & { class?: string };

/** The muffled description under the title. */
export function CardDescription(props: CardDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <p
      data-slot="card-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type CardActionProps = ComponentProps<"div"> & { class?: string };

/** Action in the upper right corner of the hat. */
export function CardAction(props: CardActionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-action"
      class={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", local.class)}
      {...rest}
    />
  );
}

export type CardContentProps = ComponentProps<"div"> & { class?: string };

/** The card body. */
export function CardContent(props: CardContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return <div data-slot="card-content" class={cn("p-4 pt-0", local.class)} {...rest} />;
}

export type CardFooterProps = ComponentProps<"div"> & { class?: string };

/** Card basement: actions, links, metadata. */
export function CardFooter(props: CardFooterProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-footer"
      class={cn("flex items-center gap-2 p-4 pt-0", local.class)}
      {...rest}
    />
  );
}
