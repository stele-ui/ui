import { Show, splitProps, type ComponentProps } from "solid-js";
import { LoaderCircle } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Размеры индикатора. Вращение гасится при `prefers-reduced-motion`:
 * дуга остаётся видимой, но перестаёт крутиться — иначе интерфейс
 * превращается в источник раздражения.
 */
export const spinnerVariants = cva("", {
  variants: {
    size: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
    },
    variant: {
      circle: "animate-spin motion-reduce:animate-none",
      dots: "grid grid-cols-3 items-center gap-0.5",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "circle",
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
  const [local, rest] = splitProps(props, ["class", "size", "variant", "label"]);

  const label = () => local.label ?? "Загрузка";

  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label={label()}
      class={cn("inline-flex items-center justify-center text-muted-foreground", local.class)}
      {...rest}
    >
      <Show
        when={local.variant === "dots"}
        fallback={
          <LoaderCircle
            data-slot="spinner-icon"
            aria-hidden="true"
            class={spinnerVariants({ size: local.size })}
          />
        }
      >
        <span
          data-slot="spinner-dots"
          aria-hidden="true"
          class={cn(
            spinnerVariants({ variant: "dots", size: local.size }),
            "[&>span]:aspect-square [&>span]:rounded-full [&>span]:bg-current [&>span]:animate-pulse motion-reduce:[&>span]:animate-none",
            "[&>span:nth-child(2)]:[animation-delay:var(--transition-fast)] [&>span:last-child]:[animation-delay:var(--transition-slow)]",
          )}
        >
          <span />
          <span />
          <span />
        </span>
      </Show>
      {/* Текстовая копия для случаев, когда aria-label не доходит: role=status читает содержимое. */}
      <span class="sr-only">{label()}</span>
    </span>
  );
}
