import { splitProps, type ComponentProps } from "solid-js";
import { ChevronRight } from "lucide-solid";
import type { VariantProps } from "class-variance-authority";
import { DropdownMenu as KobalteDropdownMenu } from "@kobalte/core/dropdown-menu";
import { cn } from "../../lib/cn";
import {
  menuContentSurface as contentClass,
  menuItemSurface as itemClass,
  menuItemVariants,
} from "../../lib/surfaces";
import { buttonVariants } from "./button";

/**
 * Dropdown Menu Stele UI — меню по клику. Стрелки, Home/End, typeahead по
 * первой букве, задержка подменю и роли `menu` / `menuitem` приходят из
 * Kobalte; кит отвечает за оформление: панель `bg-popover` с тенью
 * `shadow-popover`, подсветка пунктов `bg-accent text-accent-foreground`.
 *
 * @example
 * ```tsx
 * <DropdownMenu>
 *   <DropdownMenuTrigger>Действия</DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuItem onSelect={copy}>Копировать</DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem disabled>Архивировать</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 * ```
 */

/** Корень меню: `open`, `defaultOpen`, `onOpenChange`, `placement`, `gutter`. */
export const DropdownMenu = KobalteDropdownMenu;
export type DropdownMenuProps = ComponentProps<typeof DropdownMenu>;

/** Портал в `document.body`. */
export const DropdownMenuPortal = KobalteDropdownMenu.Portal;

/** Пункт с галочкой или точкой: место под индикатор слева. */
const checkableItemClass = `${itemClass} pl-8`;

export type DropdownMenuTriggerProps = ComponentProps<typeof KobalteDropdownMenu.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** Кнопка, открывающая меню. */
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteDropdownMenu.Trigger
      data-slot="dropdown-menu-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DropdownMenuContentProps = ComponentProps<typeof KobalteDropdownMenu.Content>;

/** Содержимое меню вместе с порталом. */
export function DropdownMenuContent(props: DropdownMenuContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteDropdownMenu.Portal>
      <KobalteDropdownMenu.Content
        data-slot="dropdown-menu-content"
        class={cn(contentClass, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteDropdownMenu.Content>
    </KobalteDropdownMenu.Portal>
  );
}

export type DropdownMenuItemProps = ComponentProps<typeof KobalteDropdownMenu.Item> &
  VariantProps<typeof menuItemVariants> & { class?: string };

/** Пункт меню. `onSelect` вызывается и мышью, и с клавиатуры. */
export function DropdownMenuItem(props: DropdownMenuItemProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "inset"]);

  return (
    <KobalteDropdownMenu.Item
      data-slot="dropdown-menu-item"
      data-variant={local.variant ?? "default"}
      data-inset={local.inset ? "" : undefined}
      class={cn(menuItemVariants({ variant: local.variant, inset: local.inset }), local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuCheckboxItemProps = ComponentProps<
  typeof KobalteDropdownMenu.CheckboxItem
>;

/** Пункт-флажок: состояние приходит в `data-checked` и `aria-checked`. */
export function DropdownMenuCheckboxItem(props: DropdownMenuCheckboxItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      class={cn(checkableItemClass, local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuRadioGroupProps = ComponentProps<typeof KobalteDropdownMenu.RadioGroup>;

/** Группа радиопунктов: один выбор из списка. */
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.RadioGroup
      data-slot="dropdown-menu-radio-group"
      class={cn("grid gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuRadioItemProps = ComponentProps<typeof KobalteDropdownMenu.RadioItem>;

/** Радиопункт: выбранный помечается `data-checked` и `aria-checked`. */
export function DropdownMenuRadioItem(props: DropdownMenuRadioItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.RadioItem
      data-slot="dropdown-menu-radio-item"
      class={cn(checkableItemClass, local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuItemIndicatorProps = ComponentProps<
  typeof KobalteDropdownMenu.ItemIndicator
>;

/** Индикатор отметки: рендерится только у выбранного пункта. */
export function DropdownMenuItemIndicator(props: DropdownMenuItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.ItemIndicator
      data-slot="dropdown-menu-item-indicator"
      class={cn("absolute left-2 flex size-4 items-center justify-center", local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuGroupProps = ComponentProps<typeof KobalteDropdownMenu.Group>;

/** Группа пунктов. */
export function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.Group
      data-slot="dropdown-menu-group"
      class={cn("grid gap-0.5", local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuLabelProps = ComponentProps<typeof KobalteDropdownMenu.GroupLabel> & {
  /** Отступ слева под колонку иконок и индикаторов (`pl-8`). */
  inset?: boolean;
};

/** Заголовок группы. */
export function DropdownMenuLabel(props: DropdownMenuLabelProps) {
  const [local, rest] = splitProps(props, ["class", "inset"]);

  return (
    <KobalteDropdownMenu.GroupLabel
      data-slot="dropdown-menu-label"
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

export type DropdownMenuSeparatorProps = ComponentProps<typeof KobalteDropdownMenu.Separator>;

/** Разделитель групп: роль `separator`, hairline 1px. */
export function DropdownMenuSeparator(props: DropdownMenuSeparatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.Separator
      data-slot="dropdown-menu-separator"
      class={cn("-mx-1 my-1 h-px bg-border", local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuShortcutProps = ComponentProps<"span">;

/** Подсказка горячей клавиши справа от пункта. */
export function DropdownMenuShortcut(props: DropdownMenuShortcutProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="dropdown-menu-shortcut"
      class={cn("ml-auto mono text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type DropdownMenuSubProps = ComponentProps<typeof KobalteDropdownMenu.Sub>;

/** Подменю: открывается с задержкой 100 мс, чтобы не мешать курсору. */
export function DropdownMenuSub(props: DropdownMenuSubProps) {
  return <KobalteDropdownMenu.Sub overlap {...props} />;
}

export type DropdownMenuSubTriggerProps = ComponentProps<typeof KobalteDropdownMenu.SubTrigger> & {
  /** Отступ слева под колонку иконок и индикаторов (`pl-8`). */
  inset?: boolean;
};

/** Пункт, раскрывающий подменю. */
export function DropdownMenuSubTrigger(props: DropdownMenuSubTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children", "inset"]);

  return (
    <KobalteDropdownMenu.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={local.inset ? "" : undefined}
      class={cn(
        itemClass,
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        local.inset && "pl-8",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      {/* Стрелка — единственная подсказка, что за пунктом есть вложенный уровень. */}
      <ChevronRight class="ml-auto size-4 shrink-0" aria-hidden="true" />
    </KobalteDropdownMenu.SubTrigger>
  );
}

export type DropdownMenuSubContentProps = ComponentProps<typeof KobalteDropdownMenu.SubContent>;

/** Подменю в портале, чтобы прокрутка родительского меню его не обрезала. */
export function DropdownMenuSubContent(props: DropdownMenuSubContentProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDropdownMenu.Portal>
      <KobalteDropdownMenu.SubContent
        data-slot="dropdown-menu-sub-content"
        class={cn(contentClass, "min-w-40", local.class)}
        {...rest}
      />
    </KobalteDropdownMenu.Portal>
  );
}
