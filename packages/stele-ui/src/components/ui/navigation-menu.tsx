import { createMemo, createSignal, splitProps, type ComponentProps } from "solid-js";
import { Portal } from "solid-js/web";
import { NavigationMenu as KobalteNavigationMenu } from "@kobalte/core/navigation-menu";
import { ChevronDown } from "lucide-solid";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Top level style: Exported separately: Roater link
 * (`<A href>`) are processed in the same class as the trigger menu.
 *
 * Height one per all points of the lane (36px): panel point and row reference
 * They are on the same line, not “silence“ around the basic line of the text.
 */
export const navigationMenuTriggerVariants = cva(
  [
    "inline-flex h-control-md items-center gap-1 rounded-xs px-2.5 no-underline",
    "font-sans text-sm tracking-[0.01em] text-muted-foreground",
    "transition-colors duration-base ease-out outline-none",
    "hover:bg-tag hover:text-foreground",
    "aria-expanded:bg-tag aria-expanded:text-foreground",
    "aria-[current=page]:bg-tag aria-[current=page]:font-bold aria-[current=page]:text-foreground",
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
);

export type NavigationMenuProps = ComponentProps<typeof KobalteNavigationMenu>;
export type NavigationMenuMenuProps = ComponentProps<typeof KobalteNavigationMenu.Menu>;
export type NavigationMenuTriggerProps = ComponentProps<typeof KobalteNavigationMenu.Trigger>;
export type NavigationMenuContentProps = ComponentProps<typeof KobalteNavigationMenu.Content>;
export type NavigationMenuItemProps = ComponentProps<typeof KobalteNavigationMenu.Item> & {
  /** The paragraph leads to the current page: `aria-current="page"` and lighting `bg-tag`. */
  current?: boolean;
};
export type NavigationMenuLinkProps = ComponentProps<typeof KobalteNavigationMenu.Trigger> & {
  /** The link is on the current page: `aria-current="page"` and lighting `bg-tag`. */
  current?: boolean;
};

/**
 * Top level menu: a strip of points with falling panels.
 *
 * Conduct and ARIA - Kobalte: The points open by the setting and keyboard
 * (guns, Home/End) closed on Escape, active point marked
 * `aria-current="page"` and the light is lit `bg-tag`.
 *
 * @example
 * ```tsx
 * <NavigationMenu>
 *   <NavigationMenuMenu>
 *     <NavigationMenuTrigger>Product</NavigationMenuTrigger>
 *     <NavigationMenuContent>
 *       <NavigationMenuItem href="/docs">Documentation</NavigationMenuItem>
 *     </NavigationMenuContent>
 *   </NavigationMenuMenu>
 *   <NavigationMenuLink href="/pricing">Prices</NavigationMenuLink>
 * </NavigationMenu>
 * ```
 */
export function NavigationMenu(props: NavigationMenuProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "children",
    "orientation",
    "placement",
    "value",
    "defaultValue",
    "onValueChange",
    "getAnchorRect",
  ]);
  const [activeValue, setActiveValue] = createSignal<string | null | undefined>(local.defaultValue);
  const anchorRect = createMemo<NavigationMenuProps["getAnchorRect"]>(() => {
    if (local.getAnchorRect) return local.getAnchorRect;
    const value = local.value === undefined ? activeValue() : local.value;
    // Kobalte has a positioner common to all points
    // shall update its anchor even if the dimensions of both panels are the same.
    return (anchor) => {
      const triggers = anchor?.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-trigger"]');
      return [...(triggers ?? [])]
        .find((trigger) => trigger.dataset.kbMenuValueTrigger === value)
        ?.getBoundingClientRect();
    };
  });

  return (
    <KobalteNavigationMenu
      data-slot="navigation-menu"
      orientation={local.orientation}
      placement={local.placement ?? (local.orientation === "vertical" ? "right-start" : "bottom-start")}
      getAnchorRect={anchorRect()}
      value={local.value}
      defaultValue={local.defaultValue}
      onValueChange={(value) => {
        setActiveValue(value);
        local.onValueChange?.(value);
      }}
      // Kobalte gives class and data-attributes inside `<ul role="menubar">`,
      // a `<nav>` The label and the retreats of the list
      // here: in the text container(`.prose`) `<ul>` Got it
      // `list-style: disc` And the point on the left of the first point.
      class={cn(
        "m-0 flex list-none flex-wrap items-center gap-1 p-0",
        "[&>li]:m-0 [&>li]:list-none [&>li]:relative",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      {/* The portal takes the common layer beyond the spinable wrappings. */}
      <Portal>
        <KobalteNavigationMenu.Viewport
          as="div"
          data-slot="navigation-menu-viewport"
          class="z-(--z-popover) overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-popover"
        />
      </Portal>
    </KobalteNavigationMenu>
  );
}

/** Trigger Group + Panel. */
export function NavigationMenuMenu(props: NavigationMenuMenuProps) {
  return <KobalteNavigationMenu.Menu data-slot="navigation-menu-menu" {...props} />;
}

/** The button that opens the panel. */
export function NavigationMenuTrigger(props: NavigationMenuTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteNavigationMenu.Trigger
      data-slot="navigation-menu-trigger"
      class={cn("group/navigation-menu-trigger", navigationMenuTriggerVariants(), local.class)}
      {...rest}
    >
      {local.children}
      <ChevronDown
        class="size-4 shrink-0 transition-transform duration-base ease-out group-aria-expanded/navigation-menu-trigger:rotate-180"
        aria-hidden="true"
      />
    </KobalteNavigationMenu.Trigger>
  );
}

/** The bottom panel is in the portal and is running on the general viewport menu. */
export function NavigationMenuContent(props: NavigationMenuContentProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteNavigationMenu.Portal>
      <KobalteNavigationMenu.Content
        as="div"
        data-slot="navigation-menu-content"
        class={cn(
          "grid w-max min-w-56 max-w-[calc(100vw-1rem)] grid-cols-1 gap-1 p-2",
          local.class,
        )}
        {...rest}
      />
    </KobalteNavigationMenu.Portal>
  );
}

/**
 * The point inside the panel is a real reference (`<a>`) with a role `menuitem`:
 * The screenr announces it as a menu item, the keyboard is being used by the shooters.
 * The long title is moved, not coming out of the panel.
 */
export function NavigationMenuItem(props: NavigationMenuItemProps) {
  const [local, rest] = splitProps(props, ["class", "current"]);

  return (
    <KobalteNavigationMenu.Item
      as="a"
      data-slot="navigation-menu-item"
      aria-current={local.current ? "page" : undefined}
      class={cn(
        "flex min-w-0 flex-col gap-0.5 rounded-xs px-3 py-2 text-sm text-muted-foreground no-underline",
        "transition-colors duration-fast ease-out outline-none",
        "data-highlighted:bg-accent data-highlighted:text-foreground",
        "aria-[current=page]:bg-tag aria-[current=page]:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Top-level reference: a point that has no panel but has `href`.
 * The markings and roving tabindex give Kobalte, so the arrows work here.
 */
export function NavigationMenuLink(props: NavigationMenuLinkProps) {
  const [local, rest] = splitProps(props, ["class", "current"]);

  return (
    <KobalteNavigationMenu.Trigger
      as="a"
      data-slot="navigation-menu-link"
      aria-current={local.current ? "page" : undefined}
      class={cn(navigationMenuTriggerVariants(), local.class)}
      {...rest}
    />
  );
}
