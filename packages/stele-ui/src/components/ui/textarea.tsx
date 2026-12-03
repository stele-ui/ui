import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";

export type TextareaProps = ComponentProps<"textarea"> & { class?: string };

/**
 * The multi-line field, the surface takes from `controlSurface` - same line,
 * That `input`, `native-select` and trigger `select`: One frame, one hover,
 * One trick, one mistake, it’s just vertical behavior.
 *
 * `resize-y` is consciously left in form this expected action, and
 * `resize-none` It breaks the long comments(`field-sizing-content`
 * (in Shadcn) do not take: it changes the shape height from the text entered, but
 * `min-h-20` (80px gives predictable two to three lines.
 *
 * @example
 * ```tsx
 * <Textarea rows={4} placeholder="Commentary" />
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
