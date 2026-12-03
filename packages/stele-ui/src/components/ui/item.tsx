import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The line of the list. `relative` In basic classes, it’s not a decor. It’s a real thing
 * “enlarged reference“ (para(`after:absolute after:inset-0`), which the consumer
 * Makes the row cliché without turning it into `<div onClick>`.
 */
export const itemVariants = cva(
  [
    // `group/item` You need the slits: `ItemStart` Finds out if there’s a line
    // The description is the same and the title is aligned, not the center of the two lines.
    "group/item relative flex items-center gap-3 rounded-md border border-transparent px-3 py-2.5",
    "text-sm text-foreground transition-colors duration-base ease-out",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        /** Substrate --surface: a string of the list’s “horse“ or a fixed entry. */
        muted: "bg-surface",
        /** The line with the hairline border is when the list is without dividers. */
        bordered: "border-border bg-card",
      },
      /** Direction lighting; off in static lines to prevent flashing. */
      interactive: {
        true: "hover:bg-accent focus-within:bg-accent",
        false: "",
      },
      selected: {
        true: "bg-accent text-accent-foreground",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      interactive: false,
      selected: false,
    },
  },
);

export type ItemProps = ComponentProps<"li"> &
  VariantProps<typeof itemVariants> & {
    /** Select line: lighting `bg-accent` and `data-state="selected"`. */
    selected?: boolean;
    disabled?: boolean;
  };

/**
 * List line with slots `start` / `content` / `end`.
 *
 * @example
 * ```tsx
 * <ItemGroup>
 *   <Item selected>
 *     <ItemStart><FileText aria-hidden="true" /></ItemStart>
 *     <ItemContent>
 *       <ItemTitle>Contract</ItemTitle>
 *       <ItemDescription>Updated today</ItemDescription>
 *     </ItemContent>
 *     <ItemEnd>12 KB</ItemEnd>
 *   </Item>
 * </ItemGroup>
 * ```
 */
export function Item(props: ItemProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "interactive", "selected", "disabled"]);

  return (
    <li
      data-slot="item"
      data-state={local.selected ? "selected" : undefined}
      data-disabled={local.disabled ? "" : undefined}
      aria-disabled={local.disabled ? "true" : undefined}
      class={cn(
        itemVariants({
          variant: local.variant,
          interactive: local.interactive,
          selected: local.selected,
        }),
        local.disabled && "pointer-events-none opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ItemGroupProps = ComponentProps<"ul">;

/** The wrapping of the list: removes the markers and steps between the lines. */
export function ItemGroup(props: ItemGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <ul
      data-slot="item-group"
      class={cn("flex list-none flex-col gap-0.5 p-0", local.class)}
      {...rest}
    />
  );
}

export type ItemStartProps = ComponentProps<"div">;

/** The slot started with the line: icon, avatar, checkbox. */
export function ItemStart(props: ItemStartProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-start"
      class={cn(
        "flex shrink-0 items-center text-muted-foreground",
        // The icon line is placed on the title line:
        // Two lines, it reads as a signature to the description.
        "group-has-data-[slot=item-description]/item:mt-0.5",
        "group-has-data-[slot=item-description]/item:self-start",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ItemContentProps = ComponentProps<"div">;

/** The contents of the line: title, description, metadata. */
export function ItemContent(props: ItemContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-content"
      class={cn("flex min-w-0 flex-1 flex-col gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type ItemTitleProps = ComponentProps<"div">;

/** The title of the line. */
export function ItemTitle(props: ItemTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-title"
      class={cn("truncate text-sm font-bold tracking-[0.01em] text-foreground", local.class)}
      {...rest}
    />
  );
}

export type ItemDescriptionProps = ComponentProps<"div">;

/** The second line under the heading. */
export function ItemDescription(props: ItemDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-description"
      class={cn("clamp-2 text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type ItemEndProps = ComponentProps<"div">;

/** End of line: price, date, action. */
export function ItemEnd(props: ItemEndProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-end"
      class={cn(
        // `min-w-0` without `shrink-0`: Long title does not release metadata
        // The point is cut off by a laceration.
        "ms-auto flex min-w-0 items-center gap-2 text-muted-foreground",
        "*:min-w-0 *:truncate",
        local.class,
      )}
      {...rest}
    />
  );
}
