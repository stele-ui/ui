import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

/**
 * «Поверхность контрола» — общий набор классов всех полей группы.
 *
 * Экспортируется, потому что `textarea`, `native-select`, триггер `select` и
 * поле `combobox` обязаны выглядеть ровно как `input`: одна рамка 1px, один
 * hover, один фокус, одно состояние ошибки. Дублировать эту строку по файлам
 * нельзя — разъедется при первой же правке.
 */
export const controlSurface = [
  "w-full min-w-0 rounded-md border border-input bg-card font-sans text-sm text-foreground",
  "transition-colors duration-base ease-out",
  "placeholder:text-muted-foreground",
  "hover:border-border-hover",
  "focus-visible:border-ring",
  "aria-invalid:border-destructive",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

/**
 * Поверхность всплывающего списка: `select` и `combobox` обязаны выглядеть
 * одинаково. Живёт здесь по той же причине, что и `controlSurface`: это
 * общегрупповая строка, а не достояние одного компонента.
 */
export const popoverSurface = [
  "z-(--z-popover) max-h-72 min-w-32 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-popover",
  // Появление и уход — только прозрачностью: под reduced-motion тема гасит
  // сдвиги, но смену прозрачности оставляет.
  "transition-opacity duration-base ease-out data-[expanded]:opacity-100 data-[closed]:opacity-0",
].join(" ");

/** Строка списка: подсветка идёт от `data-highlighted`, а не от фокуса. */
export const listItemSurface = [
  "relative flex w-full cursor-default items-center gap-2 rounded-xs px-2 py-1.5 text-sm outline-hidden select-none",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
].join(" ");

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
        // её собственную рамку, иначе поле выглядит как два контрола.
        "file:border-0 file:bg-transparent file:font-medium file:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}
