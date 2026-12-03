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
 * Table primitives: only markings, no logic.
 *
 * 44px cap on `bg-surface`,
 * Line 56px, hairline dividers `border-border`, zebra no, single-out
 * Line — `bg-surface`.
 *
 * `border-separate border-spacing-0` For `border-collapse: collapse`:
 * in the slammed boundary model the table is owned, and `sticky`- the hat in the
 * The lower line is lost at separate limits of the hailine dividers
 * They are living in cells and remain in place.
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

/** Table hat: Service line that does not participate in the selection. */
export function TableHeader(props: TableHeaderProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <thead data-slot="table-header" class={cn(local.class)} {...rest} />;
}

/** Table Tel: Data lines. */
export function TableBody(props: TableBodyProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <tbody data-slot="table-body" class={cn(local.class)} {...rest} />;
}

/** Basement: summations and aggregates, separated from body by line and substrate `bg-surface`. */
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
 * Table line. The status shown comes with an attribute `data-state="selected"`
 * (which is `data-table`, The light is the same as when you’re in the orientation.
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
 * A box of hats. `sticky top-(--spacing-header)` Keeps her under the website hat
 * (56px, token) `--spacing-header`); the consumer may re-identify the derogation
 * Class `top-*` - is recorded via `var()` Especially to
 * `tailwind-merge` I saw the conflict and `top-0` I really won.
 */
export function TableHead(props: TableHeadProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <th
      data-slot="table-head"
      class={cn(
        "label-mono sticky top-(--spacing-header) z-(--z-sticky) h-control-lg border-y border-border bg-surface px-3",
        "text-left align-middle whitespace-nowrap",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Body cell `mono` – numbers do not dance. */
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

/** Signature under table: what is the data and for what period? */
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
