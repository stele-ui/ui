import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-solid";
import { cn } from "../../lib/cn";

const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });

/** Направление дельты. Цвет — не единственный носитель: рядом стрелка, число и слово. */
export type StatTrend = "up" | "down" | "flat";

/** Оценка дельты: `auto` — по знаку, остальное — явное переопределение. */
export type StatTone = "auto" | "success" | "danger" | "muted";

const TONE_CLASS: Record<Exclude<StatTone, "auto">, string> = {
  success: "text-success",
  danger: "text-danger",
  muted: "text-muted-foreground",
};

const TREND_WORD: Record<StatTrend, string> = {
  up: "рост",
  down: "падение",
  flat: "без изменений",
};

export type StatProps = ComponentProps<"div"> & {
  /** Подпись показателя: `label-mono`, капсом. */
  label: string;
  /** Значение. Число форматируется по правилам ru-RU. */
  value: string | number;
  /** Дельта. Знак задаёт стрелку и, по умолчанию, цвет. */
  delta?: number;
  /** Единица дельты: `%` по умолчанию. */
  deltaSuffix?: string;
  /** Пояснение к дельте: «за неделю», «к прошлому месяцу». */
  deltaLabel?: string;
  /** Подсказка под значением. */
  hint?: string;
  /** Когда рост — это плохо (ошибки, задержки), тон задаётся явно. */
  tone?: StatTone;
  class?: string;
  /** Дополнительный контент под значением: спарклайн, прогресс. */
  children?: JSX.Element;
};

/**
 * KPI-блок: подпись, крупное значение и дельта.
 *
 * @example
 * ```tsx
 * <Stat label="Визиты" value={12480} delta={4.2} deltaLabel="за неделю" />
 * ```
 */
export function Stat(props: StatProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "label",
    "value",
    "delta",
    "deltaSuffix",
    "deltaLabel",
    "hint",
    "tone",
    "children",
  ]);

  const trend = (): StatTrend => {
    const delta = local.delta ?? 0;
    if (delta > 0) return "up";
    if (delta < 0) return "down";
    return "flat";
  };

  const toneClass = () => {
    if (local.tone && local.tone !== "auto") return TONE_CLASS[local.tone];
    if (trend() === "up") return TONE_CLASS.success;
    if (trend() === "down") return TONE_CLASS.danger;
    return TONE_CLASS.muted;
  };

  const valueText = () =>
    typeof local.value === "number" ? numberFormat.format(local.value) : local.value;

  const deltaText = () => {
    const delta = local.delta ?? 0;
    const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
    const suffix = local.deltaSuffix ?? "%";
    return `${sign}${numberFormat.format(Math.abs(delta))}${suffix ? ` ${suffix}` : ""}`;
  };

  return (
    <div data-slot="stat" class={cn("flex flex-col gap-1", local.class)} {...rest}>
      <span data-slot="stat-label" class="label-mono">
        {local.label}
      </span>
      <span
        data-slot="stat-value"
        class="font-sans text-2xl leading-tight font-bold tracking-[-0.01em] tabular-nums"
      >
        {valueText()}
      </span>
      <Show when={local.delta !== undefined}>
        <span
          data-slot="stat-delta"
          data-trend={trend()}
          class={cn(
            "inline-flex items-baseline gap-1 text-sm font-semibold whitespace-nowrap tabular-nums",
            toneClass(),
          )}
        >
          {trend() === "up" ? (
            <ArrowUpRight class="size-4 shrink-0 self-center" aria-hidden="true" />
          ) : trend() === "down" ? (
            <ArrowDownRight class="size-4 shrink-0 self-center" aria-hidden="true" />
          ) : (
            <Minus class="size-4 shrink-0 self-center" aria-hidden="true" />
          )}
          <span class="sr-only">{TREND_WORD[trend()]}</span>
          <span>{deltaText()}</span>
          <Show when={local.deltaLabel}>
            <span class="font-normal text-muted-foreground">{local.deltaLabel}</span>
          </Show>
        </span>
      </Show>
      <Show when={local.hint}>
        <span data-slot="stat-hint" class="text-sm text-muted-foreground">
          {local.hint}
        </span>
      </Show>
      {local.children}
    </div>
  );
}
