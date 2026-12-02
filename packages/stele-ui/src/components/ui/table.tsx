import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type TableProps = ComponentProps<"table"> & { class?: string };
export type TableHeaderProps = ComponentProps<"thead"> & { class?: string };
export type TableBodyProps = ComponentProps<"tbody"> & { class?: string };
export type TableFooterProps = ComponentProps<"tfoot"> & { class?: string };
export type TableRowProps = ComponentProps<"tr"> & { class?: string };
export type TableHeadProps = ComponentProps<"th"> & { class?: string };
export type TableCellProps = ComponentProps<"td"> & { class?: string };
export type TableCaptionProps = ComponentProps<"caption"> & { class?: string };

/**
 * Примитивы таблицы: только разметка, без логики.
 *
 * Шапка 44px на `bg-surface`,
 * строки 56px, hairline-разделители `border-border`, зебры нет, выделенная
 * строка — `bg-surface`.
 *
 * `border-separate border-spacing-0` вместо `border-collapse: collapse`:
 * в схлопнутой модели границы принадлежат таблице, и `sticky`-шапка при
 * скролле теряет нижнюю линию. При раздельных границах hairline-разделители
 * живут на ячейках и остаются на месте.
 */
export function Table(props: TableProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <table
      data-slot="table"
      class={cn("w-full border-separate border-spacing-0 text-sm text-foreground", local.class)}
      {...rest}
    />
  );
}

/** Шапка таблицы: служебная строка, которая не участвует в выделении. */
export function TableHeader(props: TableHeaderProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <thead data-slot="table-header" class={cn(local.class)} {...rest} />;
}

/** Тело таблицы: строки данных. */
export function TableBody(props: TableBodyProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <tbody data-slot="table-body" class={cn(local.class)} {...rest} />;
}

/** Подвал: итоги и агрегаты. Отделён от тела линией и подложкой `bg-surface`. */
export function TableFooter(props: TableFooterProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <tfoot
      data-slot="table-footer"
      class={cn("[&>tr]:bg-surface [&>tr]:font-semibold [&>td]:border-b-0", local.class)}
      {...rest}
    />
  );
}

/**
 * Строка таблицы. Выделенное состояние приходит атрибутом `data-state="selected"`
 * (его ставит и `data-table`, и потребитель). Подсветка та же, что при наведении.
 */
export function TableRow(props: TableRowProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <tr
      data-slot="table-row"
      class={cn(
        "h-row transition-colors duration-base ease-out",
        "hover:bg-surface data-[state=selected]:bg-surface",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Ячейка шапки. `sticky top-(--spacing-header)` держит её под шапкой сайта
 * (56px, токен `--spacing-header`); потребитель может переопределить отступ
 * классом `top-*` — утилита записана через `var()` специально, чтобы
 * `tailwind-merge` видел конфликт и `top-0` действительно побеждал.
 */
export function TableHead(props: TableHeadProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <th
      data-slot="table-head"
      class={cn(
        "label-mono sticky top-[var(--spacing-header)] z-(--z-sticky) h-control-lg border-y border-border bg-surface px-3",
        "text-left align-middle whitespace-nowrap",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Ячейка тела. Числа принято набирать классом `mono` — цифры не «пляшут». */
export function TableCell(props: TableCellProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <td
      data-slot="table-cell"
      class={cn("h-row border-b border-border px-3 align-middle", local.class)}
      {...rest}
    />
  );
}

/** Подпись под таблицей: что в ней за данные и за какой период. */
export function TableCaption(props: TableCaptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <caption
      data-slot="table-caption"
      class={cn("caption-bottom pt-3 text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
