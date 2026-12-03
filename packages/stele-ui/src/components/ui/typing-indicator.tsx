import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type TypingIndicatorProps = Omit<ComponentProps<"div">, "role"> & {
  /** Signature and available name, localized by the user. */
  label?: string;
};

/**
 * Set indicator: Three points that pulsate while the model answers.
 *
 * Prix `prefers-reduced-motion: reduce` Animation is going out, but the signature remains
 * The point is, an empty cap without movement wouldn’t tell you anything
 * `role="status"` With an accessible name, not a movement.
 *
 * @example
 * ```tsx
 * <TypingIndicator />
 * ```
 */
export function TypingIndicator(props: TypingIndicatorProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);
  const label = () => local.label ?? "Model Prints";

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
