import { Show, splitProps, type ComponentProps } from "solid-js";
import { Progress as KobalteProgress } from "@kobalte/core/progress";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Полоса прогресса: 4px по умолчанию, подложка `muted`, заполнение
 * `foreground`. Толщина — вариант, а не класс на месте: у одной страницы
 * обычно несколько полос, и они должны совпадать.
 */
export const progressTrackVariants = cva("w-full overflow-hidden rounded-xs bg-muted", {
  variants: {
    size: {
      sm: "h-0.5",
      md: "h-1",
      lg: "h-1.5",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

/**
 * ARIA-значения прогресса вычисляются из `value`/`min`/`max` примитивом
 * Kobalte, поэтому снаружи они не принимаются: иначе разметка и состояние
 * разъехались бы.
 */
export type ProgressProps = Omit<
  ComponentProps<"div">,
  "children" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext"
> &
  VariantProps<typeof progressTrackVariants> & {
    class?: string;
    /** Текущее значение. */
    value?: number;
    /** Нижняя граница диапазона. */
    min?: number;
    /** Верхняя граница диапазона. */
    max?: number;
    /** Длительность неизвестна: полоса пульсирует, `aria-valuenow` не выставляется. */
    indeterminate?: boolean;
    /** Видимая подпись. Она же — доступное имя полосы. */
    label?: string;
    /** Показать процент справа от подписи. */
    showValue?: boolean;
    /** Своя формулировка для `aria-valuetext`. */
    getValueLabel?: (details: { value: number; min: number; max: number }) => string;
  };

/**
 * Прогресс выполнения задачи: `role="progressbar"`, `aria-valuenow/min/max`
 * и корректное недетерминированное состояние, когда значение неизвестно.
 *
 * @example
 * ```tsx
 * <Progress value={64} label="Загрузка файла" showValue />
 * <Progress indeterminate label="Ищем обновления" />
 * ```
 */
export function Progress(props: ProgressProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "value",
    "min",
    "max",
    "indeterminate",
    "size",
    "label",
    "showValue",
    "getValueLabel",
  ]);

  const min = () => local.min ?? 0;
  const max = () => local.max ?? 100;
  const value = () => Math.min(Math.max(local.value ?? 0, min()), max());

  const percent = () => {
    const span = max() - min();
    return span > 0 ? Math.round(((value() - min()) / span) * 100) : 0;
  };

  const valueLabel = () =>
    local.getValueLabel
      ? local.getValueLabel({ value: value(), min: min(), max: max() })
      : `Выполнено ${percent()}%`;

  return (
    <KobalteProgress
      data-slot="progress"
      class={cn("flex w-full flex-col gap-1", local.class)}
      value={value()}
      minValue={min()}
      maxValue={max()}
      indeterminate={local.indeterminate ?? false}
      getValueLabel={valueLabel}
      {...rest}
    >
      <Show when={local.label || local.showValue}>
        {/* Без подписи процент прижимается к правому краю: иначе он висел бы
            над левым краем полосы, где его никто не ждёт. */}
        <div
          data-slot="progress-header"
          class={cn(
            "flex items-baseline gap-3",
            local.label ? "justify-between" : "justify-end",
          )}
        >
          <Show when={local.label}>
            <KobalteProgress.Label
              data-slot="progress-label"
              class="text-sm text-muted-foreground"
            >
              {local.label}
            </KobalteProgress.Label>
          </Show>
          {/* Значение уже озвучено через aria-valuetext — второй раз его читать не нужно. */}
          <Show when={local.showValue && !local.indeterminate}>
            <span data-slot="progress-value" aria-hidden="true" class="mono text-sm text-muted-foreground">
              {percent()}%
            </span>
          </Show>
        </div>
      </Show>

      <KobalteProgress.Track
        data-slot="progress-track"
        class={progressTrackVariants({ size: local.size })}
      >
        <KobalteProgress.Fill
          data-slot="progress-fill"
          class={cn(
            "h-full rounded-xs bg-foreground",
            // Когда длительность неизвестна, ширину взять неоткуда: полоса
            // занимает весь трек и пульсирует, показывая, что работа идёт.
            local.indeterminate
              ? "w-full animate-pulse motion-reduce:animate-none"
              : "w-(--kb-progress-fill-width)",
          )}
        />
      </KobalteProgress.Track>
    </KobalteProgress>
  );
}
