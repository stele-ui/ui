import { Show, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export type StatusDotStatus = "online" | "offline" | "busy" | "away";

/**
 * Status text language: a point is a graph, not a meaning: without
 * signature colour would remain the only medium of information.
 */
const STATUS_LABELS: Record<StatusDotStatus, string> = {
  online: "Online",
  offline: "Offline",
  busy: "Busy",
  away: "Away",
};

export const statusDotVariants = cva("relative inline-block shrink-0 rounded-full", {
  variants: {
    status: {
      online: "bg-success",
      /** Slowed grey: A lack of status should not attract attention. */
      offline: "bg-muted-foreground",
      busy: "bg-destructive",
      away: "bg-warning",
    },
    size: {
      sm: "size-2",
      md: "size-2.5",
      lg: "size-3",
    },
  },
  defaultVariants: {
    status: "offline",
    size: "md",
  },
});

export type StatusDotProps = ComponentProps<"span"> &
  VariantProps<typeof statusDotVariants> & {
    class?: string;
    /** Textual status language, but it’s a dot’s available name. */
    label?: string;
    /** Pulse-a-blowing ore: “It’s going through.“ `prefers-reduced-motion` It doesn’t show. */
    pulse?: boolean;
    /** Show text next to the dot. */
    showLabel?: boolean;
  };

/**
 * Status point: presence, accessibility, progress.
 *
 * Always text-based, visible (`showLabel`) or at least
 * available to screenr via `aria-label`.
 *
 * @example
 * ```tsx
 * <StatusDot status="online" showLabel />
 * <StatusDot status="busy" pulse label="Recording" />
 * ```
 */
export function StatusDot(props: StatusDotProps) {
  const [local, rest] = splitProps(props, ["class", "status", "size", "label", "pulse", "showLabel"]);

  const status = () => local.status ?? "offline";
  const label = () => local.label ?? STATUS_LABELS[status()];

  return (
    <span
      data-slot="status-dot"
      role="img"
      aria-label={label()}
      class={cn("inline-flex items-center gap-2 align-middle", local.class)}
      {...rest}
    >
      <span data-slot="status-dot-indicator" class="relative inline-flex shrink-0">
        <Show when={local.pulse}>
          <span
            data-slot="status-dot-pulse"
            aria-hidden="true"
            class={cn(
              statusDotVariants({ status: local.status, size: local.size }),
              "absolute inset-0 animate-ping motion-reduce:hidden",
            )}
          />
        </Show>
        <span
          data-slot="status-dot-core"
          class={statusDotVariants({ status: local.status, size: local.size })}
        />
      </span>

      <Show when={local.showLabel}>
        <span data-slot="status-dot-label" class="text-sm text-muted-foreground">
          {label()}
        </span>
      </Show>
    </span>
  );
}
