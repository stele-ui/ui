import { Show, splitProps, type Accessor, type ComponentProps } from "solid-js";
import type { PolymorphicProps } from "@kobalte/core";
import {
  Combobox as KobalteCombobox,
  useComboboxContext,
  type ComboboxContentOptions as KobalteComboboxContentOptions,
  type ComboboxControlProps as KobalteComboboxControlProps,
  type ComboboxIconProps as KobalteComboboxIconProps,
  type ComboboxInputProps as KobalteComboboxInputProps,
  type ComboboxItemDescriptionProps as KobalteComboboxItemDescriptionProps,
  type ComboboxItemIndicatorProps as KobalteComboboxItemIndicatorProps,
  type ComboboxItemLabelProps as KobalteComboboxItemLabelProps,
  type ComboboxItemProps as KobalteComboboxItemProps,
  type ComboboxRootProps as KobalteComboboxRootProps,
  type ComboboxSectionProps as KobalteComboboxSectionProps,
  type ComboboxTriggerProps as KobalteComboboxTriggerProps,
} from "@kobalte/core/combobox";
import { Check, ChevronDown } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";
import { controlSurface, listItemSurface, popoverSurface } from "../../lib/surfaces";

/**
 * Combobox Stele UI — поле ввода с фильтруемым списком подсказок.
 *
 * Отличие от `Select` принципиальное: это текстовое поле, поэтому фокус,
 * `aria-describedby` и `aria-invalid` живут на самом `<input>`, а рамка — на
 * обёртке `ComboboxControl`. Фильтрация, навигация и объявления скринридеру —
 * на `@kobalte/core/combobox`.
 *
 * `multiple` — нативный проп Kobalte: выбранные значения показывает
 * потребитель через рендер-проп `ComboboxControl` (в 0.13.14 частей
 * `Tag`/`TagList` нет, поэтому своих «таблеток» кит не выдумывает).
 *
 * @example
 * ```tsx
 * <Combobox
 *   options={CITIES}
 *   optionValue="name"
 *   optionTextValue="name"
 *   placeholder="Начните вводить город"
 *   itemComponent={(props) => (
 *     <ComboboxItem item={props.item}>
 *       <ComboboxItemLabel>{props.item.rawValue.name}</ComboboxItemLabel>
 *       <ComboboxItemIndicator />
 *     </ComboboxItem>
 *   )}
 * >
 *   <ComboboxControl>
 *     <ComboboxInput aria-label="Город" />
 *     <ComboboxTrigger />
 *   </ComboboxControl>
 *   <ComboboxContent>
 *     <ComboboxEmpty>Ничего не найдено</ComboboxEmpty>
 *     <ComboboxListbox />
 *   </ComboboxContent>
 * </Combobox>
 * ```
 */

export type ComboboxProps<Option, OptGroup = never> = PolymorphicProps<
  "div",
  KobalteComboboxRootProps<Option, OptGroup, "div">
> & {
  /** Ошибка поля: поле и рамка получают признак ошибки. */
  invalid?: boolean;
  class?: string;
};

/**
 * Корень поля. Внутри `<Field>` сам получает `disabled` и признак ошибки.
 * `id` остаётся за `ComboboxInput`: фокусируемый контрол — это input, на него
 * смотрит `label[for]` поля.
 *
 * `optionLabel` по умолчанию равен `optionTextValue`: Kobalte держит три
 * разных пропса (значение для формы, текст поиска и текст в поле), и без
 * подстановки в поле попадало бы `String(option)` — «[object Object]» для
 * объекта-опции.
 */
export function Combobox<Option, OptGroup = never>(props: ComboboxProps<Option, OptGroup>) {
  const field = useField();
  const [local, rest] = splitProps(props as ComboboxProps<Option, OptGroup>, [
    "class",
    "invalid",
    "disabled",
    "optionLabel",
    "optionTextValue",
  ]);

  return (
    <KobalteCombobox
      data-slot="combobox"
      optionLabel={local.optionLabel ?? local.optionTextValue}
      optionTextValue={local.optionTextValue}
      disabled={local.disabled ?? field?.disabled()}
      // Kobalte красит поле по `validationState`: булев `invalid` кита
      // переводим в его словарь. "valid" по умолчанию — чтобы data-атрибут
      // состояния всегда был на месте, а не появлялся только при ошибке.
      validationState={local.invalid ?? field?.invalid() ? "invalid" : "valid"}
      class={cn("w-full", local.class)}
      {...rest}
    />
  );
}

export type ComboboxControlProps<Option = unknown> = PolymorphicProps<
  "div",
  KobalteComboboxControlProps<Option, "div">
> &
  VariantProps<typeof comboboxControlVariants> & {
    class?: string;
  };

/**
 * Размеры рамки — та же шкала, что у `Input`: 28 / 36 / 44px. Высота задана
 * минимумом, поэтому поле с плашками (`multiple`) растёт вниз, а не рвёт
 * раскладку по горизонтали.
 */
export const comboboxControlVariants = cva("", {
  variants: {
    size: {
      sm: "min-h-control-sm px-2.5 py-0.5",
      md: "min-h-control-md px-3 py-1",
      lg: "min-h-control-lg px-3.5 py-1.5",
    },
  },
  defaultVariants: { size: "md" },
});

/**
 * Рамка поля: `controlSurface` плюс раскладка «input → триггер».
 *
 * Кольцо фокуса показывает именно обёртка (`focus-within`) — сам `<input>`
 * внутри рамки своё кольцо гасит, иначе внутри контрола рисовались бы две
 * границы. Ошибку и блокировку берём из data-атрибутов Kobalte: обёртка —
 * не элемент формы, ARIA-признаки живут на `<input>`.
 *
 * Высота — минимальная, а не фиксированная, и строка переносится: при
 * `multiple` в рамке живут ещё и выбранные значения. С `h-control-md` и
 * `flex-nowrap` они выдавливали триггер за границу поля (проверено замером:
 * `scrollWidth` 424 при `clientWidth` 382).
 */
export function ComboboxControl<Option = unknown>(props: ComboboxControlProps<Option>) {
  const [local, rest] = splitProps(props, ["class", "size"]);

  return (
    <KobalteCombobox.Control
      data-slot="combobox-control"
      class={cn(
        controlSurface,
        "flex flex-wrap items-center gap-x-2 gap-y-1",
        comboboxControlVariants({ size: local.size }),
        "focus-within:border-ring",
        "data-[invalid]:border-destructive",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ComboboxInputProps = PolymorphicProps<
  "input",
  KobalteComboboxInputProps<"input">
> & {
  class?: string;
};

/**
 * Текстовое поле внутри рамки: без собственной границы и фона, 14px.
 * Внутри `<Field>` само получает `id`, `aria-describedby` и `aria-invalid`.
 */
export function ComboboxInput(props: ComboboxInputProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <KobalteCombobox.Input
      data-slot="combobox-input"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        "h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-sm text-foreground",
        "placeholder:text-muted-foreground",
        "hover:border-0 focus-visible:border-0",
        // Кольцо кита рисует обёртка (`focus-within:border-ring`), у инпута
        // внутри рамки оно выглядело бы второй границей того же контрола.
        "outline-hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ComboboxTriggerProps = PolymorphicProps<
  "button",
  KobalteComboboxTriggerProps<"button">
> & {
  class?: string;
};

/**
 * Кнопка-раскрывашка справа. Из таб-порядка исключена (`tabIndex={-1}` у
 * Kobalte): фокус поля — это `<input>`, стрелка вниз открывает список.
 */
export function ComboboxTrigger(props: ComboboxTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.Trigger
      data-slot="combobox-trigger"
      class={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-xs",
        "transition-colors duration-base ease-out",
        "disabled:pointer-events-none disabled:opacity-50",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.children} fallback={<ComboboxIcon />}>
        {local.children}
      </Show>
    </KobalteCombobox.Trigger>
  );
}

export type ComboboxIconProps = PolymorphicProps<
  "span",
  KobalteComboboxIconProps<"span">
> & {
  class?: string;
};

/** Шеврон. Kobalte по умолчанию рисует текстовый «▼» — заменяем иконкой. */
export function ComboboxIcon(props: ComboboxIconProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.Icon
      data-slot="combobox-icon"
      class={cn("text-muted-foreground", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<ChevronDown class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteCombobox.Icon>
  );
}

export type ComboboxContentProps = ComponentProps<"div"> &
  KobalteComboboxContentOptions & {
    class?: string;
  };

/**
 * Выпадающий список вместе с порталом: `Combobox.Portal` внутри, поэтому
 * потребитель о портале не думает. Ширину Kobalte подгоняет под поле
 * (`sameWidth` по умолчанию).
 */
export function ComboboxContent(props: ComboboxContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.Portal>
      <KobalteCombobox.Content
        data-slot="combobox-content"
        class={cn(popoverSurface, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteCombobox.Content>
    </KobalteCombobox.Portal>
  );
}

export type ComboboxListboxProps = Omit<ComponentProps<"ul">, "children"> & {
  /** Ссылка на прокручиваемый элемент — если список скроллится не сам. */
  scrollRef?: Accessor<HTMLElement | undefined>;
  /** Прокрутка к пункту при виртуализации. */
  scrollToItem?: (key: string) => void;
  class?: string;
};

/**
 * Список пунктов: `<ul role="listbox">`. Пункты приходят из `itemComponent`
 * корня, фокус остаётся в поле (`shouldUseVirtualFocus`), а текущий пункт
 * подсвечивается через `data-highlighted`.
 */
export function ComboboxListbox(props: ComboboxListboxProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.Listbox data-slot="combobox-listbox" class={cn(local.class)} {...rest} />
  );
}

export type ComboboxEmptyProps = ComponentProps<"div"> & { class?: string };

/**
 * Пустое состояние фильтра: показывается, только когда отфильтрованный список
 * пуст. Пустоту читаем из `listState` Kobalte (размер коллекции после
 * фильтрации) — потребителю не нужно передавать её самому.
 *
 * Чтобы блок вообще был достижим, корню нужен `allowsEmptyCollection`:
 * без него Kobalte закрывает список, как только фильтр не дал совпадений.
 */
export function ComboboxEmpty(props: ComboboxEmptyProps) {
  const context = useComboboxContext();
  const [local, rest] = splitProps(props, ["class", "children"]);

  const isEmpty = () => context.listState().collection().getSize() === 0;

  return (
    <Show when={isEmpty()}>
      <div
        data-slot="combobox-empty"
        class={cn("px-2 py-6 text-center text-sm text-muted-foreground", local.class)}
        {...rest}
      >
        {local.children}
      </div>
    </Show>
  );
}

export type ComboboxSectionProps = PolymorphicProps<
  "li",
  KobalteComboboxSectionProps<"li">
> & {
  class?: string;
};

/**
 * Группа пунктов. Kobalte рендерит её отдельным `<li role="presentation">`,
 * а пункты группы идут следом плоским списком — вложенности в DOM нет.
 */
export function ComboboxSection(props: ComboboxSectionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.Section
      data-slot="combobox-section"
      class={cn("mt-1 first:mt-0", local.class)}
      {...rest}
    />
  );
}

export type ComboboxGroupProps = ComboboxSectionProps & { class?: string };

/** Группа пунктов вместе с заголовком — короткая форма `ComboboxSection`. */
export function ComboboxGroup(props: ComboboxGroupProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <ComboboxSection data-slot="combobox-group" class={local.class} {...rest}>
      <ComboboxGroupLabel>{local.children}</ComboboxGroupLabel>
    </ComboboxSection>
  );
}

export type ComboboxGroupLabelProps = ComponentProps<"div"> & { class?: string };

/** Заголовок группы: приглушённый текст, не пункт списка. */
export function ComboboxGroupLabel(props: ComboboxGroupLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="combobox-group-label"
      class={cn("px-2 py-1.5 text-sm font-medium text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type ComboboxItemProps = PolymorphicProps<"li", KobalteComboboxItemProps<"li">> & {
  class?: string;
};

/**
 * Пункт списка. `item` — узел коллекции Kobalte: его отдаёт `itemComponent`
 * корня, руками такой объект не собирается.
 */
export function ComboboxItem(props: ComboboxItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.Item data-slot="combobox-item" class={cn(listItemSurface, local.class)} {...rest} />
  );
}

export type ComboboxItemLabelProps = PolymorphicProps<
  "div",
  KobalteComboboxItemLabelProps<"div">
> & {
  class?: string;
};

/**
 * Метка пункта: Kobalte связывает её с опцией через `aria-labelledby`, поэтому
 * доступное имя пункта берётся отсюда. В фильтруемом списке это ещё и текст,
 * по которому идёт поиск (`optionTextValue`).
 */
export function ComboboxItemLabel(props: ComboboxItemLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.ItemLabel
      data-slot="combobox-item-label"
      class={cn("min-w-0 flex-1 truncate", local.class)}
      {...rest}
    />
  );
}

export type ComboboxItemDescriptionProps = PolymorphicProps<
  "div",
  KobalteComboboxItemDescriptionProps<"div">
> & {
  class?: string;
};

/** Уточнение под меткой пункта: попадает в `aria-describedby` опции. */
export function ComboboxItemDescription(props: ComboboxItemDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.ItemDescription
      data-slot="combobox-item-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type ComboboxItemIndicatorProps = PolymorphicProps<
  "div",
  KobalteComboboxItemIndicatorProps<"div">
> & {
  class?: string;
};

/** Галочка выбранного пункта: выбор виден не только цветом. */
export function ComboboxItemIndicator(props: ComboboxItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.ItemIndicator
      data-slot="combobox-item-indicator"
      class={cn("shrink-0", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<Check class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteCombobox.ItemIndicator>
  );
}
