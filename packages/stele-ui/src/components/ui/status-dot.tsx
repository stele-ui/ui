import { Show, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export type StatusDotStatus = "online" | "offline" | "busy" | "away";

/**
 * Текстовые формулировки статусов. Точка — графика, а не смысл: без
 * подписи цвет остался бы единственным носителем информации.
 */
const STATUS_LABELS: Record<StatusDotStatus, string> = {
  online: "В сети",
  offline: "Не в сети",
  busy: "Занят",
  away: "Отошёл",
};

export const statusDotVariants = cva("relative inline-block shrink-0 rounded-full", {
  variants: {
    status: {
      online: "bg-success",
      /** Приглушённый серый: отсутствие статуса не должно привлекать внимание. */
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
    /** Текстовая формулировка статуса. Она же — доступное имя точки. */
    label?: string;
    /** Пульсирующий ореол: «идёт процесс». При `prefers-reduced-motion` не показывается. */
    pulse?: boolean;
    /** Показать текст рядом с точкой. */
    showLabel?: boolean;
  };

/**
 * Точка статуса: присутствие, доступность, ход процесса.
 *
 * Всегда имеет текстовый статус — видимый (`showLabel`) или хотя бы
 * доступный скринридеру через `aria-label`.
 *
 * @example
 * ```tsx
 * <StatusDot status="online" showLabel />
 * <StatusDot status="busy" pulse label="Идёт запись" />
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
