import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Контейнер страницы: `width: 100%`, `max-width: 1440px`,
 * `margin-inline: auto`, `padding-inline: 10px`.
 *
 * Значения держим в шкале Tailwind, а не в произвольных пикселях: `px-2.5` —
 * это ровно 10px, `max-w-3xl` — ровно 768px. Единственное исключение —
 * `max-w-page` (1440px из токена `--container-page`): в дефолтной шкале такого шага нет, а 1440 — требование
 * дизайна, поэтому просим у лида токен `--container-page` (см. отчёт).
 */
export const containerVariants = cva("mx-auto w-full px-2.5", {
  variants: {
    size: {
      /** 768px — колонка для текста и форм. */
      narrow: "max-w-3xl",
      /** 1440px — рабочая ширина страниц Stele UI. */
      default: "max-w-page",
      /** 100% — на всю ширину окна (дашборды, таблицы). */
      wide: "max-w-full",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export type ContainerProps = ComponentProps<"div"> & VariantProps<typeof containerVariants>;

/**
 * Горизонтальный контейнер страницы: центрирует содержимое и держит поля
 * 10px по бокам на любой ширине окна.
 *
 * @example
 * ```tsx
 * <Container size="narrow">
 *   <PageHeader title="Компоненты" />
 * </Container>
 * ```
 */
export function Container(props: ContainerProps) {
  const [local, rest] = splitProps(props, ["class", "size"]);

  return (
    <div
      data-slot="container"
      class={cn(containerVariants({ size: local.size }), local.class)}
      {...rest}
    />
  );
}
