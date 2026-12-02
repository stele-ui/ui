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
import { Switch as KobalteSwitch } from "@kobalte/core/switch";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

/**
 * Атрибуты, которые Kobalte навешивает только на скрытый `<input>`.
 *
 * Переключатель — это `<input type="checkbox" role="switch">`, спрятанный в
 * треке: он держит роль, доступное имя и значение для формы, а трек рисует
 * `SwitchControl`. Поэтому корень передаёт значения вниз контекстом.
 */
type SwitchInputProps = {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

/** Связка корня с частями: нормализованное состояние и доступное имя контрола. */
type SwitchControlContextValue = {
  /** `on` / `off` — так тумблер читается в общем словаре состояний кита. */
  state: Accessor<"on" | "off">;
  input: Accessor<SwitchInputProps>;
};

const SwitchControlContext = createContext<SwitchControlContextValue>();

export type SwitchProps = ComponentProps<typeof KobalteSwitch> & {
  /** Ошибка контрола: `aria-invalid` на `<input>` и `validationState="invalid"`. */
  invalid?: boolean;
  class?: string;
};

/**
 * Тумблер Stele UI: трек 36×20, бегунок 14px, `data-state="on" | "off"`.
 *
 * Внутри `<Field>` сам получает id контрола, `aria-describedby` и признак
 * ошибки.
 *
 * @example
 * ```tsx
 * <Switch defaultChecked>
 *   <SwitchControl>
 *     <SwitchThumb />
 *   </SwitchControl>
 *   <SwitchLabel>Показывать черновики</SwitchLabel>
 * </Switch>
 * ```
 */
export function Switch(props: SwitchProps) {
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

  const control: SwitchControlContextValue = {
    state: () => (checked() ? "on" : "off"),
    input: () => ({
      // id контрола, а не обёртки: на него смотрит `label[for]` из `Field`.
      id: local.id ?? field?.controlId,
      "aria-label": local["aria-label"],
      "aria-labelledby": local["aria-labelledby"],
      "aria-describedby": mergeDescribedBy(local["aria-describedby"], field),
    }),
  };

  return (
    <SwitchControlContext.Provider value={control}>
      <KobalteSwitch
        data-slot="switch"
        data-state={control.state()}
        class={cn("group/switch flex items-center gap-2", local.class)}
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
    </SwitchControlContext.Provider>
  );
}

export type SwitchControlProps = ComponentProps<typeof KobalteSwitch.Control> & {
  class?: string;
};

/**
 * Трек тумблера. Внутри — бегунок и скрытый `<input>`: без него у контрола
 * не было бы ни роли `switch`, ни значения в форме.
 */
export function SwitchControl(props: SwitchControlProps) {
  const control = useContext(SwitchControlContext);
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSwitch.Control
      data-slot="switch-control"
      data-state={control?.state()}
      class={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-input bg-muted",
        "transition-colors duration-slow ease-out motion-reduce:transition-none",
        "hover:border-border-hover",
        // Кольцо фокуса носит скрытый `<input>`, поэтому подсвечиваем трек.
        "has-[:focus-visible]:border-ring",
        "data-[checked]:border-primary data-[checked]:bg-primary",
        "data-[invalid]:border-destructive",
        "data-[disabled]:opacity-50",
        local.class,
      )}
      {...rest}
    >
      {/* Бегунок: свой по умолчанию, либо тот, что собрал потребитель. */}
      <Show when={local.children} fallback={<SwitchThumb />}>
        {local.children}
      </Show>
      <KobalteSwitch.Input {...(control?.input() ?? {})} />
    </KobalteSwitch.Control>
  );
}

export type SwitchThumbProps = ComponentProps<typeof KobalteSwitch.Thumb> & {
  class?: string;
};

/**
 * Бегунок тумблера: круг 14px, уезжает на 16px вправо — ровно настолько,
 * чтобы зазор до краёв трека остался одинаковым (3px с обеих сторон).
 *
 * Цвет — от состояния трека, а не «всегда светлый»: в светлой теме бегунок
 * тёмный на светлом треке и белый на чёрном, в тёмной — наоборот. Пара
 * `--foreground` / `--primary-foreground` переворачивается вместе с темой,
 * поэтому оба состояния читаются в обеих темах. У shadcn бегунок всегда
 * `bg-background`: в тёмной теме он сливался с выключенным треком.
 */
export function SwitchThumb(props: SwitchThumbProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSwitch.Thumb
      data-slot="switch-thumb"
      class={cn(
        "pointer-events-none absolute left-0.5 size-3.5 rounded-full",
        "bg-foreground data-[checked]:bg-primary-foreground",
        "transition-[translate,background-color] duration-slow ease-out motion-reduce:transition-none",
        "data-[checked]:translate-x-4",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SwitchLabelProps = ComponentProps<typeof KobalteSwitch.Label> & {
  class?: string;
};

/** Подпись тумблера: клик по ней переключает состояние. */
export function SwitchLabel(props: SwitchLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSwitch.Label
      data-slot="switch-label"
      class={cn("text-sm leading-snug font-medium select-none", local.class)}
      {...rest}
    />
  );
}

export type SwitchDescriptionProps = ComponentProps<typeof KobalteSwitch.Description> & {
  class?: string;
};

/** Пояснение под подписью. Попадает в `aria-describedby` автоматически. */
export function SwitchDescription(props: SwitchDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSwitch.Description
      data-slot="switch-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SwitchErrorMessageProps = ComponentProps<typeof KobalteSwitch.ErrorMessage> & {
  class?: string;
};

/**
 * Текст ошибки. Kobalte показывает его только при `validationState="invalid"`,
 * поэтому пустой абзац в разметке не висит.
 */
export function SwitchErrorMessage(props: SwitchErrorMessageProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSwitch.ErrorMessage
      data-slot="switch-error"
      role="alert"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}
