import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type TypingIndicatorProps = Omit<ComponentProps<"div">, "role"> & {
  /** Подпись и доступное имя. Локализуется потребителем. */
  label?: string;
};

/**
 * Индикатор набора: три точки, которые пульсируют, пока модель отвечает.
 *
 * При `prefers-reduced-motion: reduce` анимация гаснет, но подпись остаётся
 * видимой — пустая плашка без движения не сообщила бы ничего. Смысл несёт
 * `role="status"` с доступным именем, а не движение.
 *
 * @example
 * ```tsx
 * <TypingIndicator />
 * ```
 */
export function TypingIndicator(props: TypingIndicatorProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);
  const label = () => local.label ?? "Модель печатает";

  return (
    <div
      data-slot="typing-indicator"
      role="status"
      aria-label={label()}
      class={cn(
        "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2",
        local.class,
      )}
      {...rest}
    >
      <span
        data-slot="typing-indicator-dots"
        aria-hidden="true"
        class="flex items-center gap-1 motion-reduce:hidden"
      >
        <span class="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s] [animation-duration:1s]" />
        <span class="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s] [animation-duration:1s]" />
        <span class="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-duration:1s]" />
      </span>
      <span
        data-slot="typing-indicator-label"
        class="hidden text-sm text-muted-foreground motion-reduce:inline"
      >
        {label()}
      </span>
    </div>
  );
}
