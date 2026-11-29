import { For, Show, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Заглушка загрузки. Пульсация — единственный сигнал «здесь будет контент»,
 * поэтому она гасится при `prefers-reduced-motion`: статичный блок читается
 * спокойнее, чем мигающий.
 */
export const skeletonVariants = cva("bg-muted animate-pulse motion-reduce:animate-none", {
  variants: {
    variant: {
      /** Прямоугольник под картинку, график, медиа. */
      block: "h-4 w-full rounded-xs",
      /** Строка текста: высота совпадает с строкой 14px/20px. */
      text: "h-4 w-full rounded-xs",
      /** Круг под аватар. */
      circle: "size-10 rounded-full",
    },
  },
  defaultVariants: {
    variant: "block",
  },
});

export type SkeletonProps = ComponentProps<"div"> &
  VariantProps<typeof skeletonVariants> & {
    class?: string;
    /** Сколько строк рисовать в варианте `text`. Последняя строка короче — так силуэт похож на абзац. */
    lines?: number;
  };

/**
 * Скелетон: показывает структуру контента, пока он грузится.
 *
 * Разметка помечена `aria-hidden="true"` целиком — скринридеру шум от
 * заглушек не нужен, он получит готовый контент и `aria-busy` контейнера.
 *
 * @example
 * ```tsx
 * <div class="flex items-center gap-3">
 *   <Skeleton variant="circle" />
 *   <Skeleton variant="text" lines={3} class="flex-1" />
 * </div>
 * ```
 */
export function Skeleton(props: SkeletonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "lines"]);

  // Многострочность имеет смысл только у текста: круг и блок — одиночные.
  const lines = () => (local.variant === "text" ? Math.max(1, Math.trunc(local.lines ?? 1)) : 1);

  return (
    <Show
      when={lines() > 1}
      fallback={
        <div
          data-slot="skeleton"
          aria-hidden="true"
          class={cn(skeletonVariants({ variant: local.variant }), local.class)}
          {...rest}
        />
      }
    >
      <div
        data-slot="skeleton"
        aria-hidden="true"
        class={cn("flex w-full flex-col gap-2", local.class)}
        {...rest}
      >
        <For each={Array.from({ length: lines() }, (_, index) => index)}>
          {(index) => (
            <div
              data-slot="skeleton-line"
              class={cn(
                skeletonVariants({ variant: "text" }),
                index === lines() - 1 && "w-2/3",
              )}
            />
          )}
        </For>
      </div>
    </Show>
  );
}
