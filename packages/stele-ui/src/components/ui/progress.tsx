import { Show, splitProps, type ComponentProps } from "solid-js";
import { Progress as KobalteProgress } from "@kobalte/core/progress";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Progress Slide: 4px default, substrate `muted`, filling
 * `foreground`Thickness — an option, not a class on the ground: one page
 * Usually, there are several stripes, and they have to match.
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
 * ARIA Progress Indicators are derived from `value`/`min`/`max` Primitive
 * Kobalte, therefore they are not accepted from the outside: otherwise markings and status
 * We’d be moving out.
 */
export type ProgressProps = Omit<
  ComponentProps<"div">,
  "children" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext"
> &
  VariantProps<typeof progressTrackVariants> & {
    class?: string;
    /** Current value. */
    value?: number;
    /** Lower range. */
    min?: number;
    /** Top range. */
    max?: number;
    /** The length is unknown: the band is pulsating, `aria-valuenow` No display. */
    indeterminate?: boolean;
    /** It’s a signature, and it’s a line name. */
    label?: string;
    /** Show the percentage to the right of the signature. */
    showValue?: boolean;
    /** The language for `aria-valuetext`. */
    getValueLabel?: (details: { value: number; min: number; max: number }) => string;
  };

/**
 * Progress in the implementation of the objective: `role="progressbar"`, `aria-valuenow/min/max`
 * and a correct non-determinated state when the value is unknown.
 *
 * @example
 * ```tsx
 * <Progress value={64} label="File upload" showValue />
 * <Progress indeterminate label="Looking for an update" />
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
      : `${percent()}% complete`;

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
        {/* Without a signature, the percentage is pressed to the right edge; otherwise it would hang
            above the left edge of a lane where no one is waiting for him. */}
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
          {/* The meaning is already expressed through the aria-valutetext, and it is not necessary to read it for the second time. */}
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
            // When the length is unknown, the width is nowhere to be taken:
            // He’s taking the whole track and pulsating, showing that the work is going.
            local.indeterminate
              ? "w-full animate-pulse motion-reduce:animate-none"
              : "w-(--kb-progress-fill-width)",
          )}
        />
      </KobalteProgress.Track>
    </KobalteProgress>
  );
}
