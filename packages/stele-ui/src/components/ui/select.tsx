import { Show, splitProps, type Accessor, type ComponentProps } from "solid-js";
import type { PolymorphicProps } from "@kobalte/core";
import {
  Select as KobalteSelect,
  useSelectContext,
  type SelectContentOptions as KobalteSelectContentOptions,
  type SelectIconProps as KobalteSelectIconProps,
  type SelectItemDescriptionProps as KobalteSelectItemDescriptionProps,
  type SelectItemIndicatorProps as KobalteSelectItemIndicatorProps,
  type SelectItemLabelProps as KobalteSelectItemLabelProps,
  type SelectItemProps as KobalteSelectItemProps,
  type SelectRootProps as KobalteSelectRootProps,
  type SelectSectionProps as KobalteSelectSectionProps,
  type SelectTriggerProps as KobalteSelectTriggerProps,
  type SelectValueProps as KobalteSelectValueProps,
} from "@kobalte/core/select";
import { Check, ChevronDown } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, mergeLabelledBy, useField } from "./field";
import { controlSurface, listItemSurface, popoverSurface } from "../../lib/surfaces";

/**
 * Select Stele UI — выбор одного или нескольких значений из списка.
 *
 * Поведение и ARIA целиком на `@kobalte/core/select`: роль `listbox`, навигация
 * стрелками/Home/End, поиск по первой букве, возврат фокуса на триггер.
 * Список — не поле ввода: печатать в него нельзя, поэтому «поверхность
 * контрола» живёт на триггере.
 *
 * Пункты списка Kobalte собирает из пропса `options`, а разметку пункта
 * запрашивает через `itemComponent`. Это его штатный контракт: `<SelectItem>`
 * и соседи предназначены для использования внутри `itemComponent` /
 * `sectionComponent`, а не как самостоятельные дети `SelectContent`.
 *
 * @example
 * ```tsx
 * <Select
 *   options={COUNTRIES}
 *   optionValue="code"
 *   optionTextValue="name"
 *   placeholder="Выберите страну"
 *   itemComponent={(props) => (
 *     <SelectItem item={props.item}>
 *       <SelectItemLabel>{props.item.rawValue.name}</SelectItemLabel>
 *       <SelectItemIndicator />
 *     </SelectItem>
 *   )}
 * >
 *   <SelectTrigger>
 *     <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
 *     <SelectIcon />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectListbox />
 *   </SelectContent>
 * </Select>
 * ```
 */

export type SelectProps<Option, OptGroup = never> = PolymorphicProps<
  "div",
  KobalteSelectRootProps<Option, OptGroup, "div">
> & {
  /** Ошибка поля: триггер получает `data-invalid` и красную рамку. */
  invalid?: boolean;
  class?: string;
};

/**
 * Корень списка. Внутри `<Field>` сам получает `disabled` и признак ошибки —
 * связывать вручную ничего не нужно. `id` остаётся за `SelectTrigger`: именно
 * триггер — фокусируемый контрол, на него смотрит `label[for]` поля.
 */
export function Select<Option, OptGroup = never>(props: SelectProps<Option, OptGroup>) {
  const field = useField();
  const [local, rest] = splitProps(props as SelectProps<Option, OptGroup>, [
    "class",
    "invalid",
    "disabled",
  ]);

  return (
    <KobalteSelect
      data-slot="select"
      disabled={local.disabled ?? field?.disabled()}
      // Kobalte красит триггер по `validationState`: булев `invalid` кита
      // переводим в его словарь. "valid" по умолчанию — чтобы data-атрибут
      // состояния всегда был на месте, а не появлялся только при ошибке.
      validationState={local.invalid ?? field?.invalid() ? "invalid" : "valid"}
      class={cn("w-full", local.class)}
      {...rest}
    />
  );
}

export type SelectTriggerProps = PolymorphicProps<
  "button",
  KobalteSelectTriggerProps<"button">
> &
  VariantProps<typeof selectTriggerVariants> & {
    class?: string;
  };

/**
 * Размеры триггера — та же шкала, что у `Input`: 28 / 36 / 44px. Держим её
 * здесь, а не в `lib/surfaces.ts`: поверхность контрола общая с `date-picker`,
 * а высота триггера — только его.
 */
export const selectTriggerVariants = cva(
  "flex items-center justify-between gap-2 text-left",
  {
    variants: {
      size: {
        sm: "h-control-sm px-2.5",
        md: "h-control-md px-3",
        lg: "h-control-lg px-3.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Триггер списка — кнопка с ролью `button` и `aria-haspopup="listbox"`.
 * Рамка — общая `controlSurface`, фокус подсвечивает границу, кольцо кита
 * приходит из базового слоя темы.
 */
export function SelectTrigger(props: SelectTriggerProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
    "aria-labelledby",
  ]);

  return (
    <KobalteSelect.Trigger
      data-slot="select-trigger"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      // Kobalte сам ставит сюда id значения, а `aria-labelledby` перебивает
      // нативный `label[for]`. Без id метки поля триггер остаётся без
      // доступного имени: скринридер читает только выбранное значение.
      aria-labelledby={mergeLabelledBy(local["aria-labelledby"], field)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        controlSurface,
        "data-[invalid]:border-destructive",
        selectTriggerVariants({ size: local.size }),
        local.class,
      )}
      {...rest}
    />
  );
}

export type SelectValueProps<Option = unknown> = PolymorphicProps<
  "span",
  KobalteSelectValueProps<Option, "span">
> & {
  class?: string;
};

/**
 * Выбранное значение. Без детей Kobalte ничего не покажет — он не знает, как
 * печатать объект опции, поэтому текст задаётся рендер-пропом:
 *
 * ```tsx
 * <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
 * ```
 *
 * Плейсхолдер приходит из пропса `placeholder` корня. Признак «значение не
 * выбрано» ставим сами (`data-placeholder`, словарь состояний кита): Kobalte
 * вешает на этот же узел свой `data-placeholder-shown`, но по контракту кита
 * имена состояний пишутся руками — так же, как в `native-select`.
 */
export function SelectValue<Option = unknown>(props: SelectValueProps<Option>) {
  const context = useSelectContext();
  const [local, rest] = splitProps(props, ["class", "children"]);

  const isPlaceholder = () => context.listState().selectionManager().isEmpty();

  return (
    <KobalteSelect.Value
      data-slot="select-value"
      data-placeholder={isPlaceholder() ? "" : undefined}
      class={cn(
        "min-w-0 flex-1 truncate text-left data-[placeholder]:text-muted-foreground",
        local.class,
      )}
      {...rest}
    >
      {local.children}
    </KobalteSelect.Value>
  );
}

export type SelectIconProps = PolymorphicProps<"span", KobalteSelectIconProps<"span">> & {
  class?: string;
};

/** Шеврон справа. Kobalte по умолчанию рисует текстовый «▼» — заменяем иконкой. */
export function SelectIcon(props: SelectIconProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSelect.Icon
      data-slot="select-icon"
      class={cn("shrink-0 text-muted-foreground", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<ChevronDown class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteSelect.Icon>
  );
}

export type SelectContentProps = ComponentProps<"div"> &
  KobalteSelectContentOptions & {
    class?: string;
  };

/**
 * Выпадающий список вместе с порталом: `Select.Portal` внутри, поэтому
 * потребитель о портале не думает. Слой уходит в `document.body` — иначе его
 * срежет `overflow` родителя.
 */
export function SelectContent(props: SelectContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSelect.Portal>
      <KobalteSelect.Content
        data-slot="select-content"
        class={cn(popoverSurface, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteSelect.Content>
    </KobalteSelect.Portal>
  );
}

// `children` у списка занят виртуализацией Kobalte, а пункты приходят из
// `itemComponent` корня — потребителю этот слот не нужен, поэтому убираем.
export type SelectListboxProps = Omit<ComponentProps<"ul">, "children"> & {
  /** Ссылка на прокручиваемый элемент — если список скроллится не сам. */
  scrollRef?: Accessor<HTMLElement | undefined>;
  /** Прокрутка к пункту при виртуализации. */
  scrollToItem?: (key: string) => void;
  class?: string;
};

/**
 * Список пунктов: `<ul role="listbox">`. Пункты приходят из `itemComponent`
 * корня, поэтому детей у него нет.
 *
 * Кольцо фокуса здесь гасим сознательно. Kobalte при открытии переносит
 * настоящий фокус на сам список, и общее правило темы (`:focus-visible`)
 * рисовало вокруг поповера второй кадр 2px цветом `--ring` — в светлой теме
 * чёрный, в тёмной белый. Признак фокуса для клавиатуры остаётся: активный
 * пункт подсвечен через `data-highlighted` (см. `listItemSurface`), ровно как
 * в меню кита.
 */
export function SelectListbox(props: SelectListboxProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Listbox
      data-slot="select-listbox"
      class={cn("outline-none", local.class)}
      {...rest}
    />
  );
}

export type SelectSectionProps = PolymorphicProps<"li", KobalteSelectSectionProps<"li">> & {
  class?: string;
};

/**
 * Группа пунктов. Kobalte рендерит её как отдельный `<li role="presentation">`,
 * а сами пункты группы идут следом плоским списком — вложенности в DOM нет.
 * Нужен заголовок — берите `SelectGroup` или вложите `SelectGroupLabel`.
 */
export function SelectSection(props: SelectSectionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Section
      data-slot="select-section"
      class={cn("mt-1 first:mt-0", local.class)}
      {...rest}
    />
  );
}

export type SelectGroupProps = SelectSectionProps & { class?: string };

/** Группа пунктов вместе с заголовком — короткая форма `SelectSection`. */
export function SelectGroup(props: SelectGroupProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <SelectSection data-slot="select-group" class={local.class} {...rest}>
      <SelectGroupLabel>{local.children}</SelectGroupLabel>
    </SelectSection>
  );
}

export type SelectGroupLabelProps = ComponentProps<"div"> & { class?: string };

/** Заголовок группы: приглушённый текст, не пункт списка. */
export function SelectGroupLabel(props: SelectGroupLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="select-group-label"
      class={cn("px-2 py-1.5 text-sm font-medium text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SelectItemProps = PolymorphicProps<"li", KobalteSelectItemProps<"li">> & {
  class?: string;
};

/**
 * Пункт списка. `item` — узел коллекции Kobalte: его отдаёт `itemComponent`
 * корня, руками такой объект не собирается.
 */
export function SelectItem(props: SelectItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Item data-slot="select-item" class={cn(listItemSurface, local.class)} {...rest} />
  );
}

export type SelectItemLabelProps = PolymorphicProps<
  "div",
  KobalteSelectItemLabelProps<"div">
> & {
  class?: string;
};

/**
 * Метка пункта. Kobalte связывает её с опцией через `aria-labelledby`, поэтому
 * доступное имя пункта берётся отсюда, а не из текста всего пункта.
 * `flex-1` раздвигает пункт так, что индикатор выбора уезжает вправо.
 */
export function SelectItemLabel(props: SelectItemLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.ItemLabel
      data-slot="select-item-label"
      class={cn("min-w-0 flex-1 truncate", local.class)}
      {...rest}
    />
  );
}

export type SelectItemDescriptionProps = PolymorphicProps<
  "div",
  KobalteSelectItemDescriptionProps<"div">
> & {
  class?: string;
};

/** Уточнение под меткой пункта: попадает в `aria-describedby` опции. */
export function SelectItemDescription(props: SelectItemDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.ItemDescription
      data-slot="select-item-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SelectItemIndicatorProps = PolymorphicProps<
  "div",
  KobalteSelectItemIndicatorProps<"div">
> & {
  class?: string;
};

/**
 * Галочка выбранного пункта. Показывается только у выбранных — этим Kobalte
 * закрывает требование «выбор виден не только цветом».
 */
export function SelectItemIndicator(props: SelectItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSelect.ItemIndicator
      data-slot="select-item-indicator"
      class={cn("shrink-0", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<Check class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteSelect.ItemIndicator>
  );
}

export type SelectLabelProps = ComponentProps<"span"> & { class?: string };

/** Метка списка для случая без `<Field>`: по клику переводит фокус на триггер. */
export function SelectLabel(props: SelectLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Label
      data-slot="select-label"
      class={cn("flex w-fit items-center text-sm font-medium text-foreground select-none", local.class)}
      {...rest}
    />
  );
}

export type SelectDescriptionProps = ComponentProps<"div"> & { class?: string };

/** Подсказка списка: Kobalte сам добавляет её id в `aria-describedby` триггера. */
export function SelectDescription(props: SelectDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Description
      data-slot="select-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SelectErrorMessageProps = ComponentProps<"div"> & { class?: string };

/** Текст ошибки: Kobalte включает его в `aria-describedby`, роль — `alert`. */
export function SelectErrorMessage(props: SelectErrorMessageProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.ErrorMessage
      data-slot="select-error-message"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}

export type SelectSeparatorProps = ComponentProps<"hr"> & { class?: string };

/** Горизонтальный разделитель между секциями или пунктами выпадающего списка. */
export function SelectSeparator(props: SelectSeparatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <hr
      data-slot="select-separator"
      class={cn("-mx-1 my-1 border-border", local.class)}
      {...rest}
    />
  );
}
