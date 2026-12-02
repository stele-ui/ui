import {
  For,
  Show,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  splitProps,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { cn } from "../../lib/cn";

export type ChartPoint = {
  /** Подпись точки по оси X. */
  label: string;
  value: number;
};

export type ChartType = "line" | "area" | "bar";

/** Тон серии. Монохром по умолчанию, цвет — только для статусных рядов. */
export type ChartTone = "default" | "muted" | "success" | "danger";

const TONE_CLASS: Record<ChartTone, string> = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  success: "text-success",
  danger: "text-danger",
};

export type ChartComparison = {
  label: string;
  data: ChartPoint[];
  tone?: ChartTone;
};

export type ChartProps = Omit<ComponentProps<"div">, "children"> & {
  /** Точки ряда слева направо. */
  data: ChartPoint[];
  /** Второй ряд сравнивается по совпадающим подписям оси X. */
  comparison?: ChartComparison;
  /** Подпись основного ряда в легенде и подсказке сравнения. */
  seriesLabel?: string;
  /** Форма ряда: ломаная, площадь или столбцы. */
  type?: ChartType;
  /** Высота области построения в пикселях. */
  height?: number;
  /** Тон серии. */
  tone?: ChartTone;
  /** Сетка по горизонтали. */
  showGrid?: boolean;
  /** Оси и подписи. Отключение оставляет чистый спарклайн. */
  showAxis?: boolean;
  /** Заголовок графика — попадает в доступное имя. */
  label?: string;
  /** Формат подписей значений. */
  valueFormat?: (value: number) => string;
  class?: string;
};

/** Поля вокруг области построения: слева — подписи оси Y, снизу — ось X. */
const AXIS_PADDING = { top: 12, right: 12, bottom: 28, left: 48 } as const;
const PLAIN_PADDING = { top: 12, right: 12, bottom: 12, left: 12 } as const;
const FALLBACK_WIDTH = 600;
const MAX_X_LABELS = 7;
const AXIS_CHAR_WIDTH = 9;

const defaultFormat = (value: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Монохромный график на собственном SVG — без внешних зависимостей.
 *
 * Доступность: `role="img"` и `aria-label` со сводкой данных (точек, минимум,
 * максимум, последнее значение). Тултип доступен не только мышью: SVG
 * фокусируется, стрелки `←`/`→` двигают активную точку, `Home`/`End` —
 * к краям, `Esc` закрывает подсказку.
 *
 * @example
 * ```tsx
 * <Chart data={[{ label: "Пн", value: 12 }, { label: "Вт", value: 18 }]} type="area" />
 * ```
 */
export function Chart(props: ChartProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "data",
    "comparison",
    "seriesLabel",
    "type",
    "height",
    "tone",
    "showGrid",
    "showAxis",
    "label",
    "valueFormat",
  ]);
  const [width, setWidth] = createSignal(FALLBACK_WIDTH);
  const [active, setActive] = createSignal<number | null>(null);
  let container: HTMLDivElement | undefined;

  // Ширину берём у контейнера: SVG рисуется в реальных пикселях, поэтому
  // штрихи и подписи не масштабируются вместе с макетом.
  onMount(() => {
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(container);
    onCleanup(() => observer.disconnect());
  });

  const count = () => local.data.length;
  const height = () => Math.max(local.height ?? 180, 80);
  const format = (value: number) => (local.valueFormat ?? defaultFormat)(value);

  const comparisonPoints = createMemo(() => {
    const byLabel = new Map(local.comparison?.data.map((point) => [point.label, point]));
    return local.data.map((point) => byLabel.get(point.label));
  });
  const comparisonValues = createMemo(() => comparisonPoints().map((point) => point?.value));
  const hasComparison = createMemo(() => comparisonPoints().some(Boolean));
  const comparisonTone = () => TONE_CLASS[local.comparison?.tone ?? "muted"];
  const seriesLabel = () => local.seriesLabel ?? "Основной ряд";

  const bounds = createMemo(() => {
    const values = local.data.map((point) => point.value);
    if (values.length === 0) return { min: 0, max: 1 };
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    for (const value of [...values, ...comparisonValues()]) {
      if (value === undefined) continue;
      if (value < min) min = value;
      if (value > max) max = value;
    }
    // Столбцы растут от нуля: без этого короткий ряд «висел» бы в воздухе.
    if (local.type === "bar") {
      min = Math.min(min, 0);
      max = Math.max(max, 0);
    }
    if (min === max) {
      min -= 1;
      max += 1;
    }
    return { min, max };
  });

  const yValues = createMemo(() => {
    const { min, max } = bounds();
    const steps = 3;
    return Array.from({ length: steps + 1 }, (_, index) => min + ((max - min) * index) / steps);
  });
  const yLabels = createMemo(() => (local.showAxis === false ? [] : yValues().map(format)));
  const padding = createMemo(() => {
    if (local.showAxis === false) return PLAIN_PADDING;
    // У сравниваемых рядов общая шкала. Оставляем место под самую длинную
    // подпись, включая разделитель тысяч и дробную часть.
    const widestLabel = Math.max(0, ...yLabels().map((label) => label.length));
    const labelWidth = widestLabel * AXIS_CHAR_WIDTH + 12;
    const left = clamp(labelWidth, AXIS_PADDING.left, Math.max(AXIS_PADDING.left, width() / 2));
    return { ...AXIS_PADDING, left };
  });
  const plotWidth = () => Math.max(width() - padding().left - padding().right, 1);
  const plotHeight = () => Math.max(height() - padding().top - padding().bottom, 1);

  /** Координата точки по оси X. Для столбцов — центр полосы. */
  const centerAt = (index: number) => {
    const total = count();
    if (total <= 1) return padding().left + plotWidth() / 2;
    if (local.type === "bar") {
      return padding().left + ((index + 0.5) / total) * plotWidth();
    }
    return padding().left + (index / (total - 1)) * plotWidth();
  };

  const yAt = (value: number) => {
    const range = bounds().max - bounds().min;
    return padding().top + (1 - (value - bounds().min) / range) * plotHeight();
  };

  const baseline = () => padding().top + plotHeight();

  const pathFor = (values: (number | undefined)[]) => values
    .map((value, index) => value === undefined
      ? ""
      : `${values[index - 1] === undefined ? "M" : "L"}${centerAt(index).toFixed(1)} ${yAt(value).toFixed(1)}`)
    .join(" ");

  const linePath = () => pathFor(local.data.map((point) => point.value));
  const comparisonPath = () => pathFor(comparisonValues());

  const areaPath = () =>
    count() === 0
      ? ""
      : `${linePath()} L${centerAt(count() - 1).toFixed(1)} ${baseline().toFixed(1)} L${centerAt(0).toFixed(1)} ${baseline().toFixed(1)} Z`;

  const barWidth = () => Math.max((plotWidth() / Math.max(count(), 1)) * 0.6, 2);

  /** Горизонтальные линии сетки с подписями значений. */
  const yTicks = createMemo(() =>
    yValues().map((value, index) => ({ y: yAt(value), label: yLabels()[index] })),
  );

  /** Подписи оси X: не чаще, чем каждые MAX_X_LABELS точек. */
  const xLabels = createMemo(() => {
    if (local.showAxis === false || count() === 0) return [];
    const step = Math.ceil(count() / MAX_X_LABELS);
    return local.data
      .map((point, index) => ({ point, index }))
      .filter(({ index }) => index % step === 0)
      .map(({ point, index }) => ({ label: point.label, x: centerAt(index) }));
  });

  const activePoint = createMemo(() => {
    const index = active();
    return index === null ? undefined : local.data[index];
  });

  const activeComparison = () => comparisonPoints()[active() ?? -1];

  const summary = (values: number[]) => {
    if (values.length === 0) return "нет данных";
    const last = values[values.length - 1] ?? 0;
    const min = values.reduce((result, value) => Math.min(result, value));
    const max = values.reduce((result, value) => Math.max(result, value));
    return `Точек: ${values.length}. Минимум: ${format(min)}. Максимум: ${format(max)}. Последнее значение: ${format(last)}.`;
  };

  const ariaLabel = () => {
    const primary = summary(local.data.map((point) => point.value));
    if (!hasComparison()) return [local.label, primary].filter(Boolean).join(". ");
    const secondary = summary(comparisonValues().filter((value) => value !== undefined));
    return [local.label, `${seriesLabel()}. ${primary}`, `${local.comparison?.label}. ${secondary}`]
      .filter(Boolean)
      .join(" ");
  };

  const handlePointerMove = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    if (count() === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const x = ((event.clientX - rect.left) / rect.width) * width();
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    for (let index = 0; index < count(); index += 1) {
      const current = Math.abs(centerAt(index) - x);
      if (current < distance) {
        distance = current;
        nearest = index;
      }
    }
    setActive(nearest);
  };

  const handleKeyDown: JSX.EventHandler<SVGSVGElement, KeyboardEvent> = (event) => {
    const total = count();
    if (total === 0) return;
    const current = active() ?? total - 1;
    const move = (index: number) => {
      event.preventDefault();
      setActive(clamp(index, 0, total - 1));
    };

    if (event.key === "ArrowRight") move(current + 1);
    else if (event.key === "ArrowLeft") move(current - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(total - 1);
    else if (event.key === "Escape") setActive(null);
  };

  return (
    <div
      ref={container}
      data-slot="chart"
      class={cn("relative w-full", TONE_CLASS[local.tone ?? "default"], local.class)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setActive(null)}
      {...rest}
    >
      <Show
        when={count() > 0}
        fallback={
          <p
            data-slot="chart-empty"
            class="flex items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
            style={{ height: `${height()}px` }}
          >
            Нет данных
          </p>
        }
      >
        <svg
          data-slot="chart-svg"
          role="img"
          aria-label={ariaLabel()}
          tabindex="0"
          width={width()}
          height={height()}
          viewBox={`0 0 ${width()} ${height()}`}
          class="block w-full touch-none"
          onKeyDown={handleKeyDown}
          onFocus={() => setActive(count() - 1)}
          onBlur={() => setActive(null)}
        >
          {/* Сетка: тот же hairline-тон, что и границы кита. */}
          <Show when={local.showGrid ?? true}>
            <For each={yTicks()}>
              {(tick) => (
                <line
                  x1={padding().left}
                  x2={width() - padding().right}
                  y1={tick.y}
                  y2={tick.y}
                  class="stroke-grid-line"
                  stroke-width="1"
                />
              )}
            </For>
          </Show>

          <Show when={local.showAxis ?? true}>
            <For each={yTicks()}>
              {(tick) => (
                <text
                  x={padding().left - 8}
                  y={tick.y}
                  text-anchor="end"
                  dominant-baseline="middle"
                  class="fill-muted-foreground font-mono text-sm tabular-nums"
                >
                  {tick.label}
                </text>
              )}
            </For>
            <For each={xLabels()}>
              {(item) => (
                <text
                  x={item.x}
                  y={height() - 8}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-sm"
                >
                  {item.label}
                </text>
              )}
            </For>
            <line
              x1={padding().left}
              x2={width() - padding().right}
              y1={baseline()}
              y2={baseline()}
              class="stroke-border"
              stroke-width="1"
            />
          </Show>

          <Show when={local.type === "area"}>
            <path d={areaPath()} class="fill-current opacity-10" />
          </Show>

          <Show when={local.type === "bar"} fallback={
            <path
              d={linePath()}
              class="fill-none stroke-current"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
          }>
            <For each={local.data}>
              {(point, index) => (
                <rect
                  x={centerAt(index()) - barWidth() / 2}
                  y={Math.min(yAt(point.value), yAt(0))}
                  width={barWidth()}
                  height={Math.max(Math.abs(yAt(0) - yAt(point.value)), 1)}
                  class="fill-current"
                />
              )}
            </For>
          </Show>

          <Show when={hasComparison()}>
            <path
              data-slot="chart-comparison"
              d={comparisonPath()}
              class={cn("fill-none stroke-current", comparisonTone())}
              stroke-width="2"
              stroke-dasharray="4 4"
              stroke-linecap="round"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
            <For each={comparisonPoints()}>
              {(point, index) => (
                <Show when={point}>
                  {(value) => (
                    <circle
                      cx={centerAt(index())}
                      cy={yAt(value().value)}
                      r="2"
                      class={cn("fill-current", comparisonTone())}
                    />
                  )}
                </Show>
              )}
            </For>
          </Show>

          {/* Активная точка: вертикальная направляющая и маркер. */}
          <Show when={activePoint()}>
            {(point) => (
              <g data-slot="chart-active">
                <line
                  x1={centerAt(active() ?? 0)}
                  x2={centerAt(active() ?? 0)}
                  y1={padding().top}
                  y2={baseline()}
                  class="stroke-foreground opacity-30"
                  stroke-width="1"
                />
                <circle
                  cx={centerAt(active() ?? 0)}
                  cy={yAt(point().value)}
                  r="3"
                  class="fill-current"
                />
                <Show when={activeComparison()}>
                  {(value) => (
                    <circle
                      cx={centerAt(active() ?? 0)}
                      cy={yAt(value().value)}
                      r="3"
                      class={cn("fill-current", comparisonTone())}
                    />
                  )}
                </Show>
              </g>
            )}
          </Show>
        </svg>

        <Show when={hasComparison()}>
          <ul data-slot="chart-legend" class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground">
            <li class="flex items-center gap-2">
              <span aria-hidden="true" class={cn("w-5 border-t-2 border-current", TONE_CLASS[local.tone ?? "default"])} />
              {seriesLabel()}
            </li>
            <li class="flex items-center gap-2">
              <span aria-hidden="true" class={cn("w-5 border-t-2 border-dashed border-current", comparisonTone())} />
              {local.comparison?.label}
            </li>
          </ul>
        </Show>

        <Show when={activePoint()}>
          {(point) => (
            <div
              data-slot="chart-tooltip"
              class={cn(
                "pointer-events-none absolute top-0 z-10 max-w-full rounded-xs border border-border bg-popover px-2 py-1 text-sm text-popover-foreground shadow-popover",
                hasComparison() ? "right-0 grid gap-1" : "flex items-baseline gap-2 whitespace-nowrap",
              )}
              style={hasComparison() ? undefined : {
                left: `${clamp(centerAt(active() ?? 0), 48, Math.max(width() - 48, 48))}px`,
                transform: "translateX(-50%)",
              }}
            >
              <span class="label-mono">{point().label}</span>
              <Show when={hasComparison()} fallback={
                <span class="mono">{format(point().value)}</span>
              }>
                <dl class="grid grid-cols-[1fr_auto] items-baseline gap-x-3">
                  <dt>{seriesLabel()}</dt>
                  <dd class="mono text-right">{format(point().value)}</dd>
                  <dt>{local.comparison?.label}</dt>
                  <dd class="mono text-right">
                    <Show when={activeComparison()} fallback="—">
                      {(value) => <>{format(value().value)}</>}
                    </Show>
                  </dd>
                </dl>
              </Show>
            </div>
          )}
        </Show>
      </Show>
    </div>
  );
}
