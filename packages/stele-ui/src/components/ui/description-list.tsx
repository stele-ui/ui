import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cn } from "../../lib/cn";

/**
 * Список описаний: пары «термин → значение» на `<dl>`.
 *
 * На десктопе термин и значение стоят в две колонки, на мобильных
 * разворачиваются в одну; строки разделены hairline-границей.
 *
 * `<div>` внутри `<dl>` — валидная разметка (HTML 5.2+), поэтому каждая пара
 * живёт в своей строке-обёртке и её не приходится ловить селекторами
 * `[&>dt]`.
 */
export function DescriptionList(props: ComponentProps<"dl">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <dl
      data-slot="description-list"
      class={cn("w-full border-t border-border", local.class)}
      {...rest}
    />
  );
}

export type DescriptionItemProps = {
  /** Термин: слева на десктопе, сверху на мобильных. */
  term: JSX.Element;
  /** Значение пары. */
  children?: JSX.Element;
  class?: string;
};

/** Строка списка: термин и значение, разделённые hairline. */
export function DescriptionItem(props: DescriptionItemProps) {
  const [local, rest] = splitProps(props, ["class", "term", "children"]);

  return (
    <div
      data-slot="description-item"
      class={cn(
        "grid gap-1 border-b border-border py-3",
        "md:grid-cols-[minmax(0,12rem)_1fr] md:items-baseline md:gap-6",
        local.class,
      )}
      {...rest}
    >
      <dt data-slot="description-term" class="text-sm text-muted-foreground">
        {local.term}
      </dt>
      <dd data-slot="description-details" class="text-sm text-foreground">
        <Show when={local.children} fallback={<span class="text-muted-foreground">—</span>}>
          {local.children}
        </Show>
      </dd>
    </div>
  );
}

/** Термин для ручной сборки строки, когда `DescriptionItem` тесен. */
export function DescriptionTerm(props: ComponentProps<"dt">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <dt
      data-slot="description-term"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

/** Значение для ручной сборки строки. */
export function DescriptionDetails(props: ComponentProps<"dd">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <dd
      data-slot="description-details"
      class={cn("text-sm text-foreground", local.class)}
      {...rest}
    />
  );
}
