import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type ButtonGroupProps = Omit<ComponentProps<"div">, "role"> & {
  orientation?: "horizontal" | "vertical";
  class?: string;
};

/**
 * Склейка кнопок в один контрол: общая рамка без удвоения (`-ml-px`) и
 * скругления только по краям.
 *
 * Внутри — обычные `Button`: группа не навязывает им варианты, а лишь снимает
 * лишние границы. Наведение и фокус поднимают кнопку по `z-index`, иначе
 * соседняя рамка перекрывает подсветку.
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const [local, rest] = splitProps(props, ["class", "orientation"]);

  return (
    <div
      data-slot="button-group"
      data-orientation={local.orientation ?? "horizontal"}
      role="group"
      class={cn(
        "inline-flex w-fit items-stretch",
        local.orientation === "vertical" ? "flex-col" : "flex-row",
        // Скругления и «склейка»: у средних кнопок радиус 0, у крайних — по краям.
        "[&>[data-slot=button]]:rounded-none",
        "[&>[data-slot=button]:hover]:z-10",
        "[&>[data-slot=button]:focus-visible]:z-10",
        local.orientation === "vertical"
          ? "[&>[data-slot=button]:not(:first-child)]:-mt-px [&>[data-slot=button]:first-child]:rounded-t-md [&>[data-slot=button]:last-child]:rounded-b-md"
          : "[&>[data-slot=button]:not(:first-child)]:-ml-px [&>[data-slot=button]:first-child]:rounded-l-md [&>[data-slot=button]:last-child]:rounded-r-md",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Вертикальная hairline-линия между кнопками разных смысловых групп. */
export function ButtonGroupSeparator(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="button-group-separator"
      role="separator"
      aria-orientation="vertical"
      class={cn("w-px shrink-0 self-stretch bg-border", local.class)}
      {...rest}
    />
  );
}

/** Текстовая плашка внутри ряда кнопок: «или», единицы измерения, счётчик. */
export function ButtonGroupText(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="button-group-text"
      class={cn(
        "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3",
        "font-sans text-sm text-muted-foreground [&_svg]:size-4",
        local.class,
      )}
      {...rest}
    />
  );
}
