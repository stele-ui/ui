import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Базовая раскладка кита: поток с шагом из шкалы отступов.
 *
 * Шаги намеренно крупные (2/4/8/12/16/24px) — это ступени, а не «на глаз»:
 * вся вертикальная ритмика страниц собирается из `gap="sm|md|lg"`, чтобы
 * секции разных страниц не разъезжались по отступам.
 */
export const stackVariants = cva("flex", {
  variants: {
    direction: {
      vertical: "flex-col",
      horizontal: "flex-row",
    },
    gap: {
      none: "gap-0",
      xs: "gap-1",
      sm: "gap-2",
      md: "gap-3",
      lg: "gap-4",
      xl: "gap-6",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
    },
    wrap: {
      true: "flex-wrap",
      false: "flex-nowrap",
    },
  },
  defaultVariants: {
    direction: "vertical",
    gap: "md",
    align: "stretch",
    justify: "start",
    wrap: false,
  },
});

export type StackProps = ComponentProps<"div"> &
  VariantProps<typeof stackVariants> & {
    /** Отступы по логической оси — работают и в RTL. */
    class?: string;
  };

/**
 * Поток элементов: вертикальный по умолчанию, горизонтальный через
 * `direction="horizontal"`.
 *
 * @example
 * ```tsx
 * <Stack gap="lg">
 *   <PageHeader title="Компоненты" />
 *   <Stack direction="horizontal" gap="sm" align="center">
 *     <Button>Создать</Button>
 *     <Button variant="ghost">Фильтр</Button>
 *   </Stack>
 * </Stack>
 * ```
 */
export function Stack(props: StackProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "direction",
    "gap",
    "align",
    "justify",
    "wrap",
  ]);

  return (
    <div
      data-slot="stack"
      class={cn(
        stackVariants({
          direction: local.direction,
          gap: local.gap,
          align: local.align,
          justify: local.justify,
          wrap: local.wrap,
        }),
        local.class,
      )}
      {...rest}
    />
  );
}
