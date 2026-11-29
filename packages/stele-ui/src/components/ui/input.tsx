import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";

export const inputVariants = cva(controlSurface, {
  variants: {
    size: {
      sm: "h-control-sm px-2.5",
      md: "h-control-md px-3",
      lg: "h-control-lg px-3.5",
    },
  },
  defaultVariants: { size: "md" },
});

export type InputProps = Omit<ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    class?: string;
  };

/**
 * Поле ввода Stele UI: 36px высоты, радиус 4px, фон карточки, hairline-рамка.
 *
 * Внутри `<Field>` само получает `id`, `aria-describedby` и `aria-invalid` —
 * связывать вручную ничего не нужно.
 *
 * @example
 * ```tsx
 * <Input type="email" placeholder="you@example.com" />
 * ```
 */
export function Input(props: InputProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <input
      data-slot="input"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        inputVariants({ size: local.size }),
        // Файловый инпут — единственный, у кого есть внутренняя кнопка: гасим
        // её собственную рамку и задаём высоту 28px (как у shadcn), иначе
        // кнопка браузера распирает поле и оно выглядит как два контрола.
        "file:inline-flex file:h-7 file:items-center file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}
