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
        // Нативный контрол рядом с меткой: атрибут `disabled` браузер сам
        // отражает в `:disabled`, а `peer` на контроле включает эти правила.
        // Внутри `<Field>` ту же роль играет `group-data-[disabled]/field`.
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}
