import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { Meter as KobalteMeter } from "@kobalte/core/meter";
import { CircleAlert, CircleCheck, CircleX } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** The thickness of the measuring strip is the same scale as that of the measuring strip `Progress`. */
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

/** Three areas of the scale, as in the `<meter>`:: Normal, attention, deviation. */
export type MeterState = "optimum" | "suboptimal" | "poor";

/** The word status, without it, colour would be the only thing that makes sense. */
const STATE_LABELS: Record<MeterState, string> = {
  optimum: "Normal",
  suboptimal: "Warning",
  poor: "Critical",
};

/**
 * Icon to status: second, independent of color, meaning--
 * for color and print in grey shades.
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
 * Scale area by value and threshold - algorithm from the XML specification
 * for `<meter>`: `optimum` it’s what side of the range is considered the norm.
 */
export function meterState(
  value: number,
  thresholds: { min: number; max: number; low: number; high: number; optimum: number },
): MeterState {
  const { min, max, low, high, optimum } = thresholds;
  const clamped = Math.min(Math.max(value, min), max);

  // Optimum is above the “high“ threshold: the bigger the better.
  if (optimum > high) {
    if (clamped < low) return "poor";
    return clamped > high ? "optimum" : "suboptimal";
  }

  // Optimum is below the “low“ threshold: the less the better.
  if (optimum < low) {
    if (clamped > high) return "poor";
    return clamped < low ? "optimum" : "suboptimal";
  }

  // Optimum inside the corridor: everything that’s gone beyond the threshold is bad.
  return clamped < low || clamped > high ? "poor" : "optimum";
}

/**
 * ARIA measurement values are derived from `value`/`min`/`max` and thresholds,
 * So they’re not accepted from outside.
 */
export type MeterProps = Omit<
  ComponentProps<"div">,
  "children" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext"
> &
  VariantProps<typeof meterTrackVariants> & {
    class?: string;
    /** Current measurement value. */
    value: number;
    /** Lower limit of scale. */
    min?: number;
    /** Top of the scale. */
    max?: number;
    /** The threshold is “low“. */
    low?: number;
    /** The threshold is “a lot.“ */
    high?: number;
    /** A value that is considered the norm. */
    optimum?: number;
    /** Signature of measurement: without `role="meter"` It’s pointless. */
    label: string;
    /** Unit of measure: “%“, “GB“, “°C“. */
    unit?: string;
    /** His status icon. `null` - to hide the icon by leaving the text status. */
    icon?: JSX.Element | null;
    /** The status names. By default, `{ optimum: "Normal", suboptimal: "Warning", poor: "Critical" }`. */
    statusLabels?: Partial<Record<MeterState, string>>;
    /** The language for `aria-valuetext`. */
    getValueLabel?: (details: { value: number; min: number; max: number }) => string;
  };

/**
 * Measurement in the range is not a task, but a state: temperature, loading
 * Disk, charge level `Progress`, meters have thresholds
 * `low` / `high` / `optimum`, and he says it’s standard or deviation.
 *
 * Three things make sense: the position of filling, the word status and the icon.
 *
 * @example
 * ```tsx
 * <Meter
 *   label="Loading Disk"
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
    // The default thresholds match the boundaries: without them, everything is considered the norm.
    low: local.low ?? min(),
    high: local.high ?? max(),
    optimum: local.optimum ?? (min() + max()) / 2,
  });

  const state = () => meterState(value(), thresholds());
  const statusLabel = () => local.statusLabels?.[state()] ?? STATE_LABELS[state()];

  // Instant gap: “92%“ and “6 GB“ are one unit, the unit should not be
  // - to the next row, separate from the number.
  const valueText = () =>
    local.unit ? `${value()}\u00A0${local.unit}` : `${value()}\u00A0 &quot;\u00A0${max()}`;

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
        {/* Fill is monochromous: the colour of the status is left with the text and icon. */}
        <KobalteMeter.Fill
          data-slot="meter-fill"
          class="h-full w-(--kb-meter-fill-width) rounded-xs bg-foreground"
        />
      </KobalteMeter.Track>

      {/* `m-0`: Status is `<p>`, and without dumping, he catches the indents from
          Printing of the host page and pulling away from the strip. */}
      <p
        data-slot="meter-status"
        class={cn("m-0 flex items-center gap-1.5 text-sm", STATE_CLASSES[state()])}
      >
        {/* The re-schedule of the icon uses the hydration keys that are not in SSR. */}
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
