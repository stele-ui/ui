import { splitProps, type ComponentProps } from "solid-js";
import { Separator as KobalteSeparator } from "@kobalte/core/separator";
import { cn } from "../../lib/cn";

export type SeparatorProps = ComponentProps<"div"> & {
  /** `horizontal` — линия между блоками, `vertical` — разделитель внутри строки. */
  orientation?: "horizontal" | "vertical";
  /** Декоративный разделитель скрыт от скринридеров (`role="none"`). */
  decorative?: boolean;
};

/**
 * Hairline-разделитель 1px. По умолчанию смысловой: `role="separator"` и
 * `aria-orientation="vertical"` для вертикального, как требует ARIA.
 *
 * Отрисовываем `div`, а не `hr`: `hr` в тёмной теме и внутри flex-строк
 * ведёт себя по-разному в разных браузерах, а нам нужен предсказуемый
 * 1px-бордер на токене `--border`.
 *
 * @example
 * ```tsx
 * <Separator />
 * <Separator orientation="vertical" class="h-4" />
 * ```
 */
export function Separator(props: SeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "orientation", "decorative"]);

  return (
    <KobalteSeparator
      as="div"
      data-slot="separator"
      orientation={local.orientation ?? "horizontal"}
      // Kobalte ставит role="separator" только для не-`hr`, поэтому задаём
      // семантику руками — она одинакова для обеих ориентаций.
      role={local.decorative ? "none" : "separator"}
      aria-orientation={local.decorative ? undefined : local.orientation === "vertical" ? "vertical" : undefined}
      class={cn(
        "shrink-0 border-border bg-border",
        local.orientation === "vertical" ? "h-full w-px self-stretch" : "h-px w-full",
        local.class,
      )}
      {...rest}
    />
  );
}
