import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type LabelProps = ComponentProps<"label"> & { class?: string };

/**
 * Метка поля: Inter 14px/500, выравнивается по первой строке контрола.
 *
 * Внутри `<Field>` берите `FieldLabel` — он сам подставит `for` из контекста
 * поля. Этот `Label` для самостоятельных случаев: чекбокс-строка, подпись к
 * своей разметке, метка без контрола Stele.
 *
 * @example
 * ```tsx
 * <Label for="nickname">Ник</Label>
 * ```
 */
export function Label(props: LabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <label
      data-slot="label"
      class={cn(
        "flex w-fit items-center gap-2 text-sm leading-none font-medium text-foreground select-none",
        local.class,
      )}
      {...rest}
    />
  );
}
