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
 * The group’s layout `aria-orientation`, so
 * The horizontal group has to look like a line, otherwise the markings lie
 * The screenr.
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
 * The mirror of the group selected.
 *
 * The point needs to know its state(`data-state` - A single library dictionary,
 * CONTRACT §4.3) and Kobalte only gives it to himself: `onChange` root
 * plus controlled prop. His context holds this value near
 * by marking and not forcing the consumer to roll `value` Every single point.
 */
const RadioGroupValueContext = createContext<Accessor<string>>();

/**
 * Status of the specific paragraph — for `RadioGroupItemControl`, which
 * Kobalte does not give the value of the next point.
 */
const RadioGroupItemStateContext = createContext<Accessor<"checked" | "unchecked">>();

export type RadioGroupProps = ComponentProps<typeof KobalteRadioGroup> &
  VariantProps<typeof radioGroupVariants> & {
    /** Group error: `validationState="invalid"` and `data-invalid` At points. */
    invalid?: boolean;
    class?: string;
  };

/**
 * Radio button group: One choice from the list.
 *
 * Keyboard and ARIA - Kobalte: `role="radiogroup"`, arrows and Space, one
 * `tabindex` Into the group `<Field>` The group gets id, `aria-describedby`
 * and sign of error, and the descriptions and text of the error are in `aria-describedby`
 * Every item.
 *
 * @example
 * ```tsx
 * <RadioGroup defaultValue="md" aria-label="Density">
 *   <RadioGroupItem value="sm">
 *     <RadioGroupItemControl>
 *       <RadioGroupItemIndicator />
 *     </RadioGroupItemControl>
 *     <RadioGroupItemLabel>Tight</RadioGroupItemLabel>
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

  // Mirror of values: Kobalte only communicates the choice through `onChange`,
  // a `data-state` The points live outside.
  const [value, setValue] = createSignal(local.defaultValue ?? local.value ?? "");

  createEffect(() => {
    // Controlled is so much stronger than the mirror: once it appeared or
    // Changed, drawn to him.
    if (local.value !== undefined) setValue(local.value);
  });

  /** The mistake comes in blank, `aria-invalid` or from `<Field>` - we’re on the same page. */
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
          // In controlled mode, Kobalte does not change the value itself; otherwise
          // `data-state` I’d have to go with the real choice.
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

/** Group Heading: Connects to `role="radiogroup"` through `aria-labelledby`. */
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

/** Description to group: Intakes `aria-describedby` Every item. */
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
 * The text of the band error. Kobalte only shows it at the time of the error
 * `validationState="invalid"`, so the blank paragraph is not hanging.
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

/** Group paragraph: line “rounds + “Signed.“ */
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
 * The visible circle of the point is hidden inside `<input type="radio">`: without it
 * The paragraph would have no role, no name, no form value.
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
        // The trick ring wears a hidden one `<input>`, so we light up the club.
        "has-focus-visible:border-ring",
        "data-checked:border-primary",
        "data-invalid:border-destructive",
        "data-disabled:opacity-50",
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

/** The dot inside the circle. Kobalte only draws it at the selected point. */
export function RadioGroupItemIndicator(props: RadioGroupItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteRadioGroup.ItemIndicator
      data-slot="radio-group-item-indicator"
      // 8px, not 6px: inside 16px circle with frame point should read
      // It’s a silhouette, not a background contrast.
      class={cn("size-2 rounded-full bg-primary", local.class)}
      {...rest}
    />
  );
}

export type RadioGroupItemLabelProps = ComponentProps<typeof KobalteRadioGroup.ItemLabel> & {
  class?: string;
};

/** The paragraph is signed: the click selects the paragraph. */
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

/** Description of paragraph: To be entered in `aria-describedby` of the child `<input>`. */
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
