import { For, Show, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Заглушка загрузки. Пульсация — единственный сигнал «здесь будет контент»,
 * поэтому она гасится при `prefers-reduced-motion`: статичный блок читается
 * спокойнее, чем мигающий.
 */
export const skeletonVariants = cva("", {
  variants: {
    variant: {
      /** Прямоугольник под картинку, график, медиа: высоту задаёт потребитель. */
      block: "h-4 w-full rounded-xs bg-muted animate-pulse motion-reduce:animate-none",
      /** Строка текста: корень — колонка строк, каждая ровно в строку 14/20px. */
      text: "flex w-full flex-col",
      /** Круг под аватар. */
      circle: "size-10 shrink-0 rounded-full bg-muted animate-pulse motion-reduce:animate-none",
    },
  },
  defaultVariants: {
    variant: "block",
  },
});

/**
 * Строка текста — слот высотой в строку `text-sm` (14px/20px) с полосой
 * внутри. Полоса ниже строки: между соседними полосами остаётся просвет,
 * поэтому абзац читается как абзац, а не как сплошной прямоугольник.
 */
const LINE_CLASS = "flex h-5 w-full items-center";
const BAR_CLASS = "h-3 w-full rounded-xs bg-muted animate-pulse motion-reduce:animate-none";

export type SkeletonProps = ComponentProps<"div"> &
  VariantProps<typeof skeletonVariants> & {
    class?: string;
    /** Сколько строк рисовать в варианте `text`. Последняя строка короче — так силуэт похож на абзац. */
    lines?: number;
  };

/**
 * Скелетон: показывает структуру контента, пока он грузится.
 *
 * Метрика важнее украшения: строка варианта `text` занимает ровно 20px —
 * столько же, сколько строка текста 14px/20px. Поэтому абзац из трёх строк
 * и его заглушка совпадают по высоте, и в момент подстановки данных вёрстка
 * не прыгает. По той же причине у колонки нет `gap`: просвет даёт не отступ,
 * а разница между строкой и полосой.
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
      when={local.variant === "text"}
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
        class={cn(skeletonVariants({ variant: "text" }), local.class)}
        {...rest}
      >
        <For each={Array.from({ length: lines() }, (_, index) => index)}>
          {(index) => (
            <div
              data-slot="skeleton-line"
              class={cn(LINE_CLASS, lines() > 1 && index === lines() - 1 && "w-2/3")}
            >
              <span data-slot="skeleton-bar" class={BAR_CLASS} />
            </div>
          )}
        </For>
      </div>
    </Show>
  );
}
