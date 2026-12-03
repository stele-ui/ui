import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";
import { useField } from "./field";

export type LabelProps = ComponentProps<"label"> & { class?: string };

/**
 * Field label: Inter 14px/500, aligned with the first line of counterol.
 *
 * Inside `<Field>` It’s the field context and the setting `for` and `id`, and at the
 * `<Field disabled>` - It’s dead with the sleeve `<Field>` working
 * as independent `<label>` with apparent `for`.
 *
 * @example
 * ```tsx
 * <Label for="nickname">Nick</Label>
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
        // Direct control near the label: attribute `disabled` browser himself
        // in the `:disabled`, a `peer` The control includes these rules.
        // Inside `<Field>` The same role is played `group-data-[disabled]/field`.
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        "group-data-disabled/field:cursor-not-allowed group-data-disabled/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}
