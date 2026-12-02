import {
  createContext,
  createSignal,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { ToggleGroup as KobalteToggleGroup } from "@kobalte/core/toggle-group";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { toggleVariants } from "./toggle";

type ToggleGroupContextValue = {
  isPressed: (value: string) => boolean;
  variant: Accessor<VariantProps<typeof toggleVariants>["variant"]>;
  size: Accessor<VariantProps<typeof toggleVariants>["size"]>;
  disabled: Accessor<boolean>;
  orientation: Accessor<"horizontal" | "vertical">;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue>();

export type ToggleGroupProps = Omit<ComponentProps<"div">, "onChange"> &
  VariantProps<typeof toggleVariants> & {
    /** Выбранное значение: строка или массив при `multiple`. */
    value?: string | string[] | null;
    defaultValue?: string | string[] | null;
    onChange?: (value: string | string[] | null) => void;
    /** Разрешить выбирать несколько пунктов одновременно. */
    multiple?: boolean;
    disabled?: boolean;
    orientation?: "horizontal" | "vertical";
    class?: string;
  };

const toSet = (value: string | string[] | null | undefined): Set<string> =>
  new Set(value == null ? [] : Array.isArray(value) ? value : [value]);

/**
 * Группа переключателей: один или несколько активных пунктов, склеенных в
 * общий контрол.
 *
 * Клавиатура — от Kobalte (стрелки перемещают фокус, Space/Enter переключают),
 * выделение читается через `data-state` (`on`/`off`) и `aria-pressed`.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "size",
    "value",
    "defaultValue",
    "onChange",
    "multiple",
    "disabled",
    "orientation",
  ]);

  const [selection, setSelection] = createSignal<Set<string>>(toSet(local.defaultValue));
  const activeSet = () => (local.value !== undefined ? toSet(local.value) : selection());

  const context: ToggleGroupContextValue = {
    isPressed: (value) => activeSet().has(value),
    variant: () => local.variant,
    size: () => local.size,
    disabled: () => local.disabled ?? false,
    orientation: () => local.orientation ?? "horizontal",
  };

  return (
    <ToggleGroupContext.Provider value={context}>
      <KobalteToggleGroup
        data-slot="toggle-group"
        data-orientation={local.orientation ?? "horizontal"}
        // Kobalte типизирует onChange объединением «одиночный | множественный»;
        // нормализуем оба случая в массив и отдаём наружу как есть.
        multiple={local.multiple as true}
        value={local.value as string & string[]}
        defaultValue={local.defaultValue as string & string[]}
        disabled={local.disabled}
        orientation={local.orientation}
        onChange={((value: string | string[] | null) => {
          if (local.value === undefined) setSelection(toSet(value));
          local.onChange?.(value);
        }) as (value: string[]) => void}
        class={cn(
          "isolate inline-flex w-fit items-stretch",
          local.orientation === "vertical" ? "flex-col" : "flex-row",
          local.class,
        )}
        {...rest}
      />
    </ToggleGroupContext.Provider>
  );
}

export type ToggleGroupItemProps = Omit<ComponentProps<"button">, "value"> &
  VariantProps<typeof toggleVariants> & {
    value: string;
    class?: string;
  };

/** Пункт группы. Наследует вариант и размер группы, может переопределить их. */
export function ToggleGroupItem(props: ToggleGroupItemProps) {
  const group = useContext(ToggleGroupContext);
  const [local, rest] = splitProps(props, ["class", "variant", "size", "value", "disabled"]);

  const pressed = () => group?.isPressed(local.value) ?? false;
  const vertical = () => group?.orientation() === "vertical";

  return (
    <KobalteToggleGroup.Item
      data-slot="toggle-group-item"
      data-state={pressed() ? "on" : "off"}
      value={local.value}
      disabled={local.disabled ?? group?.disabled()}
      class={cn(
        toggleVariants({
          variant: local.variant ?? group?.variant(),
          size: local.size ?? group?.size(),
        }),
        // Склейка: общий шов 1px вместо 2px и радиусы только у внешних краёв.
        // Ось берётся у группы: в вертикальной раскладке шов горизонтальный,
        // иначе соседние пункты наезжали бы друг на друга по горизонтали.
        vertical()
          ? "[&:not(:first-child)]:-mt-px [&:not(:first-child)]:rounded-t-none [&:not(:last-child)]:rounded-b-none"
          : "[&:not(:first-child)]:-ms-px [&:not(:first-child)]:rounded-s-none [&:not(:last-child)]:rounded-e-none",
        // Рамка выбранного пункта должна перекрывать общий шов, даже если
        // соседний пункт под курсором или в фокусе.
        "focus-visible:z-10 data-[pressed]:z-20 data-[pressed]:focus-visible:z-30",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ToggleGroupSeparatorProps = ComponentProps<"div"> & { class?: string };

/** Hairline между смысловыми блоками группы. Ось берётся у группы. */
export function ToggleGroupSeparator(props: ToggleGroupSeparatorProps) {
  const group = useContext(ToggleGroupContext);
  const [local, rest] = splitProps(props, ["class"]);

  // Разделитель идёт поперёк раскладки: в строке он вертикальный, в колонке —
  // горизонтальный.
  const horizontal = () => group?.orientation() === "vertical";

  return (
    <div
      data-slot="toggle-group-separator"
      role="separator"
      aria-orientation={horizontal() ? "horizontal" : "vertical"}
      class={cn(
        "shrink-0 self-stretch bg-border",
        horizontal() ? "h-px w-full [&:not(:first-child)]:-mt-px" : "w-px [&:not(:first-child)]:-ms-px",
        local.class,
      )}
      {...rest}
    />
  );
}
