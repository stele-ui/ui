import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Строка списка. `relative` в базовых классах — не декор: на нём держится
 * «растянутая ссылка» (`after:absolute after:inset-0`), которой потребитель
 * делает строку кликабельной, не превращая её в `<div onClick>`.
 */
export const itemVariants = cva(
  [
    // `group/item` нужен слотам: по нему `ItemStart` узнаёт, есть ли в строке
    // описание, и выравнивается по заголовку, а не по центру двух строк.
    "group/item relative flex items-center gap-3 rounded-md border border-transparent px-3 py-2.5",
    "text-sm text-foreground transition-colors duration-base ease-out",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        /** Подложка --surface: строка «шапки» списка или закреплённая запись. */
        muted: "bg-surface",
        /** Строка с hairline-границей — когда список без разделителей. */
        bordered: "border-border bg-card",
      },
      /** Подсветка наведения; выключена у статичных строк, чтобы не мигали. */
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
    /** Выбранная строка: подсветка `bg-accent` и `data-state="selected"`. */
    selected?: boolean;
    disabled?: boolean;
  };

/**
 * Строка списка со слотами `start` / `content` / `end`.
 *
 * @example
 * ```tsx
 * <ItemGroup>
 *   <Item selected>
 *     <ItemStart><FileText aria-hidden="true" /></ItemStart>
 *     <ItemContent>
 *       <ItemTitle>Контракт</ItemTitle>
 *       <ItemDescription>Обновлён сегодня</ItemDescription>
 *     </ItemContent>
 *     <ItemEnd>12 КБ</ItemEnd>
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

/** Обёртка списка: убирает маркеры и задаёт шаг между строками. */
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

/** Слот начала строки: иконка, аватар, чекбокс. */
export function ItemStart(props: ItemStartProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-start"
      class={cn(
        "flex shrink-0 items-center text-muted-foreground",
        // У строки с описанием иконка встаёт на строку заголовка: по центру
        // двух строк она читается как подпись к описанию.
        "group-has-[[data-slot=item-description]]/item:mt-0.5",
        "group-has-[[data-slot=item-description]]/item:self-start",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ItemContentProps = ComponentProps<"div">;

/** Содержимое строки: заголовок, описание, метаданные. */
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

/** Заголовок строки. */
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

/** Второстепенная строка под заголовком. */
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

/** Слот конца строки: цена, дата, действие. */
export function ItemEnd(props: ItemEndProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="item-end"
      class={cn(
        // `min-w-0` без `shrink-0`: длинный заголовок не выдавливает метаданные
        // за край, а неразрывное значение обрезается многоточием.
        "ms-auto flex min-w-0 items-center gap-2 text-muted-foreground",
        "[&>*]:min-w-0 [&>*]:truncate",
        local.class,
      )}
      {...rest}
    />
  );
}
