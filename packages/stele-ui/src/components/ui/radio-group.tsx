import {
  createContext,
  createEffect,
  createSignal,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { RadioGroup as KobalteRadioGroup } from "@kobalte/core/radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

/**
 * Раскладка группы. Kobalte сообщает ориентацию в `aria-orientation`, поэтому
 * горизонтальная группа обязана выглядеть строкой — иначе разметка врёт
 * скринридеру.
 */
export const radioGroupVariants = cva("flex flex-col gap-2", {
  variants: {
    orientation: {
      vertical: "flex-col",
      horizontal: "flex-row flex-wrap items-center gap-4",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

/**
 * Зеркало выбранного значения группы.
 *
 * Пункту нужно знать своё состояние (`data-state` — единый словарь кита,
 * CONTRACT §4.3), а Kobalte отдаёт его только внутри себя: `onChange` корня
 * плюс контролируемый проп. Свой контекст держит это значение рядом с
 * разметкой и не заставляет потребителя прокидывать `value` в каждый пункт.
 */
const RadioGroupValueContext = createContext<Accessor<string>>();

/**
 * Состояние конкретного пункта — для `RadioGroupItemControl`, которому
 * Kobalte не отдаёт значение соседнего пункта.
 */
const RadioGroupItemStateContext = createContext<Accessor<"checked" | "unchecked">>();

export type RadioGroupProps = ComponentProps<typeof KobalteRadioGroup> &
  VariantProps<typeof radioGroupVariants> & {
    /** Ошибка группы: `validationState="invalid"` и `data-invalid` у пунктов. */
    invalid?: boolean;
    class?: string;
  };

/**
 * Группа радиокнопок: один выбор из списка.
 *
 * Клавиатура и ARIA — Kobalte: `role="radiogroup"`, стрелки и Space, один
 * `tabindex` на группу. Внутри `<Field>` группа получает id, `aria-describedby`
 * и признак ошибки, а описания и текст ошибки попадают в `aria-describedby`
 * каждого пункта.
 *
 * @example
 * ```tsx
 * <RadioGroup defaultValue="md" aria-label="Плотность">
 *   <RadioGroupItem value="sm">
 *     <RadioGroupItemControl>
 *       <RadioGroupItemIndicator />
 *     </RadioGroupItemControl>
 *     <RadioGroupItemLabel>Плотно</RadioGroupItemLabel>
 *   </RadioGroupItem>
 * </RadioGroup>
 * ```
 */
export function RadioGroup(props: RadioGroupProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "value",
    "defaultValue",
    "onChange",
    "invalid",
    "disabled",
    "orientation",
    "aria-invalid",
    "aria-describedby",
  ]);

  // Зеркало значения: Kobalte сообщает о выборе только через `onChange`,
  // а `data-state` пунктов живёт снаружи.
  const [value, setValue] = createSignal(local.defaultValue ?? local.value ?? "");

  createEffect(() => {
    // Контролируемый проп сильнее зеркала: как только он появился или
    // изменился, подтягиваемся к нему.
    if (local.value !== undefined) setValue(local.value);
  });

  /** Ошибка приходит пропом, `aria-invalid` или из `<Field>` — ведём к одному признаку. */
  const invalid = (): boolean => {
    if (local.invalid !== undefined) return local.invalid;
    if (local["aria-invalid"] === true || local["aria-invalid"] === "true") return true;
    return field?.invalid() ?? false;
  };

  return (
    <RadioGroupValueContext.Provider value={value}>
      <KobalteRadioGroup
        data-slot="radio-group"
        id={local.id ?? field?.controlId}
        class={cn(radioGroupVariants({ orientation: local.orientation }), local.class)}
        orientation={local.orientation}
        value={local.value}
        defaultValue={local.defaultValue}
        disabled={local.disabled ?? field?.disabled()}
        validationState={invalid() ? "invalid" : "valid"}
        aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
        onChange={(next) => {
          // В контролируемом режиме Kobalte сам значение не меняет — иначе
          // `data-state` пунктов разъехался бы с реальным выбором.
          setValue(local.value ?? next);
          local.onChange?.(next);
        }}
        {...rest}
      />
    </RadioGroupValueContext.Provider>
  );
}

export type RadioGroupLabelProps = ComponentProps<typeof KobalteRadioGroup.Label> & {
  class?: string;
};

/** Заголовок группы: связывается с `role="radiogroup"` через `aria-labelledby`. */
export function RadioGroupLabel(props: RadioGroupLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.Label
      data-slot="radio-group-label"
      class={cn("text-sm font-medium text-foreground", local.class)}
      {...rest}
    />
  );
}

export type RadioGroupDescriptionProps = ComponentProps<typeof KobalteRadioGroup.Description> & {
  class?: string;
};

/** Пояснение к группе: попадает в `aria-describedby` каждого пункта. */
export function RadioGroupDescription(props: RadioGroupDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.Description
      data-slot="radio-group-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type RadioGroupErrorMessageProps = ComponentProps<typeof KobalteRadioGroup.ErrorMessage> & {
  class?: string;
};

/**
 * Текст ошибки группы. Kobalte показывает его только при
 * `validationState="invalid"`, поэтому пустой абзац в разметке не висит.
 */
export function RadioGroupErrorMessage(props: RadioGroupErrorMessageProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.ErrorMessage
      data-slot="radio-group-error"
      role="alert"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}

export type RadioGroupItemProps = ComponentProps<typeof KobalteRadioGroup.Item> & {
  class?: string;
};

/** Пункт группы: строка «кружок + подпись». */
export function RadioGroupItem(props: RadioGroupItemProps) {
  const groupValue = useContext(RadioGroupValueContext);
  const [local, rest] = splitProps(props, ["class", "value"]);

  const state = (): "checked" | "unchecked" =>
    groupValue?.() === local.value ? "checked" : "unchecked";

  return (
    <RadioGroupItemStateContext.Provider value={state}>
      <KobalteRadioGroup.Item
        data-slot="radio-group-item"
        data-state={state()}
        class={cn("flex items-start gap-2", local.class)}
        value={local.value}
        {...rest}
      />
    </RadioGroupItemStateContext.Provider>
  );
}

export type RadioGroupItemControlProps = ComponentProps<typeof KobalteRadioGroup.ItemControl> & {
  class?: string;
};

/**
 * Видимый кружок пункта. Внутри — скрытый `<input type="radio">`: без него у
 * пункта не было бы ни роли, ни доступного имени, ни значения в форме.
 */
export function RadioGroupItemControl(props: RadioGroupItemControlProps) {
  const state = useContext(RadioGroupItemStateContext);
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteRadioGroup.ItemControl
      data-slot="radio-group-item-control"
      data-state={state?.()}
      class={cn(
        "size-4 shrink-0 rounded-full border border-input bg-card",
        "grid place-content-center transition-colors duration-base ease-out",
        "hover:border-border-hover",
        // Кольцо фокуса носит скрытый `<input>`, поэтому подсвечиваем кружок.
        "has-[:focus-visible]:border-ring",
        "data-[checked]:border-primary",
        "data-[invalid]:border-destructive",
        "data-[disabled]:opacity-50",
        local.class,
      )}
      {...rest}
    >
      <KobalteRadioGroup.ItemInput />
      {local.children}
    </KobalteRadioGroup.ItemControl>
  );
}

export type RadioGroupItemIndicatorProps = ComponentProps<
  typeof KobalteRadioGroup.ItemIndicator
> & {
  class?: string;
};

/** Точка внутри кружка. Kobalte рисует её только у выбранного пункта. */
export function RadioGroupItemIndicator(props: RadioGroupItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.ItemIndicator
      data-slot="radio-group-item-indicator"
      // 8px, а не 6px: внутри 16px-кружка с рамкой точка должна читаться
      // силуэтом, а не зависеть от контраста с фоном (эталон shadcn — size-2).
      class={cn("size-2 rounded-full bg-primary", local.class)}
      {...rest}
    />
  );
}

export type RadioGroupItemLabelProps = ComponentProps<typeof KobalteRadioGroup.ItemLabel> & {
  class?: string;
};

/** Подпись пункта: клик по ней выбирает пункт. */
export function RadioGroupItemLabel(props: RadioGroupItemLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.ItemLabel
      data-slot="radio-group-item-label"
      class={cn("text-sm leading-snug font-medium select-none", local.class)}
      {...rest}
    />
  );
}

export type RadioGroupItemDescriptionProps = ComponentProps<
  typeof KobalteRadioGroup.ItemDescription
> & {
  class?: string;
};

/** Пояснение к пункту: попадает в `aria-describedby` его `<input>`. */
export function RadioGroupItemDescription(props: RadioGroupItemDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.ItemDescription
      data-slot="radio-group-item-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
