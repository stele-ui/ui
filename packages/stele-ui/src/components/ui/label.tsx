import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";
import { useField } from "./field";

export type LabelProps = ComponentProps<"label"> & { class?: string };

/**
 * Метка поля: Inter 14px/500, выравнивается по первой строке контрола.
 *
 * Внутри `<Field>` сама читает контекст поля и подставляет `for` и `id`, а при
 * `<Field disabled>` приглушается вместе с контролом. Вне `<Field>` работает
 * как самостоятельный `<label>` с явным `for`.
 *
 * @example
 * ```tsx
 * <Label for="nickname">Ник</Label>
 * ```
 */
export function Label(props: LabelProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class", "for", "id"]);

  return (
    <label
      data-slot="label"
      id={local.id ?? field?.labelId}
      for={local.for ?? field?.controlId}
      class={cn(
        "flex w-fit items-center gap-2 text-sm leading-none font-medium text-foreground select-none",
        // Нативный контрол рядом с меткой: атрибут `disabled` браузер сам
        // отражает в `:disabled`, а `peer` на контроле включает эти правила.
        // Внутри `<Field>` ту же роль играет `group-data-[disabled]/field`.
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        "group-data-[disabled]/field:cursor-not-allowed group-data-[disabled]/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}
