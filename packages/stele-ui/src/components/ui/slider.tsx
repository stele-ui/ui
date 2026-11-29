import { splitProps, type ComponentProps } from "solid-js";
import { Slider as KobalteSlider } from "@kobalte/core/slider";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

export type SliderProps = Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** Значения бегунков (controlled). */
  value?: number[];
  /** Значения по умолчанию (uncontrolled). */
  defaultValue?: number[];
  onChange?: (value: number[]) => void;
  /** Вызывается, когда пользователь отпустил бегунок — удобно для запросов. */
  onChangeEnd?: (value: number[]) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  /** Имя для отправки формы; значение уходит скрытым `input[type=range]`. */
  name?: string;
  getValueLabel?: (params: { values: number[] }) => string;
  class?: string;
};

/**
 * Ползунок: диапазон, цена, громкость.
 *
 * Kobalte отвечает за клавиатуру (стрелки, PageUp/PageDown, Home/End) и
 * ARIA-роли, здесь — только монохромная шкала: серый трек, чёрная заливка,
 * белый бегунок с рамкой.
 */
export function Slider(props: SliderProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "value",
    "defaultValue",
    "onChange",
    "onChangeEnd",
    "minValue",
    "maxValue",
    "step",
    "orientation",
    "disabled",
    "name",
    "getValueLabel",
    "aria-describedby",
  ]);

  return (
    <KobalteSlider
      data-slot="slider"
      value={local.value}
      defaultValue={local.defaultValue}
      onChange={local.onChange}
      onChangeEnd={local.onChangeEnd}
      minValue={local.minValue}
      maxValue={local.maxValue}
      step={local.step}
      orientation={local.orientation}
      disabled={local.disabled ?? field?.disabled()}
      name={local.name}
      getValueLabel={local.getValueLabel}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        "flex w-full flex-col gap-2",
        // Kobalte помечает выключенный ползунок `data-disabled` на корне, а не
        // атрибутом `disabled` (ползунок — не формальный контрол), поэтому
        // `disabled:*` на бегунке не срабатывает: приглушать нужно корень.
        "data-[disabled]:opacity-50",
        local.orientation === "vertical" && "h-40 w-fit items-center",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Подпись ползунка. Связана с бегунком через `aria-labelledby`. */
export function SliderLabel(props: ComponentProps<typeof KobalteSlider.Label>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Label
      data-slot="slider-label"
      class={cn("text-sm leading-none font-medium text-foreground select-none", local.class)}
      {...rest}
    />
  );
}

/** Текущее значение рядом с бегунком. */
export function SliderValueLabel(props: ComponentProps<typeof KobalteSlider.ValueLabel>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.ValueLabel
      data-slot="slider-value"
      class={cn("mono text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

/**
 * Жёлоб: серая линия, по которой ходит бегунок.
 *
 * Без `overflow-hidden`: Kobalte позиционирует бегунок абсолютно от жёлоба,
 * поэтому бегунок живёт внутри него и обрезка срезала бы его до толщины линии.
 */
export function SliderTrack(props: ComponentProps<typeof KobalteSlider.Track>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Track
      data-slot="slider-track"
      class={cn(
        "relative h-1.5 w-full grow rounded-full bg-muted",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Заполненная часть жёлоба — от минимума до бегунка (у диапазона — между
 * бегунками). Kobalte задаёт только края (`left`/`right` или `top`/`bottom`)
 * инлайновым стилем, толщину обязан задать класс: без `h-full` заливка
 * схлопывается в линию нулевой высоты и её не видно.
 */
export function SliderFill(props: ComponentProps<typeof KobalteSlider.Fill>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Fill
      data-slot="slider-fill"
      class={cn(
        "absolute rounded-full bg-primary",
        "data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SliderThumbProps = ComponentProps<typeof KobalteSlider.Thumb> & { class?: string };

/**
 * Бегунок. Для диапазона рендерится несколько штук с разными `index`.
 *
 * Координату вдоль шкалы и сдвиг на половину своей ширины Kobalte ставит
 * инлайновым стилем, поэтому класс выравнивает бегунок только по толщине
 * жёлоба — по той оси, которую Kobalte не трогает.
 */
export function SliderThumb(props: SliderThumbProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Thumb
      data-slot="slider-thumb"
      class={cn(
        "block size-4 shrink-0 rounded-full border border-primary bg-card",
        "data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:-mt-2",
        "data-[orientation=vertical]:left-1/2 data-[orientation=vertical]:-ml-2",
        "transition-colors duration-base ease-out",
        "hover:border-ring focus-visible:border-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Подсказка под ползунком. */
export function SliderDescription(props: ComponentProps<typeof KobalteSlider.Description>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Description
      data-slot="slider-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

/** Текст ошибки. */
export function SliderErrorMessage(props: ComponentProps<typeof KobalteSlider.ErrorMessage>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.ErrorMessage
      data-slot="slider-error"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}

/**
 * Скрытый нативный `input[type=range]`: без него ползунок не попадает в
 * `FormData` и не работает сброс формы.
 */
export function SliderInput(props: ComponentProps<typeof KobalteSlider.Input>) {
  const [local, rest] = splitProps(props, ["class"]);
  return <KobalteSlider.Input data-slot="slider-input" class={cn(local.class)} {...rest} />;
}
