import { createMemo, createSignal, splitProps, type ComponentProps } from "solid-js";
import { Portal } from "solid-js/web";
import { NavigationMenu as KobalteNavigationMenu } from "@kobalte/core/navigation-menu";
import { ChevronDown } from "lucide-solid";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Стиль пункта верхнего уровня. Экспортируется отдельно: ссылку роутера
 * (`<A href>`) оформляют тем же классом, что и триггер меню.
 *
 * Высота одна на все пункты полосы (36px): пункт с панелью и ссылка рядом
 * стоят на одной линии, а не «дышат» вокруг базовой линии текста.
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
  /** Пункт ведёт на текущую страницу: `aria-current="page"` и подсветка `bg-tag`. */
  current?: boolean;
};
export type NavigationMenuLinkProps = ComponentProps<typeof KobalteNavigationMenu.Trigger> & {
  /** Ссылка ведёт на текущую страницу: `aria-current="page"` и подсветка `bg-tag`. */
  current?: boolean;
};

/**
 * Меню верхнего уровня: полоса пунктов с выпадающими панелями.
 *
 * Поведение и ARIA — Kobalte: пункты открываются по наведению и с клавиатуры
 * (стрелки, Home/End), закрываются по Escape, активный пункт помечается
 * `aria-current="page"` и подсвечивается `bg-tag`.
 *
 * @example
 * ```tsx
 * <NavigationMenu>
 *   <NavigationMenuMenu>
 *     <NavigationMenuTrigger>Продукт</NavigationMenuTrigger>
 *     <NavigationMenuContent>
 *       <NavigationMenuItem href="/docs">Документация</NavigationMenuItem>
 *     </NavigationMenuContent>
 *   </NavigationMenuMenu>
 *   <NavigationMenuLink href="/pricing">Цены</NavigationMenuLink>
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
    // У Kobalte позиционер общий для всех пунктов. Смена активного пункта
    // должна обновлять его якорь, даже если размеры обеих панелей одинаковы.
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
      // Kobalte отдаёт класс и data-атрибуты внутреннему `<ul role="menubar">`,
      // а `<nav>` остаётся обёрткой без стилей. Маркеры и отступы списка
      // гасим здесь: в текстовом контейнере (`.prose`) `<ul>` получает
      // `list-style: disc` и точку слева от первого пункта.
      class={cn(
        "m-0 flex list-none flex-wrap items-center gap-1 p-0",
        "[&>li]:m-0 [&>li]:list-none [&>li]:relative",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      {/* Портал выводит общий слой за пределы прокручиваемых обёрток. */}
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

/** Группа «триггер + панель». */
export function NavigationMenuMenu(props: NavigationMenuMenuProps) {
  return <KobalteNavigationMenu.Menu data-slot="navigation-menu-menu" {...props} />;
}

/** Кнопка, раскрывающая панель. */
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

/** Выпадающая панель. Живёт в портале и рендерится в общий viewport меню. */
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
 * Пункт внутри панели — настоящая ссылка (`<a>`) с ролью `menuitem`:
 * скринридер объявляет её пунктом меню, клавиатура ходит стрелками.
 * Длинный заголовок переносится, а не вылезает за панель.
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
        "data-[highlighted]:bg-accent data-[highlighted]:text-foreground",
        "aria-[current=page]:bg-tag aria-[current=page]:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Ссылка верхнего уровня: пункт, у которого нет панели, а есть `href`.
 * Разметку и roving tabindex даёт Kobalte, поэтому стрелки работают и здесь.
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
