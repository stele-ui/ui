import { splitProps, type ComponentProps } from "solid-js";
import { Slider as KobalteSlider } from "@kobalte/core/slider";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

export type SliderProps = Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** The values of runners (controlled). */
  value?: number[];
  /** default values (uncontrolled). */
  defaultValue?: number[];
  onChange?: (value: number[]) => void;
  /** It’s called when the user let the runner go, which is convenient for requests. */
  onChangeEnd?: (value: number[]) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  /** Field error: `validationState="invalid"` and `data-invalid`. */
  invalid?: boolean;
  validationState?: "valid" | "invalid";
  /** Name for sending form; value goes hidden `input[type=range]`. */
  name?: string;
  getValueLabel?: (params: { values: number[] }) => string;
  class?: string;
};

/**
 * Slide: range, price, volume.
 *
 * Kobalte is responsible for keyboard (guns, PageUp/PageDown, Home/End) and
 * ARIA-Rolls, here is just a monochrome scale: grey track, black fill,
 * White runner with a frame.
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
    "invalid",
    "validationState",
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
      validationState={
        local.validationState ?? (local.invalid ?? field?.invalid() ? "invalid" : "valid")
      }
      name={local.name}
      getValueLabel={local.getValueLabel}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        "flex w-full flex-col gap-2",
        // Kobalte marks the crawl-off `data-disabled` On the root, not on the root
        // attribute `disabled` (slide is not a formal control), so
        // `disabled:*` The runner doesn’t work. The root needs to be muffled.
        "data-disabled:opacity-50",
        local.orientation === "vertical" && "h-40 w-fit items-center",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SliderLabelProps = ComponentProps<typeof KobalteSlider.Label> & { class?: string };

/** Signature of the slider, connected to the runner via `aria-labelledby`. */
export function SliderLabel(props: SliderLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Label
      data-slot="slider-label"
      class={cn("text-sm leading-none font-medium text-foreground select-none", local.class)}
      {...rest}
    />
  );
}

export type SliderValueLabelProps = ComponentProps<typeof KobalteSlider.ValueLabel> & {
  class?: string;
};

/** Current value near the runner. */
export function SliderValueLabel(props: SliderValueLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.ValueLabel
      data-slot="slider-value"
      class={cn("mono text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SliderTrackProps = ComponentProps<typeof KobalteSlider.Track> & { class?: string };

/**
 * Jelly: The grey line on which the runner walks.
 *
 * Without `overflow-hidden`: Kobalte positioning the runner completely from the yellow,
 * So the runner lives inside of him and the trimming would cut him to the thickness of the line.
 */
export function SliderTrack(props: SliderTrackProps) {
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

export type SliderFillProps = ComponentProps<typeof KobalteSlider.Fill> & { class?: string };

/**
 * Filled piece of grooves — from minimum to runner (in range between
 * Kobalte only asks for edges (i.e., runners(`left`/`right` or `top`/`bottom`)
 * Inline style, thickness is required to ask the class: `h-full` Fill
 * It slams into a zero-height line and it’s not visible.
 */
export function SliderFill(props: SliderFillProps) {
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
 * Runner, there are a few different range lines `index`.
 *
 * The coordinate along the scale and the shift of half its width is Kobalte
 * In line with the online style, the class is only leveling the runner by the thickness
 * The yellow is on the axis that Kobalte does not touch.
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

export type SliderDescriptionProps = ComponentProps<typeof KobalteSlider.Description> & {
  class?: string;
};

/** A clue under the creep. */
export function SliderDescription(props: SliderDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.Description
      data-slot="slider-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SliderErrorMessageProps = ComponentProps<typeof KobalteSlider.ErrorMessage> & {
  class?: string;
};

/** The text of the error. */
export function SliderErrorMessage(props: SliderErrorMessageProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteSlider.ErrorMessage
      data-slot="slider-error"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}

export type SliderInputProps = ComponentProps<typeof KobalteSlider.Input> & { class?: string };

/**
 * Hidden Native `input[type=range]`: without it, the slider does not enter
 * `FormData` And the form drop is not working.
 */
export function SliderInput(props: SliderInputProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return <KobalteSlider.Input data-slot="slider-input" class={cn(local.class)} {...rest} />;
}
