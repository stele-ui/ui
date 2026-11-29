import {
  createEffect,
  createSignal,
  onMount,
  splitProps,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { ChevronDown } from "lucide-solid";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";

export type NativeSelectProps = Omit<ComponentProps<"select">, "size"> & {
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
    "wrapperClass",
    "id",
    "disabled",
    "value",
    "aria-invalid",
    "aria-describedby",
    "onChange",
  ]);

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
          "h-control-md cursor-pointer appearance-none px-3 pr-8",
          "data-[placeholder]:text-muted-foreground",
          local.class,
        )}
        {...rest}
      />
      <ChevronDown
        class="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}

/** Пункт нативного списка: тонкая обёртка ради единого `data-slot`. */
export function NativeSelectOption(props: ComponentProps<"option">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <option
      data-slot="native-select-option"
      class={cn("bg-popover text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/** Группа пунктов с заголовком. */
export function NativeSelectOptGroup(props: ComponentProps<"optgroup">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <optgroup
      data-slot="native-select-optgroup"
      class={cn("bg-popover text-popover-foreground", local.class)}
      {...rest}
    />
  );
}
