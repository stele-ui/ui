import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";

export type TextareaProps = ComponentProps<"textarea"> & { class?: string };

/**
 * Многострочное поле. Поверхность берёт из `controlSurface` — той же строки,
 * что `input`, `native-select` и триггер `select`: одна рамка, один hover,
 * один фокус, одна ошибка. Своё здесь только вертикальное поведение.
 *
 * `resize-y` оставлен сознательно: в формах это ожидаемое действие, а
 * `resize-none` ломает длинные комментарии. Автовысоту (`field-sizing-content`
 * у shadcn) не берём: она меняет высоту формы от введённого текста, а
 * `min-h-20` (80px) даёт предсказуемые две-три строки.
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
      class={cn(controlSurface, "block min-h-20 resize-y px-3 py-2", local.class)}
      {...rest}
    />
  );
}
