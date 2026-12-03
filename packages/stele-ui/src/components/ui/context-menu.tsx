import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { ChevronRight } from "lucide-solid";
import { ContextMenu as KobalteContextMenu } from "@kobalte/core/context-menu";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import {
  menuContentSurface as contentClass,
  menuItemSurface as itemClass,
  menuItemVariants,
} from "../../lib/surfaces";

/**
 * The Context Menu Stele UI is a menu of the right click
 * Shift+F10 with keyboard, keyboard navigation, timeahead and switch with
 * The delay comes from Kobalte.
 *
 * @example
 * ```tsx
 * <ContextMenu>
 *   <ContextMenuTrigger>Right click on this field</ContextMenuTrigger>
 *   <ContextMenuContent>
 *     <ContextMenuItem onSelect={copy}>Copy</ContextMenuItem>
 *   </ContextMenuContent>
 * </ContextMenu>
 * ```
 */

/** The root of the menu: `onOpenChange`, `placement`, `gutter`. */
export const ContextMenu = KobalteContextMenu;
export type ContextMenuProps = ComponentProps<typeof ContextMenu>;

/** Portal at `document.body`. */
export const ContextMenuPortal = KobalteContextMenu.Portal;

const checkableItemClass = `${itemClass} pl-8`;

export type ContextMenuTriggerProps = Omit<
  ComponentProps<typeof KobalteContextMenu.Trigger>,
  "onKeyDown"
> & {
  class?: string;
  /** It is called before the integrated processing of the Shift+F10. */
  onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>;
};

/**
 * The area where the right click works. The dotted frame is a clue that
 * There’s a context menu; for your surfaces, re-defined `class`.
 *
 * Kobalte only opens the menu with an event `contextmenu`, so, the Shift+F10 and
 * The “Leen“ key is processed by ourselves, otherwise you can’t get off the keyboard
 * (The processor lives in the regions,
 * Therefore, the area has to be focused: `tabindex="0"` default.
 * The surface of the table, the canvas, canvas, can re-defined it --
 * e.g, `tabindex={-1}`, if the focus already holds the input element.
 */
export function ContextMenuTrigger(props: ContextMenuTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "onKeyDown"]);

  return (
    <KobalteContextMenu.Trigger
      data-slot="context-menu-trigger"
      tabindex={0}
      onKeyDown={(event) => {
        local.onKeyDown?.(event);

        const isKeyboardMenuKey =
          (event.shiftKey && event.key === "F10") || event.key === "ContextMenu";

        if (!isKeyboardMenuKey || event.defaultPrevented) {
          return;
        }

        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height / 2,
          }),
        );
      }}
      class={cn(
        "select-none rounded-md border border-dashed border-border bg-surface p-4 text-sm",
        "text-muted-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ContextMenuContentProps = ComponentProps<typeof KobalteContextMenu.Content>;

/** The contents of the menu are with the portal. */
export function ContextMenuContent(props: ContextMenuContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteContextMenu.Portal>
      <KobalteContextMenu.Content
        data-slot="context-menu-content"
        class={cn(contentClass, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteContextMenu.Content>
    </KobalteContextMenu.Portal>
  );
}

export type ContextMenuItemProps = ComponentProps<typeof KobalteContextMenu.Item> &
  VariantProps<typeof menuItemVariants> & {
    class?: string;
    /** The decorative icon before the signature. */
    icon?: JSX.Element;
  };

/** The menu item. `onSelect` is caused by the mouse and the keyboard. */
export function ContextMenuItem(props: ContextMenuItemProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "inset", "icon", "children"]);
  const inset = () => local.inset && local.icon == null;

  return (
    <KobalteContextMenu.Item
      data-slot="context-menu-item"
      data-variant={local.variant ?? "default"}
      data-inset={inset() ? "" : undefined}
      class={cn(menuItemVariants({ variant: local.variant, inset: inset() }), local.class)}
      {...rest}
    >
      <Show when={local.icon}>
        {(icon) => (
          <span aria-hidden="true" class="inline-flex size-4 shrink-0 items-center justify-center">
            {icon()}
          </span>
        )}
      </Show>
      {local.children}
    </KobalteContextMenu.Item>
  );
}

export type ContextMenuCheckboxItemProps = ComponentProps<
  typeof KobalteContextMenu.CheckboxItem
>;

/** Flag point: state comes into `data-checked` and `aria-checked`. */
export function ContextMenuCheckboxItem(props: ContextMenuCheckboxItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.CheckboxItem
      data-slot="context-menu-checkbox-item"
      class={cn(checkableItemClass, local.class)}
      {...rest}
    />
  );
}

export type ContextMenuRadioGroupProps = ComponentProps<typeof KobalteContextMenu.RadioGroup>;

/** Radio Unit. */
export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.RadioGroup
      data-slot="context-menu-radio-group"
      class={cn("grid gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type ContextMenuRadioItemProps = ComponentProps<typeof KobalteContextMenu.RadioItem>;

/** Radio point: One choice from the group. */
export function ContextMenuRadioItem(props: ContextMenuRadioItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.RadioItem
      data-slot="context-menu-radio-item"
      class={cn(checkableItemClass, local.class)}
      {...rest}
    />
  );
}

export type ContextMenuItemIndicatorProps = ComponentProps<
  typeof KobalteContextMenu.ItemIndicator
>;

/** Mark indicator: only the selected point is refractory. */
export function ContextMenuItemIndicator(props: ContextMenuItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.ItemIndicator
      data-slot="context-menu-item-indicator"
      class={cn("absolute left-2 flex size-4 items-center justify-center", local.class)}
      {...rest}
    />
  );
}

export type ContextMenuGroupProps = ComponentProps<typeof KobalteContextMenu.Group>;

/** A group of points; the mark must live inside it. */
export function ContextMenuGroup(props: ContextMenuGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.Group
      data-slot="context-menu-group"
      class={cn("grid gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type ContextMenuLabelProps = ComponentProps<typeof KobalteContextMenu.GroupLabel> & {
  /** Left step under the column of icons and indicators (indicators(`pl-8`). */
  inset?: boolean;
};

/** The title of the band `aria-labelledby`. */
export function ContextMenuLabel(props: ContextMenuLabelProps) {
  const [local, rest] = splitProps(props, ["class", "inset"]);

  return (
    <KobalteContextMenu.GroupLabel
      data-slot="context-menu-label"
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

export type ContextMenuSeparatorProps = ComponentProps<typeof KobalteContextMenu.Separator>;

/** Group divider: role `separator`, hairline 1px. */
export function ContextMenuSeparator(props: ContextMenuSeparatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.Separator
      data-slot="context-menu-separator"
      class={cn("-mx-1 my-1 h-px bg-border", local.class)}
      {...rest}
    />
  );
}

export type ContextMenuShortcutProps = ComponentProps<"span">;

/** A tip of the hot key to the right of the point. */
export function ContextMenuShortcut(props: ContextMenuShortcutProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="context-menu-shortcut"
      class={cn("ml-auto mono text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type ContextMenuSubProps = ComponentProps<typeof KobalteContextMenu.Sub>;

/** I’ll switch: open with a delay of 100 ms. */
export function ContextMenuSub(props: ContextMenuSubProps) {
  // On a narrow screen, the replacement can close the edge of the parent to remain visible.
  return <KobalteContextMenu.Sub overlap {...props} />;
}

export type ContextMenuSubTriggerProps = ComponentProps<typeof KobalteContextMenu.SubTrigger> & {
  /** Left step under the column of icons and indicators (indicators(`pl-8`). */
  inset?: boolean;
  /** The decorative icon before the signature. */
  icon?: JSX.Element;
};

/** The subpoena. */
export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children", "inset", "icon"]);
  const inset = () => local.inset && local.icon == null;

  return (
    <KobalteContextMenu.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset() ? "" : undefined}
      class={cn(
        itemClass,
        "data-expanded:bg-accent data-expanded:text-accent-foreground",
        inset() && "pl-8",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.icon}>
        {(icon) => (
          <span aria-hidden="true" class="inline-flex size-4 shrink-0 items-center justify-center">
            {icon()}
          </span>
        )}
      </Show>
      {local.children}
      <ChevronRight class="ml-auto size-4 shrink-0" aria-hidden="true" />
    </KobalteContextMenu.SubTrigger>
  );
}

export type ContextMenuSubContentProps = ComponentProps<typeof KobalteContextMenu.SubContent>;

/** I’ll switch the portal so that the parent menu doesn’t cut it. */
export function ContextMenuSubContent(props: ContextMenuSubContentProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteContextMenu.Portal>
      <KobalteContextMenu.SubContent
        data-slot="context-menu-sub-content"
        class={cn(contentClass, "min-w-40", local.class)}
        {...rest}
      />
    </KobalteContextMenu.Portal>
  );
}
