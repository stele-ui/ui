import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { Meter as KobalteMeter } from "@kobalte/core/meter";
import { CircleAlert, CircleCheck, CircleX } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** Толщина полосы измерения — та же шкала, что у `Progress`. */
export const meterTrackVariants = cva("w-full overflow-hidden rounded-xs bg-muted", {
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

/** Три области шкалы, как в нативном `<meter>`: норма, внимание, отклонение. */
export type MeterState = "optimum" | "suboptimal" | "poor";

/** Слово статуса. Без него цвет был бы единственным носителем смысла. */
const STATE_LABELS: Record<MeterState, string> = {
  optimum: "норма",
  suboptimal: "внимание",
  poor: "отклонение",
};

/**
 * Иконка на статус: второй, независимый от цвета носитель смысла —
 * для дальтоников и для печати в оттенках серого.
 */
const STATE_ICONS: Record<MeterState, () => JSX.Element> = {
  optimum: () => <CircleCheck />,
  suboptimal: () => <CircleAlert />,
  poor: () => <CircleX />,
};

const STATE_CLASSES: Record<MeterState, string> = {
  optimum: "text-success",
  suboptimal: "text-warning",
  poor: "text-danger",
};

/**
 * Область шкалы по значению и порогам — алгоритм из спецификации HTML
 * для `<meter>`: `optimum` задаёт, какая сторона диапазона считается нормой.
 */
export function meterState(
  value: number,
  thresholds: { min: number; max: number; low: number; high: number; optimum: number },
): MeterState {
  const { min, max, low, high, optimum } = thresholds;
  const clamped = Math.min(Math.max(value, min), max);

  // Оптимум выше «высокого» порога: чем больше, тем лучше.
  if (optimum > high) {
    if (clamped < low) return "poor";
    return clamped > high ? "optimum" : "suboptimal";
  }

  // Оптимум ниже «низкого» порога: чем меньше, тем лучше.
  if (optimum < low) {
    if (clamped > high) return "poor";
    return clamped < low ? "optimum" : "suboptimal";
  }

  // Оптимум внутри коридора: всё, что вышло за пороги, — плохо.
  return clamped < low || clamped > high ? "poor" : "optimum";
}

/**
 * ARIA-значения измерения вычисляются из `value`/`min`/`max` и порогов,
 * поэтому снаружи они не принимаются.
 */
export type MeterProps = Omit<
  ComponentProps<"div">,
  "children" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext"
> &
  VariantProps<typeof meterTrackVariants> & {
    class?: string;
    /** Текущее значение измерения. */
    value: number;
    /** Нижняя граница шкалы. */
    min?: number;
    /** Верхняя граница шкалы. */
    max?: number;
    /** Порог «мало». */
    low?: number;
    /** Порог «много». */
    high?: number;
    /** Значение, которое считается нормой. */
    optimum?: number;
    /** Подпись измерения: без неё `role="meter"` бессмысленен. */
    label: string;
    /** Единица измерения: «%», «ГБ», «°C». */
    unit?: string;
    /** Своя иконка статуса. `null` — скрыть иконку, оставив текстовый статус. */
    icon?: JSX.Element | null;
    /** Свои названия статусов. По умолчанию — `{ optimum: "норма", suboptimal: "внимание", poor: "отклонение" }`. */
    statusLabels?: Partial<Record<MeterState, string>>;
    /** Своя формулировка для `aria-valuetext`. */
    getValueLabel?: (details: { value: number; min: number; max: number }) => string;
  };

/**
 * Измерение в диапазоне — не задача, а состояние: температура, загрузка
 * диска, уровень заряда. В отличие от `Progress`, у метра есть пороги
 * `low` / `high` / `optimum`, и он сообщает, норма это или отклонение.
 *
 * Смысл несут три вещи сразу: положение заполнения, слово статуса и иконка.
 *
 * @example
 * ```tsx
 * <Meter
 *   label="Загрузка диска"
 *   unit="%"
 *   value={92}
 *   low={60}
 *   high={85}
 *   optimum={30}
 * />
 * ```
 */
export function Meter(props: MeterProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "value",
    "min",
    "max",
    "low",
    "high",
    "optimum",
    "label",
    "unit",
    "icon",
    "size",
    "statusLabels",
    "getValueLabel",
  ]);

  const min = () => local.min ?? 0;
  const max = () => local.max ?? 100;
  const value = () => Math.min(Math.max(local.value, min()), max());

  const thresholds = () => ({
    min: min(),
    max: max(),
    // Пороги по умолчанию совпадают с границами: без них всё считается нормой.
    low: local.low ?? min(),
    high: local.high ?? max(),
    optimum: local.optimum ?? (min() + max()) / 2,
  });

  const state = () => meterState(value(), thresholds());
  const statusLabel = () => local.statusLabels?.[state()] ?? STATE_LABELS[state()];

  // Неразрывный пробел: «92 %» и «6 ГБ» — одно целое, единица не должна
  // переноситься на следующую строку отдельно от числа.
  const valueText = () =>
    local.unit ? `${value()}\u00A0${local.unit}` : `${value()}\u00A0из\u00A0${max()}`;

  const valueLabel = () =>
    local.getValueLabel
      ? local.getValueLabel({ value: value(), min: min(), max: max() })
      : `${valueText()} — ${statusLabel()}`;

  const icon = () => {
    const customIcon = local.icon;
    return customIcon === undefined ? STATE_ICONS[state()]() : customIcon;
  };

  return (
    <KobalteMeter
      data-slot="meter"
      data-state={state()}
      class={cn("flex w-full flex-col gap-1", local.class)}
      value={value()}
      minValue={min()}
      maxValue={max()}
      getValueLabel={valueLabel}
      {...rest}
    >
      <div data-slot="meter-header" class="flex items-baseline justify-between gap-3">
        <KobalteMeter.Label data-slot="meter-label" class="text-sm text-muted-foreground">
          {local.label}
        </KobalteMeter.Label>
        <span data-slot="meter-value" class="mono text-sm text-foreground">
          {valueText()}
        </span>
      </div>

      <KobalteMeter.Track
        data-slot="meter-track"
        class={meterTrackVariants({ size: local.size })}
      >
        {/* Заливка монохромная: цвет статуса оставлен тексту и иконке. */}
        <KobalteMeter.Fill
          data-slot="meter-fill"
          class="h-full w-(--kb-meter-fill-width) rounded-xs bg-foreground"
        />
      </KobalteMeter.Track>

      {/* `m-0`: статус — это `<p>`, и без сброса он ловит отступы абзаца из
          типографики страницы-хозяина и отрывается от полосы. */}
      <p
        data-slot="meter-status"
        class={cn("m-0 flex items-center gap-1.5 text-sm", STATE_CLASSES[state()])}
      >
        {/* Повторный рендер иконки расходует ключи гидратации, которых нет в SSR-разметке. */}
        <Show when={icon()}>
          {(statusIcon) => (
            <span aria-hidden="true" class="[&_svg]:size-4 [&_svg]:shrink-0">
              {statusIcon()}
            </span>
          )}
        </Show>
        <span data-slot="meter-status-label">{statusLabel()}</span>
      </p>
    </KobalteMeter>
  );
}
