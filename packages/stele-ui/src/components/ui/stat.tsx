import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-solid";
import { cn } from "../../lib/cn";

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

/** The direction of the delta is not the only host: the arrow, the number, and the word are close. */
export type StatTrend = "up" | "down" | "flat";

/** Delta evaluation: `auto` - by the sign, the rest is a clear redefinition. */
export type StatTone = "auto" | "success" | "danger" | "muted";

const TONE_CLASS: Record<Exclude<StatTone, "auto">, string> = {
  success: "text-success",
  danger: "text-danger",
  muted: "text-muted-foreground",
};

const TREND_WORD: Record<StatTrend, string> = {
  up: "increase",
  down: "decrease",
  flat: "unchanged",
};

export type StatProps = ComponentProps<"div"> & {
  /** Signature of indicator: `label-mono`, - A capp. */
  label: string;
  /** Value: The number is formatd according to en-US rules. */
  value: string | number;
  /** Delta, the sign sets the arrow and, by default, the color. */
  delta?: number;
  /** Delta Unit: `%` default. */
  deltaSuffix?: string;
  /** Description to the delta: “in a week,“ “in the last month“. */
  deltaLabel?: string;
  /** The clue is below the meaning. */
  hint?: string;
  /** When growth is bad (mistakes, delays), the tone is clearly set. */
  tone?: StatTone;
  class?: string;
  /** Additional content under the meaning of: Sparkline, progress. */
  children?: JSX.Element;
};

/**
 * KPI block: Signature, large value and delta.
 *
 * @example
 * ```tsx
 * <Stat label="Visits" value={12480} delta={4.2} deltaLabel="during the week" />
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
