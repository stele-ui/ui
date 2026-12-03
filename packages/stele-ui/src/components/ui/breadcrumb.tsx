import { mergeProps, splitProps, type ComponentProps } from "solid-js";
import { Breadcrumbs } from "@kobalte/core/breadcrumbs";
import { ChevronRight, MoreHorizontal } from "lucide-solid";
import { cn } from "../../lib/cn";

export type BreadcrumbProps = ComponentProps<"nav">;
export type BreadcrumbListProps = ComponentProps<"ol"> & {
  /** Move points or roll the chain into one line. */
  variant?: "wrap" | "scroll";
};
export type BreadcrumbItemProps = ComponentProps<"li">;

/**
 * Bread crumbs - `<nav>` + `<ol>`The semantics of navigation give Kobalte
 * (`Breadcrumbs.Root`), the list and references are kept: the paragraphs should be
 * to be real `<li>` and `<a>`, And the last one is `aria-current="page"`.
 *
 * @example
 * ```tsx
 * <Breadcrumb>
 *   <BreadcrumbList>
 *     <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
 *     <BreadcrumbSeparator />
 *     <BreadcrumbItem><BreadcrumbPage>Components</BreadcrumbPage></BreadcrumbItem>
 *   </BreadcrumbList>
 * </Breadcrumb>
 * ```
 */
export function Breadcrumb(props: BreadcrumbProps) {
  const merged = mergeProps({ "aria-label": "Breadcrumbs" }, props);
  const [local, rest] = splitProps(merged, ["class"]);

  return (
    <Breadcrumbs
      data-slot="breadcrumb"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

/**
 * The list of crumbs: a line with a carry-over, no markers, no retreats.
 *
 * `list-none` and `p-0` They’re not here for beauty. They’re in textual
 * containers (`.prose`, Articles), where `<ol>` gets markers and
 * `padding-inline-start` from the printing of the parent.
 *
 * The transfer is held on three rules: the list is moved by itself (the list is moved by itself(`flex-wrap`),
 * the point may be compressed (`min-w-0 max-w-full`), and the paragraph is in letters
 * (`wrap-anywhere`) — Otherwise one long word like a page address
 * I’d push the whole chain over the container.
 */
export function BreadcrumbList(props: BreadcrumbListProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);
  const scroll = () => local.variant === "scroll";
  return (
    <ol
      data-slot="breadcrumb-list"
      data-variant={local.variant ?? "wrap"}
      tabIndex={scroll() ? 0 : undefined}
      class={cn(
        "flex list-none items-center gap-1.5 p-0 [&>li]:m-0",
        scroll()
          ? "min-w-0 max-w-full flex-nowrap overflow-x-auto overflow-y-hidden whitespace-nowrap [&>li]:max-w-none [&>li]:shrink-0"
          : "flex-wrap [&>li]:min-w-0 [&>li]:max-w-full",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Baby’s point. */
export function BreadcrumbItem(props: BreadcrumbItemProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <li
      data-slot="breadcrumb-item"
      class={cn("inline-flex min-w-0 max-w-full items-center gap-1.5", local.class)}
      {...rest}
    />
  );
}

export type BreadcrumbLinkProps = ComponentProps<"a"> & {
  /** The paragraph corresponds to the current page - add `aria-current="page"`. */
  current?: boolean;
};

/**
 * Reference to babies: The last paragraph is usually not a reference, but a reference `BreadcrumbPage`:
 * You don’t need a reference to yourself in navigation.
 */
export function BreadcrumbLink(props: BreadcrumbLinkProps) {
  const [local, rest] = splitProps(props, ["class", "current"]);

  return (
    <a
      data-slot="breadcrumb-link"
      aria-current={local.current ? "page" : undefined}
      class={cn(
        "min-w-0 rounded-xs underline-offset-[3px] wrap-anywhere transition-colors duration-fast ease-out",
        "hover:text-foreground hover:underline hover:decoration-muted-foreground",
        local.current && "font-bold text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type BreadcrumbPageProps = ComponentProps<"span">;

/** Current page: not reference, but text c `aria-current="page"`. */
export function BreadcrumbPage(props: BreadcrumbPageProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      class={cn("min-w-0 font-bold wrap-anywhere text-foreground", local.class)}
      {...rest}
    />
  );
}

export type BreadcrumbSeparatorProps = ComponentProps<"li">;

/** The division between the points: decorative icon hidden from the screenriders. */
export function BreadcrumbSeparator(props: BreadcrumbSeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      class={cn("flex items-center text-muted-foreground", local.class)}
      {...rest}
    >
      {local.children ?? <ChevronRight class="size-4" aria-hidden="true" />}
    </li>
  );
}

export type BreadcrumbEllipsisProps = ComponentProps<"span"> & {
  /** Hidden signature for the screenrider. */
  label?: string;
};

/**
 * The accumulation of the long chain: “...“ instead of the middle of the road,
 * Not an action, so it’s not focused or declared reference,
 * But the screenr does have the text “Leaved paragraphs“: the path does not look like
 * The signature is changed by the missing sign `label` - for another loco.
 */
export function BreadcrumbEllipsis(props: BreadcrumbEllipsisProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      class={cn(
        "flex size-icon-btn items-center justify-center rounded-xs text-muted-foreground",
        local.class,
      )}
      {...rest}
    >
      <MoreHorizontal class="size-4" aria-hidden="true" />
      <span class="sr-only">{local.label ?? "Missed items"}</span>
    </span>
  );
}
