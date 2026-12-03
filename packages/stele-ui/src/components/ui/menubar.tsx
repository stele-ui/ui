import { splitProps, type ComponentProps } from "solid-js";
import { ChevronRight } from "lucide-solid";
import { Menubar as KobalteMenubar } from "@kobalte/core/menubar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import {
  menuContentSurface as contentClass,
  menuItemSurface as itemClass,
  menuItemVariants,
} from "../../lib/surfaces";

/**
 * Menubar Stele UI is a menu line for one application: “Fil“, “Virka“, “Vide“.
 * Inside each menu, the same rules are in operation as in the drop-out: arrows,
 * Home/ End, timeahed, time-delayed; arrows switch between menus
 * to the left-right.
 *
 * `MenubarTrigger` does not use `buttonVariants`: menu line item — this
 * flat signature that lights up background `bg-accent`, not the button.
 *
 * @example
 * ```tsx
 * <Menubar>
 *   <MenubarMenu>
 *     <MenubarTrigger>File</MenubarTrigger>
 *     <MenubarContent>
 *       <MenubarItem>New File</MenubarItem>
 *     </MenubarContent>
 *   </MenubarMenu>
 * </Menubar>
 * ```
 */

const menubarVariants = cva(
  "group/menubar flex items-center gap-1 rounded-md border border-border bg-card px-1",
  {
    variants: {
      size: {
        sm: "h-control-sm py-px",
        md: "h-control-md py-1",
        lg: "h-control-lg py-1",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type MenubarProps = ComponentProps<typeof KobalteMenubar> &
  VariantProps<typeof menubarVariants>;

/** The root of the menu line: multi-line container `MenubarMenu`. */
export function Menubar(props: MenubarProps) {
  const [local, rest] = splitProps(props, ["class", "size"]);

  return (
    <KobalteMenubar
      data-slot="menubar"
      data-size={local.size ?? "md"}
      class={cn(menubarVariants({ size: local.size ?? "md" }), local.class)}
      {...rest}
    />
  );
}

/** One menu line: connects trigger and contents. */
export const MenubarMenu = KobalteMenubar.Menu;
export type MenubarMenuProps = ComponentProps<typeof MenubarMenu>;

/** Portal at `document.body`. */
export const MenubarPortal = KobalteMenubar.Portal;

const checkableItemClass = `${itemClass} pl-8`;

export type MenubarTriggerProps = ComponentProps<typeof KobalteMenubar.Trigger>;

/** The menu item: a signature that opens its menu. */
export function MenubarTrigger(props: MenubarTriggerProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.Trigger
      data-slot="menubar-trigger"
      class={cn(
        "flex h-control-sm cursor-default select-none items-center gap-1.5 rounded-sm px-2 text-sm font-bold",
        "group-data-[size=sm]/menubar:h-control-xs group-data-[size=lg]/menubar:h-control-md",
        "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "outline-none transition-colors duration-fast",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MenubarContentProps = ComponentProps<typeof KobalteMenubar.Content>;

/** The contents of the menu are with the portal. */
export function MenubarContent(props: MenubarContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteMenubar.Portal>
      <KobalteMenubar.Content
        data-slot="menubar-content"
        class={cn(contentClass, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteMenubar.Content>
    </KobalteMenubar.Portal>
  );
}

export type MenubarItemProps = ComponentProps<typeof KobalteMenubar.Item> &
  VariantProps<typeof menuItemVariants> & { class?: string };

/** The menu item. */
export function MenubarItem(props: MenubarItemProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "inset"]);

  return (
    <KobalteMenubar.Item
      data-slot="menubar-item"
      data-variant={local.variant ?? "default"}
      data-inset={local.inset ? "" : undefined}
      class={cn(menuItemVariants({ variant: local.variant, inset: local.inset }), local.class)}
      {...rest}
    />
  );
}

export type MenubarCheckboxItemProps = ComponentProps<typeof KobalteMenubar.CheckboxItem>;

/** Flat-point. */
export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.CheckboxItem
      data-slot="menubar-checkbox-item"
      class={cn(checkableItemClass, local.class)}
      {...rest}
    />
  );
}

export type MenubarRadioGroupProps = ComponentProps<typeof KobalteMenubar.RadioGroup>;

/** Radio Unit. */
export function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.RadioGroup
      data-slot="menubar-radio-group"
      class={cn("grid gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type MenubarRadioItemProps = ComponentProps<typeof KobalteMenubar.RadioItem>;

/** Radio station. */
export function MenubarRadioItem(props: MenubarRadioItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.RadioItem
      data-slot="menubar-radio-item"
      class={cn(checkableItemClass, local.class)}
      {...rest}
    />
  );
}

export type MenubarItemIndicatorProps = ComponentProps<typeof KobalteMenubar.ItemIndicator>;

/** Mark indicator: only the selected point is refractory. */
export function MenubarItemIndicator(props: MenubarItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.ItemIndicator
      data-slot="menubar-item-indicator"
      class={cn("absolute left-2 flex size-4 items-center justify-center", local.class)}
      {...rest}
    />
  );
}

export type MenubarGroupProps = ComponentProps<typeof KobalteMenubar.Group>;

/** A group of points; the mark must live inside it. */
export function MenubarGroup(props: MenubarGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.Group
      data-slot="menubar-group"
      class={cn("grid gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type MenubarLabelProps = ComponentProps<typeof KobalteMenubar.GroupLabel> & {
  /** Left step under the column of icons and indicators (indicators(`pl-8`). */
  inset?: boolean;
};

/** Group title. */
export function MenubarLabel(props: MenubarLabelProps) {
  const [local, rest] = splitProps(props, ["class", "inset"]);

  return (
    <KobalteMenubar.GroupLabel
      data-slot="menubar-label"
      data-inset={local.inset ? "" : undefined}
      class={cn(
        "px-2 py-1.5 text-sm font-bold tracking-[0.02em] text-muted-foreground",
        local.inset && "pl-8",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MenubarSeparatorProps = ComponentProps<typeof KobalteMenubar.Separator>;

/** Group divider: role `separator`. */
export function MenubarSeparator(props: MenubarSeparatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.Separator
      data-slot="menubar-separator"
      class={cn("-mx-1 my-1 h-px bg-border", local.class)}
      {...rest}
    />
  );
}

export type MenubarShortcutProps = ComponentProps<"span">;

/** A tip of the hot key to the right of the point. */
export function MenubarShortcut(props: MenubarShortcutProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="menubar-shortcut"
      class={cn("ml-auto mono text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type MenubarSubProps = ComponentProps<typeof KobalteMenubar.Sub>;

/** I’ll take over. */
export function MenubarSub(props: MenubarSubProps) {
  return <KobalteMenubar.Sub overlap {...props} />;
}

export type MenubarSubTriggerProps = ComponentProps<typeof KobalteMenubar.SubTrigger> & {
  /** Left step under the column of icons and indicators (indicators(`pl-8`). */
  inset?: boolean;
};

/** The subpoena. */
export function MenubarSubTrigger(props: MenubarSubTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children", "inset"]);

  return (
    <KobalteMenubar.SubTrigger
      data-slot="menubar-sub-trigger"
      data-inset={local.inset ? "" : undefined}
      class={cn(
        itemClass,
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        local.inset && "pl-8",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      {/* The arrow is the only clue behind the point is there’s a level attached. */}
      <ChevronRight class="ml-auto size-4 shrink-0" aria-hidden="true" />
    </KobalteMenubar.SubTrigger>
  );
}

export type MenubarSubContentProps = ComponentProps<typeof KobalteMenubar.SubContent>;

/** I’ll switch the portal so that the parent menu doesn’t cut it. */
export function MenubarSubContent(props: MenubarSubContentProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.Portal>
      <KobalteMenubar.SubContent
        data-slot="menubar-sub-content"
        class={cn(contentClass, "min-w-40", local.class)}
        {...rest}
      />
    </KobalteMenubar.Portal>
  );
}
