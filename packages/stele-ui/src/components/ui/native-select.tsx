import {
  createEffect,
  createSignal,
  onMount,
  splitProps,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { ChevronDown } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";

/**
 * Высота, паддинги и место под иконку — та же шкала, что у `Input`
 * (28 / 36 / 44px). Правый паддинг всегда больше левого на ширину шеврона,
 * иначе длинный пункт заезжает под иконку.
 */
export const nativeSelectVariants = cva("cursor-pointer appearance-none", {
  variants: {
    size: {
      sm: "h-control-sm pr-7 pl-2.5",
      md: "h-control-md pr-8 pl-3",
      lg: "h-control-lg pr-9 pl-3.5",
    },
  },
  defaultVariants: { size: "md" },
});

/** Отступ иконки от края: держим равным левому паддингу текста. */
const nativeSelectIconInset = {
  sm: "right-2",
  md: "right-3",
  lg: "right-3.5",
} as const;

export type NativeSelectProps = Omit<ComponentProps<"select">, "size"> &
  VariantProps<typeof nativeSelectVariants> & {
    /** Классы обёртки: рамка живёт на `<select>`, а иконка — на обёртке. */
    wrapperClass?: string;
    class?: string;
  };

/**
 * Стилизованный нативный `<select>`.
 *
 * Нужен там, где важнее родное поведение платформы, чем полный контроль:
 * мобильные (колесо выбора в iOS/Android), простые формы, работа без JS.
 * Для списков с иконками, группами и поиском берите `Select` или `Combobox`.
 *
 * Начальное значение в неконтролируемом режиме задаётся атрибутом `selected`
 * у `<option>` — как в обычном HTML.
 */
export function NativeSelect(props: NativeSelectProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "wrapperClass",
    "id",
    "disabled",
    "value",
    "aria-invalid",
    "aria-describedby",
    "onChange",
  ]);

  const size = () => local.size ?? "md";

  let element: HTMLSelectElement | undefined;
  const [current, setCurrent] = createSignal<string | undefined>(undefined);

  // Плейсхолдер — это «выбрано пустое значение». В контролируемом режиме
  // источник правды — проп, в неконтролируемом — сам DOM.
  createEffect(() => {
    if (local.value !== undefined) setCurrent(local.value === null ? "" : String(local.value));
  });

  onMount(() => {
    if (local.value === undefined && element) setCurrent(element.value);
  });

  const onChange: JSX.EventHandlerUnion<HTMLSelectElement, Event> = (event) => {
    setCurrent(event.currentTarget.value);

    const handler = local.onChange;
    if (typeof handler === "function") (handler as (event: Event) => void)(event);
    else if (Array.isArray(handler)) handler.forEach((item) => (item as (event: Event) => void)(event));
  };

  return (
    <div data-slot="native-select" class={cn("relative w-full min-w-0", local.wrapperClass)}>
      <select
        ref={(node) => (element = node)}
        data-slot="native-select-control"
        data-placeholder={current() === "" ? "" : undefined}
        id={local.id ?? field?.controlId}
        disabled={local.disabled ?? field?.disabled()}
        value={local.value}
        aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
        aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
        onChange={onChange}
        class={cn(
          controlSurface,
          nativeSelectVariants({ size: local.size }),
          "data-[placeholder]:text-muted-foreground",
          local.class,
        )}
        {...rest}
      />
      <ChevronDown
        class={cn(
          "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
          nativeSelectIconInset[size()],
        )}
        aria-hidden="true"
      />
    </div>
  );
}

export type NativeSelectOptionProps = ComponentProps<"option"> & {
  class?: string;
};

/** Пункт нативного списка: тонкая обёртка ради единого `data-slot`. */
export function NativeSelectOption(props: NativeSelectOptionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <option
      data-slot="native-select-option"
      class={cn("bg-popover text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

export type NativeSelectOptGroupProps = ComponentProps<"optgroup"> & {
  class?: string;
};

/** Группа пунктов с заголовком. */
export function NativeSelectOptGroup(props: NativeSelectOptGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <optgroup
      data-slot="native-select-optgroup"
      class={cn("bg-popover text-popover-foreground", local.class)}
      {...rest}
    />
  );
}
