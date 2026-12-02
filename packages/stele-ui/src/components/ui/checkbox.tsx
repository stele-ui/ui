import {
  Show,
  createContext,
  createEffect,
  createSignal,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { Checkbox as KobalteCheckbox } from "@kobalte/core/checkbox";
import { Check, Minus } from "lucide-solid";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

/**
 * Атрибуты, которые Kobalte навешивает только на скрытый `<input>`.
 *
 * Роль, доступное имя и submit-значение живут именно на нём, а `<input>`
 * рисует `CheckboxControl` — поэтому корень отдаёт значения вниз контекстом,
 * а не пропсами через голову потребителя.
 */
type CheckboxInputProps = {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

/** Связка корня с частями: нормализованное состояние и доступное имя контрола. */
type CheckboxControlContextValue = {
  /** `checked` / `unchecked` — единый словарь состояний кита (CONTRACT §4.3). */
  state: Accessor<"checked" | "unchecked">;
  /** Нужен `CheckboxIndicator`, чтобы выбрать галочку или прочерк. */
  indeterminate: Accessor<boolean>;
  input: Accessor<CheckboxInputProps>;
};

const CheckboxControlContext = createContext<CheckboxControlContextValue>();

export type CheckboxProps = ComponentProps<typeof KobalteCheckbox> & {
  /** Ошибка контрола: `aria-invalid` на `<input>` и `validationState="invalid"`. */
  invalid?: boolean;
  class?: string;
};

/**
 * Флажок Stele UI: коробка 16px, галочка из `lucide-solid`.
 *
 * Внутри `<Field>` сам получает id контрола, `aria-describedby` и признак
 * ошибки. Видимая часть — `CheckboxControl`, но фокус и значение живут на
 * скрытом `<input>` внутри неё, поэтому клик по контролу обрабатывает Kobalte,
 * а не собственная разметка.
 *
 * @example
 * ```tsx
 * <Checkbox defaultChecked>
 *   <CheckboxControl>
 *     <CheckboxIndicator />
 *   </CheckboxControl>
 *   <CheckboxLabel>Принимаю условия</CheckboxLabel>
 * </Checkbox>
 * ```
 */
export function Checkbox(props: CheckboxProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "checked",
    "defaultChecked",
    "onChange",
    "invalid",
    "disabled",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
    "aria-invalid",
  ]);

  // Зеркало состояния: Kobalte сообщает о переключении только через `onChange`,
  // а `data-state` нужен снаружи — в общем словаре состояний кита.
  const [checked, setChecked] = createSignal(local.defaultChecked ?? local.checked ?? false);

  createEffect(() => {
    // Контролируемый проп сильнее зеркала: как только он появился или
    // изменился, подтягиваемся к нему.
    if (local.checked !== undefined) setChecked(local.checked);
  });

  /** Ошибка приходит пропом, `aria-invalid` или из `<Field>` — ведём к одному признаку. */
  const invalid = (): boolean => {
    if (local.invalid !== undefined) return local.invalid;
    if (local["aria-invalid"] === true || local["aria-invalid"] === "true") return true;
    return field?.invalid() ?? false;
  };

  const control: CheckboxControlContextValue = {
    state: () => (checked() ? "checked" : "unchecked"),
    indeterminate: () => props.indeterminate ?? false,
    input: () => ({
      // id контрола, а не обёртки: на него смотрит `label[for]` из `Field`.
      id: local.id ?? field?.controlId,
      "aria-label": local["aria-label"],
      "aria-labelledby": local["aria-labelledby"],
      "aria-describedby": mergeDescribedBy(local["aria-describedby"], field),
    }),
  };

  return (
    <CheckboxControlContext.Provider value={control}>
      <KobalteCheckbox
        data-slot="checkbox"
        data-state={control.state()}
        class={cn("group/checkbox flex items-start gap-2", local.class)}
        // Контролируемый режим задаёт именно проп: `checked` уходит в Kobalte
        // как значение, `defaultChecked` — как стартовое.
        checked={local.checked}
        defaultChecked={local.defaultChecked}
        disabled={local.disabled ?? field?.disabled()}
        validationState={invalid() ? "invalid" : "valid"}
        onChange={(value) => {
          // В контролируемом режиме Kobalte сам значение не меняет — иначе
          // `data-state` разъехался бы с реальным состоянием.
          setChecked(local.checked ?? value);
          local.onChange?.(value);
        }}
        {...rest}
      />
    </CheckboxControlContext.Provider>
  );
}

export type CheckboxControlProps = ComponentProps<typeof KobalteCheckbox.Control> & {
  class?: string;
};

/**
 * Видимая коробка флажка. Внутри лежит скрытый `<input>`: без него у контрола
 * не было бы ни роли, ни доступного имени, ни значения в форме.
 */
export function CheckboxControl(props: CheckboxControlProps) {
  const control = useContext(CheckboxControlContext);
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCheckbox.Control
      data-slot="checkbox-control"
      data-state={control?.state()}
      class={cn(
        // Радиус контрола — 4px (`rounded-md`), как у `input` и `button`;
        // 2px в теме оставлены плашкам и тегам.
        "size-4 shrink-0 rounded-md border border-input bg-card",
        "grid place-content-center transition-colors duration-base ease-out",
        "hover:border-border-hover",
        // Кольцо фокуса носит скрытый `<input>`, поэтому подсвечиваем коробку.
        "has-[:focus-visible]:border-ring",
        "data-[checked]:border-primary data-[checked]:bg-primary data-[checked]:text-primary-foreground",
        "data-[invalid]:border-destructive",
        "data-[disabled]:opacity-50",
        local.class,
      )}
      {...rest}
    >
      <KobalteCheckbox.Input {...(control?.input() ?? {})} />
      {local.children}
    </KobalteCheckbox.Control>
  );
}

export type CheckboxIndicatorProps = ComponentProps<typeof KobalteCheckbox.Indicator> & {
  class?: string;
};

/** Галочка (или прочерк в смешанном состоянии) внутри коробки. */
export function CheckboxIndicator(props: CheckboxIndicatorProps) {
  const control = useContext(CheckboxControlContext);
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCheckbox.Indicator
      data-slot="checkbox-indicator"
      class={cn("grid place-content-center text-current", local.class)}
      {...rest}
    >
      <Show
        when={control?.indeterminate()}
        fallback={<Check class="size-3.5" aria-hidden="true" />}
      >
        <Minus class="size-3.5" aria-hidden="true" />
      </Show>
    </KobalteCheckbox.Indicator>
  );
}

export type CheckboxLabelProps = ComponentProps<typeof KobalteCheckbox.Label> & {
  class?: string;
};

/** Подпись флажка: клик по ней переключает состояние. */
export function CheckboxLabel(props: CheckboxLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCheckbox.Label
      data-slot="checkbox-label"
      class={cn("text-sm leading-snug font-medium select-none", local.class)}
      {...rest}
    />
  );
}

export type CheckboxDescriptionProps = ComponentProps<typeof KobalteCheckbox.Description> & {
  class?: string;
};

/** Пояснение под подписью. Попадает в `aria-describedby` автоматически. */
export function CheckboxDescription(props: CheckboxDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCheckbox.Description
      data-slot="checkbox-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type CheckboxErrorMessageProps = ComponentProps<typeof KobalteCheckbox.ErrorMessage> & {
  class?: string;
};

/**
 * Текст ошибки. Kobalte показывает его только при `validationState="invalid"`,
 * поэтому пустой абзац в разметке не висит.
 */
export function CheckboxErrorMessage(props: CheckboxErrorMessageProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCheckbox.ErrorMessage
      data-slot="checkbox-error"
      role="alert"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}
