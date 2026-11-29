import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

export type TextareaProps = ComponentProps<"textarea"> & { class?: string };

/**
 * Многострочное поле. Наследует поверхность `input`, но растёт по вертикали:
 * `resize-y` оставлен сознательно — в формах это ожидаемое поведение, а
 * `resize-none` ломает длинные комментарии.
 *
 * @example
 * ```tsx
 * <Textarea rows={4} placeholder="Комментарий" />
 * ```
 */
export function Textarea(props: TextareaProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <textarea
      data-slot="textarea"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        "flex min-h-20 w-full min-w-0 resize-y rounded-md border border-input bg-card px-3 py-2",
        "font-sans text-sm text-foreground transition-colors duration-base ease-out",
        "placeholder:text-muted-foreground",
        "hover:border-border-hover",
        "focus-visible:border-ring",
        "aria-invalid:border-destructive",
        "disabled:cursor-not-allowed disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}
