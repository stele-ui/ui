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
 * Context Menu Stele UI — меню правого клика. Раскрывается у курсора (или по
 * Shift+F10 с клавиатуры), клавиатурная навигация, typeahead и подменю с
 * задержкой приходят из Kobalte.
 *
 * @example
 * ```tsx
 * <ContextMenu>
 *   <ContextMenuTrigger>Правый клик по этой области</ContextMenuTrigger>
 *   <ContextMenuContent>
 *     <ContextMenuItem onSelect={copy}>Копировать</ContextMenuItem>
 *   </ContextMenuContent>
 * </ContextMenu>
 * ```
 */

/** Корень меню: `onOpenChange`, `placement`, `gutter`. */
export const ContextMenu = KobalteContextMenu;
export type ContextMenuProps = ComponentProps<typeof ContextMenu>;

/** Портал в `document.body`. */
export const ContextMenuPortal = KobalteContextMenu.Portal;

const checkableItemClass = `${itemClass} pl-8`;

export type ContextMenuTriggerProps = Omit<
  ComponentProps<typeof KobalteContextMenu.Trigger>,
  "onKeyDown"
> & {
  class?: string;
  /** Вызывается перед встроенной обработкой Shift+F10. */
  onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>;
};

/**
 * Область, в которой работает правый клик. Пунктирная рамка — подсказка, что
 * здесь есть контекстное меню; для своих поверхностей переопределяйте `class`.
 *
 * Kobalte открывает меню только событием `contextmenu`, поэтому Shift+F10 и
 * клавишу «Меню» обрабатываем сами — иначе с клавиатуры в меню не попасть
 * (WAI-ARIA APG требует именно это сочетание). Обработчик живёт на области,
 * поэтому область обязана быть фокусируемой: `tabindex="0"` по умолчанию.
 * Своя поверхность (строка таблицы, канвас) может переопределить его —
 * например, `tabindex={-1}`, если фокус уже держит вложенный элемент.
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

/** Содержимое меню вместе с порталом. */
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
    /** Декоративная иконка перед подписью. */
    icon?: JSX.Element;
  };

/** Пункт меню. `onSelect` вызывается мышью и с клавиатуры. */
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

/** Пункт-флажок: состояние приходит в `data-checked` и `aria-checked`. */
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

/** Группа радиопунктов. */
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

/** Радиопункт: один выбор из группы. */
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

/** Индикатор отметки: рендерится только у выбранного пункта. */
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

/** Группа пунктов; метка обязана жить внутри неё. */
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
  /** Отступ слева под колонку иконок и индикаторов (`pl-8`). */
  inset?: boolean;
};

/** Заголовок группы. Kobalte связывает его с группой через `aria-labelledby`. */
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

/** Разделитель групп: роль `separator`, hairline 1px. */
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

/** Подсказка горячей клавиши справа от пункта. */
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

/** Подменю: открывается с задержкой 100 мс. */
export function ContextMenuSub(props: ContextMenuSubProps) {
  // На узком экране подменю может перекрыть край родителя, чтобы остаться видимым.
  return <KobalteContextMenu.Sub overlap {...props} />;
}

export type ContextMenuSubTriggerProps = ComponentProps<typeof KobalteContextMenu.SubTrigger> & {
  /** Отступ слева под колонку иконок и индикаторов (`pl-8`). */
  inset?: boolean;
  /** Декоративная иконка перед подписью. */
  icon?: JSX.Element;
};

/** Пункт, раскрывающий подменю. */
export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children", "inset", "icon"]);
  const inset = () => local.inset && local.icon == null;

  return (
    <KobalteContextMenu.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset() ? "" : undefined}
      class={cn(
        itemClass,
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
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

/** Подменю в портале, чтобы прокрутка родительского меню его не обрезала. */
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
