import { splitProps, type ComponentProps } from "solid-js";
import { ChevronRight } from "lucide-solid";
import { Menubar as KobalteMenubar } from "@kobalte/core/menubar";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import {
  menuContentSurface as contentClass,
  menuItemSurface as itemClass,
  menuItemVariants,
} from "../../lib/surfaces";

/**
 * Menubar Stele UI — строка меню одного приложения: «Файл», «Правка», «Вид».
 * Внутри каждого меню работают те же правила, что в выпадающем: стрелки,
 * Home/End, typeahead, подменю с задержкой; между меню переключают стрелки
 * влево-вправо.
 *
 * `MenubarTrigger` не использует `buttonVariants`: пункт строки меню — это
 * плоская подпись, которая подсвечивается фоном `bg-accent`, а не кнопка.
 *
 * @example
 * ```tsx
 * <Menubar>
 *   <MenubarMenu>
 *     <MenubarTrigger>Файл</MenubarTrigger>
 *     <MenubarContent>
 *       <MenubarItem>Новый файл</MenubarItem>
 *     </MenubarContent>
 *   </MenubarMenu>
 * </Menubar>
 * ```
 */

export type MenubarProps = ComponentProps<typeof KobalteMenubar>;

/** Корень строки меню: контейнер для нескольких `MenubarMenu`. */
export function Menubar(props: MenubarProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar
      data-slot="menubar"
      class={cn(
        "flex h-control-md items-center gap-1 rounded-md border border-border bg-card p-1",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Одно меню строки: связывает триггер и содержимое. */
export const MenubarMenu = KobalteMenubar.Menu;
export type MenubarMenuProps = ComponentProps<typeof MenubarMenu>;

/** Портал в `document.body`. */
export const MenubarPortal = KobalteMenubar.Portal;

const checkableItemClass = `${itemClass} pl-8`;

export type MenubarTriggerProps = ComponentProps<typeof KobalteMenubar.Trigger>;

/** Пункт строки меню: подпись, раскрывающая своё меню. */
export function MenubarTrigger(props: MenubarTriggerProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.Trigger
      data-slot="menubar-trigger"
      class={cn(
        "flex h-control-sm cursor-default select-none items-center rounded-sm px-2 text-sm font-bold",
        "outline-none transition-colors duration-fast",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MenubarContentProps = ComponentProps<typeof KobalteMenubar.Content>;

/** Содержимое меню вместе с порталом. */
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

/** Пункт меню. */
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

/** Пункт-флажок. */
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

/** Группа радиопунктов. */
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

/** Радиопункт. */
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

/** Индикатор отметки: рендерится только у выбранного пункта. */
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

/** Группа пунктов; метка обязана жить внутри неё. */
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

export type MenubarLabelProps = ComponentProps<typeof KobalteMenubar.GroupLabel>;

/** Заголовок группы. */
export function MenubarLabel(props: MenubarLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.GroupLabel
      data-slot="menubar-label"
      class={cn("px-2 py-1.5 text-sm font-bold tracking-[0.02em] text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type MenubarSeparatorProps = ComponentProps<typeof KobalteMenubar.Separator>;

/** Разделитель групп: роль `separator`. */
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

/** Подсказка горячей клавиши справа от пункта. */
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

/** Подменю. */
export function MenubarSub(props: MenubarSubProps) {
  return <KobalteMenubar.Sub {...props} />;
}

export type MenubarSubTriggerProps = ComponentProps<typeof KobalteMenubar.SubTrigger>;

/** Пункт, раскрывающий подменю. */
export function MenubarSubTrigger(props: MenubarSubTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteMenubar.SubTrigger
      data-slot="menubar-sub-trigger"
      class={cn(
        itemClass,
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      {/* Стрелка — единственная подсказка, что за пунктом есть вложенный уровень. */}
      <ChevronRight class="ml-auto size-4 shrink-0" aria-hidden="true" />
    </KobalteMenubar.SubTrigger>
  );
}

export type MenubarSubContentProps = ComponentProps<typeof KobalteMenubar.SubContent>;

/** Содержимое подменю. */
export function MenubarSubContent(props: MenubarSubContentProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteMenubar.SubContent
      data-slot="menubar-sub-content"
      class={cn(contentClass, "min-w-40", local.class)}
      {...rest}
    />
  );
}
