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
 * Attributes that Kobalte only hangs on the hidden `<input>`.
 *
 * The role, the available name and submit value live on it, and `<input>`
 * Paints `CheckboxControl` - so the root gives values down by context,
 * Not piss over the head.
 */
type CheckboxInputProps = {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

/** Link root to parts: normalized state and available name of the counterol. */
type CheckboxControlContextValue = {
  /** `checked` / `unchecked` is a single dictionary of library condition (CONTRACT §4.3). */
  state: Accessor<"checked" | "unchecked">;
  /** I need it `CheckboxIndicator`, to pick a tick or a pen. */
  indeterminate: Accessor<boolean>;
  input: Accessor<CheckboxInputProps>;
};

const CheckboxControlContext = createContext<CheckboxControlContextValue>();

export type CheckboxProps = ComponentProps<typeof KobalteCheckbox> & {
  /** Countercolor error: `aria-invalid` as at `<input>` and `validationState="invalid"`. */
  invalid?: boolean;
  class?: string;
};

/**
 * Stele UI flag: Box 16px, tick from `lucide-solid`.
 *
 * Inside `<Field>` He gets his own id counterol, `aria-describedby` and sign
 * The visible part is `CheckboxControl`, but focus and meaning live on
 * hidden `<input>` Inside it, so the counterol clicks Kobalte,
 * It’s not my own markings.
 *
 * @example
 * ```tsx
 * <Checkbox defaultChecked>
 *   <CheckboxControl>
 *     <CheckboxIndicator />
 *   </CheckboxControl>
 *   <CheckboxLabel>Accepting the conditions</CheckboxLabel>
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

  // Status mirror: Kobalte only reports the switch via `onChange`,
  // a `data-state` The whole dictional of the library’s state.
  const [checked, setChecked] = createSignal(local.defaultChecked ?? local.checked ?? false);

  createEffect(() => {
    // Controlled is so much stronger than the mirror: once it appeared or
    // Changed, drawn to him.
    if (local.checked !== undefined) setChecked(local.checked);
  });

  /** The mistake comes in blank, `aria-invalid` or from `<Field>` - we’re on the same page. */
  const invalid = (): boolean => {
    if (local.invalid !== undefined) return local.invalid;
    if (local["aria-invalid"] === true || local["aria-invalid"] === "true") return true;
    return field?.invalid() ?? false;
  };

  const control: CheckboxControlContextValue = {
    state: () => (checked() ? "checked" : "unchecked"),
    indeterminate: () => props.indeterminate ?? false,
    input: () => ({
      // id counterlock, not wrappers: he’s looking at `label[for]` from `Field`.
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
        // The monitored mode is the one that is missing: `checked` Goes to Kobalte
        // as a value, `defaultChecked` - like a starter.
        checked={local.checked}
        defaultChecked={local.defaultChecked}
        disabled={local.disabled ?? field?.disabled()}
        validationState={invalid() ? "invalid" : "valid"}
        onChange={(value) => {
          // In controlled mode, Kobalte does not change the value itself; otherwise
          // `data-state` I’d be leaving with real fortune.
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
 * The visible box of the flag inside is hidden `<input>`: without it at the counterlock
 * There would be no role, no name, no form.
 */
export function CheckboxControl(props: CheckboxControlProps) {
  const control = useContext(CheckboxControlContext);
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCheckbox.Control
      data-slot="checkbox-control"
      data-state={control?.state()}
      class={cn(
        // The counterval radius is 4px(`rounded-md`), as a `input` and `button`;
        // 2px is left with the tags and the caps.
        "size-4 shrink-0 rounded-md border border-input bg-card",
        "grid place-content-center transition-colors duration-base ease-out",
        "hover:border-border-hover",
        // The trick ring wears a hidden one `<input>`, so we light the box.
        "has-focus-visible:border-ring",
        "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
        "data-invalid:border-destructive",
        "data-disabled:opacity-50",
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

/** A tick (or a cross-section) inside the box. */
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

/** Flag signature: The click changes state. */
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

/** A description signed `aria-describedby` automatically. */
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
 * The text of the error. Kobalte only shows it at the time of the error `validationState="invalid"`,
 * So the empty paragraph isn’t hanging.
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
