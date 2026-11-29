import { splitProps, type ComponentProps } from "solid-js";
import { LoaderCircle } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Размеры индикатора. Вращение гасится при `prefers-reduced-motion`:
 * дуга остаётся видимой, но перестаёт крутиться — иначе интерфейс
 * превращается в источник раздражения.
 */
export const spinnerVariants = cva("animate-spin motion-reduce:animate-none", {
  variants: {
    size: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type SpinnerProps = ComponentProps<"span"> &
  VariantProps<typeof spinnerVariants> & {
    class?: string;
    /** Текст для скринридера. По умолчанию — «Загрузка». */
    label?: string;
  };

/**
 * Индикатор ожидания. Несёт `role="status"`, поэтому появление спиннера
 * озвучивается, а не остаётся немой анимацией.
 *
 * @example
 * ```tsx
 * <Spinner size="sm" label="Сохраняем изменения" />
 * ```
 */
export function Spinner(props: SpinnerProps) {
  const [local, rest] = splitProps(props, ["class", "size", "label"]);

  const label = () => local.label ?? "Загрузка";

  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label={label()}
      class={cn("inline-flex items-center justify-center text-muted-foreground", local.class)}
      {...rest}
    >
      <LoaderCircle
        data-slot="spinner-icon"
        aria-hidden="true"
        class={spinnerVariants({ size: local.size })}
      />
      {/* Текстовая копия для случаев, когда aria-label не доходит: role=status читает содержимое. */}
      <span class="sr-only">{label()}</span>
    </span>
  );
}
