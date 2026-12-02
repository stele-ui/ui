import {
  For,
  Show,
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Поле — опорный компонент группы «Формы и ввод».
 *
 * Задача: избавить потребителя от ручной склейки `id`, `for`,
 * `aria-describedby` и `aria-invalid`. Контролы Stele (`Input`, `Textarea`,
 * `NativeSelect`, `Select`, `Combobox`, `Slider`…) сами читают этот контекст
 * и подставляют нужные атрибуты, поэтому разметка остаётся плоской:
 *
 * ```tsx
 * <Field invalid={!!error()}>
 *   <FieldLabel>Почта</FieldLabel>
 *   <Input type="email" />
 *   <FieldDescription>Рабочий адрес</FieldDescription>
 *   <FieldError>{error()}</FieldError>
 * </Field>
 * ```
 *
 * Контекст отдаётся и наружу (`useField`), чтобы свои контролы в приложении
 * получали ту же связку бесплатно.
 */
export type FieldContextValue = {
  /** id контрола внутри поля — на него смотрит `label[for]`. */
  controlId: string;
  /** id метки поля — нужен контролам, которым `label[for]` не помогает (см. `SelectTrigger`). */
  labelId: string;
  /** id подсказки; попадает в `aria-describedby`, только если подсказка отрисована. */
  descriptionId: string;
  /** id текста ошибки; попадает в `aria-describedby`, только если ошибка отрисована. */
  errorId: string;
  /** Поле помечено ошибочным — контрол получает `aria-invalid`. */
  invalid: Accessor<boolean>;
  /** Поле выключено — контрол получает `disabled`. */
  disabled: Accessor<boolean>;
  hasDescription: Accessor<boolean>;
  hasError: Accessor<boolean>;
  setHasDescription: (value: boolean) => void;
  setHasError: (value: boolean) => void;
};

const FieldContext = createContext<FieldContextValue>();

/** Возвращает ближайшее поле или `undefined`, если контрол стоит вне `<Field>`. */
export function useField(): FieldContextValue | undefined {
  return useContext(FieldContext);
}

/**
 * Собирает `aria-describedby` из подсказки и ошибки.
 *
 * Ссылаемся только на реально отрисованные элементы: «висячий» id в
 * `aria-describedby` заставляет скринридер молчать о подсказке, которая
 * появится позже, и мешает отладке.
 */
export function fieldDescribedBy(field: FieldContextValue | undefined): string | undefined {
  if (!field) return undefined;
  const ids = [
    field.hasDescription() ? field.descriptionId : undefined,
    field.hasError() ? field.errorId : undefined,
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

/** Склеивает внешний `aria-describedby` с автоматическим. */
export function mergeDescribedBy(
  external: string | undefined,
  field: FieldContextValue | undefined,
): string | undefined {
  const merged = [external, fieldDescribedBy(field)].filter(Boolean).join(" ");
  return merged.length > 0 ? merged : undefined;
}

/**
 * Склеивает внешний `aria-labelledby` с id метки поля.
 *
 * Нужно там, где `label[for]` не работает: примитив сам ставит контролу
 * `aria-labelledby` на своё значение, а этот атрибут по правилам вычисления
 * доступного имени перебивает нативную связь с `<label>`. Так ведёт себя
 * `Select` в Kobalte — без склейки поле остаётся без имени, и скринридер
 * читает только текущее значение.
 */
export function mergeLabelledBy(
  external: string | undefined,
  field: FieldContextValue | undefined,
): string | undefined {
  const merged = [external, field?.labelId].filter(Boolean).join(" ");
  return merged.length > 0 ? merged : undefined;
}

export const fieldVariants = cva("group/field flex w-full min-w-0", {
  variants: {
    orientation: {
      vertical: "flex-col gap-2",
      horizontal: "flex-row items-center gap-3",
      /** На узком экране — колонка, от `sm` — строка. */
      responsive: "flex-col gap-2 sm:flex-row sm:items-center sm:gap-3",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export type FieldProps = Omit<ComponentProps<"div">, "id"> &
  VariantProps<typeof fieldVariants> & {
    /** Явный id контрола; по умолчанию генерируется. */
    id?: string;
    /** Ошибка поля: контрол внутри получит `aria-invalid`. */
    invalid?: boolean;
    /** Блокировка поля: контрол внутри получит `disabled`. */
    disabled?: boolean;
    class?: string;
  };

/** Корень поля: держит контекст и раскладку «метка → контрол → подсказка». */
export function Field(props: FieldProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "orientation",
    "invalid",
    "disabled",
    "children",
  ]);

  const uid = createUniqueId();
  const [hasDescription, setHasDescription] = createSignal(false);
  const [hasError, setHasError] = createSignal(false);

  const context: FieldContextValue = {
    controlId: local.id ?? `field-${uid}`,
    labelId: `field-${uid}-label`,
    descriptionId: `field-${uid}-description`,
    errorId: `field-${uid}-error`,
    invalid: () => local.invalid ?? false,
    disabled: () => local.disabled ?? false,
    hasDescription,
    hasError,
    setHasDescription,
    setHasError,
  };

  return (
    <FieldContext.Provider value={context}>
      <div
        data-slot="field"
        role="group"
        data-orientation={local.orientation ?? "vertical"}
        data-invalid={local.invalid ? "" : undefined}
        data-disabled={local.disabled ? "" : undefined}
        class={cn(fieldVariants({ orientation: local.orientation }), local.class)}
        {...rest}
      >
        {local.children}
      </div>
    </FieldContext.Provider>
  );
}

export type FieldLabelProps = ComponentProps<"label"> & { class?: string };

/**
 * Метка поля. `for` подставляется автоматически — как и `for` у контрола `id`.
 * `id` метки тоже проставляется: на него ссылается `aria-labelledby` тех
 * контролов, где нативная связь не срабатывает.
 */
export function FieldLabel(props: FieldLabelProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class", "for", "id"]);

  return (
    <label
      data-slot="field-label"
      id={local.id ?? field?.labelId}
      for={local.for ?? field?.controlId}
      class={cn(
        "flex w-fit items-center gap-2 text-sm leading-none font-medium text-foreground select-none",
        "group-data-[disabled]/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type FieldDescriptionProps = ComponentProps<"p"> & { class?: string };

/** Подсказка под контролом: попадает в `aria-describedby` автоматически. */
export function FieldDescription(props: FieldDescriptionProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class"]);

  onMount(() => {
    field?.setHasDescription(true);
    onCleanup(() => field?.setHasDescription(false));
  });

  return (
    <p
      data-slot="field-description"
      id={field?.descriptionId}
      class={cn(
        // `m-0` — не перестраховка: поле — flex-колонка с шагом 8px, а
        // окружение (проза доки, любой чужой CSS) умеет вешать на `<p>` свои
        // отступы. Они складываются с `gap` и разрывают ритм формы.
        "m-0 text-sm text-muted-foreground",
        "group-data-[disabled]/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type FieldErrorProps = ComponentProps<"p"> & {
  /** Массив ошибок валидатора (Standard Schema / TanStack Form / React Hook Form-совместимый формат). */
  errors?: Array<{ message?: string } | string | undefined>;
  class?: string;
};

/**
 * Текст ошибки. Рендерится только при непустом содержимом: пустой абзац
 * ломает отступы и добавляет в `aria-describedby` мёртвую ссылку.
 *
 * Поддерживает как прямой `children`, так и массив `errors`: пустые и
 * дублирующиеся сообщения отфильтровываются, одно сообщение выводится текстом,
 * несколько — списком `<ul class="list-disc pl-4">`.
 *
 * Наличие текста отслеживается эффектом, а не `onMount`: ошибка обычно
 * появляется уже после первой отрисовки, и `aria-describedby` обязан
 * появиться вместе с ней.
 */
export function FieldError(props: FieldErrorProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class", "children", "errors"]);

  const uniqueErrors = (): string[] => {
    if (!local.errors?.length) return [];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of local.errors) {
      const msg = typeof item === "string" ? item.trim() : item?.message?.trim();
      if (msg && !seen.has(msg)) {
        seen.add(msg);
        list.push(msg);
      }
    }
    return list;
  };

  const rendered: Accessor<JSX.Element | undefined> = () => {
    if (local.children) return local.children;
    const messages = uniqueErrors();
    if (messages.length === 0) return undefined;
    if (messages.length === 1) return messages[0];
    return (
      <ul class="list-disc pl-4">
        <For each={messages}>{(msg) => <li>{msg}</li>}</For>
      </ul>
    );
  };

  createEffect(() => {
    field?.setHasError(Boolean(rendered()));
    onCleanup(() => field?.setHasError(false));
  });

  return (
    <Show when={rendered()}>
      <p
        data-slot="field-error"
        id={field?.errorId}
        role="alert"
        class={cn("m-0 text-sm text-destructive", local.class)}
        {...rest}
      >
        {rendered()}
      </p>
    </Show>
  );
}

export type FieldContentProps = ComponentProps<"div"> & { class?: string };

/** Обёртка контрола, когда рядом с ним нужен блок справа (кнопка, счётчик). */
export function FieldContent(props: FieldContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div data-slot="field-content" class={cn("flex flex-1 flex-col gap-1", local.class)} {...rest} />
  );
}

export type FieldTitleProps = ComponentProps<"div"> & { class?: string };

/** Заголовок внутри поля — когда метка не `<label>`, а подпись группы. */
export function FieldTitle(props: FieldTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="field-title"
      class={cn("text-sm font-medium text-foreground", local.class)}
      {...rest}
    />
  );
}

export type FieldGroupProps = ComponentProps<"div"> & { class?: string };

/** Набор полей формы: задаёт вертикальный ритм между ними. */
export function FieldGroup(props: FieldGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div data-slot="field-group" class={cn("flex w-full flex-col gap-5", local.class)} {...rest} />
  );
}

export type FieldSetProps = ComponentProps<"fieldset"> & { class?: string };

/** Группа полей с общим заголовком — семантический `<fieldset>`. */
export function FieldSet(props: FieldSetProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <fieldset
      data-slot="field-set"
      class={cn("flex min-w-0 flex-col gap-4 border-0 p-0", local.class)}
      {...rest}
    />
  );
}

export type FieldLegendProps = ComponentProps<"legend"> & { class?: string };

/** Заголовок `<fieldset>`: mono-капс с разрядкой, как техническая подпись. */
export function FieldLegend(props: FieldLegendProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <legend data-slot="field-legend" class={cn("label-mono mb-1 p-0", local.class)} {...rest} />
  );
}

export type FieldSeparatorProps = ComponentProps<"div"> & { class?: string };

/**
 * Разделитель между смысловыми блоками формы.
 * Если передан `children`, рисует центрированную подпись поверх `hairline`.
 */
export function FieldSeparator(props: FieldSeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <div
      data-slot="field-separator"
      role="separator"
      data-content={local.children ? "" : undefined}
      class={cn(
        local.children ? "relative my-2 flex items-center justify-center" : "hairline my-1",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.children}>
        <div class="hairline absolute inset-x-0 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <span
          data-slot="field-separator-content"
          class="relative bg-background px-2 text-sm text-muted-foreground"
        >
          {local.children}
        </span>
      </Show>
    </div>
  );
}
