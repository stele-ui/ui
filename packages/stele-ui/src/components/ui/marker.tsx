import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Вид метки: `separator` — визуальная линия потока, `note` — обычная строка
 * текста. Смысл разный, поэтому и роль в разметке разная.
 */
export const markerVariants = cva("flex w-full items-center gap-3", {
  variants: {
    variant: {
      separator: "py-1",
      note: "text-sm text-muted-foreground",
    },
  },
  defaultVariants: { variant: "separator" },
});

export type MarkerProps = ComponentProps<"div"> &
  VariantProps<typeof markerVariants> & {
    /** Иконка перед подписью: шаг инструмента, переключение модели. */
    icon?: JSX.Element;
    /**
     * Доступное имя разделителя. У `role="separator"` вложенный текст не
     * зачитывается, поэтому подпись дублируется явно — или берётся из
     * текстовых детей.
     */
    label?: string;
    class?: string;
  };

/**
 * Метка-разделитель внутри потока сообщений: «Начало диалога», «Модель
 * переключена», шаг инструмента.
 *
 * `variant="separator"` ставит `role="separator"` и рисует hairline по бокам —
 * для чисто навигационных пометок. `variant="note"` оставляет обычный текст:
 * его читает скринридер, и он же несёт смысл, а не только делит ленту.
 *
 * @example
 * ```tsx
 * <Marker icon={<Sparkles />} label="Начало диалога">Начало диалога</Marker>
 * ```
 */
export function Marker(props: MarkerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "icon", "label", "children"]);
  const variant = () => local.variant ?? "separator";
  const isSeparator = () => variant() === "separator";
  const accessibleLabel = () =>
    local.label ?? (typeof local.children === "string" ? local.children : undefined);

  return (
    <div
      data-slot="marker"
      data-variant={variant()}
      role={isSeparator() ? "separator" : undefined}
      aria-orientation={isSeparator() ? "horizontal" : undefined}
      aria-label={isSeparator() ? accessibleLabel() : undefined}
      class={cn(markerVariants({ variant: variant() }), local.class)}
      {...rest}
    >
      <Show when={isSeparator()}>
        <span class="hairline flex-1" aria-hidden="true" />
      </Show>

      <span
        data-slot="marker-label"
        class={cn(
          "flex items-center gap-2",
          isSeparator() ? "label-mono whitespace-nowrap" : "text-center",
        )}
      >
        <Show when={local.icon}>
          <span data-slot="marker-icon" aria-hidden="true" class="[&_svg]:size-4">
            {local.icon}
          </span>
        </Show>
        {local.children}
      </span>

      <Show when={isSeparator()}>
        <span class="hairline flex-1" aria-hidden="true" />
      </Show>
    </div>
  );
}
