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
 * Attributes that Kobalte only hangs on the hidden `<input>`.
 *
 * The switch is `<input type="checkbox" role="switch">`, hidden in
 * Track: it holds a role, a name and a value for shape, and the track draws
 * `SwitchControl`So the root transmits values down to context.
 */
type SwitchInputProps = {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

/** Link root to parts: normalized state and available name of the counterol. */
type SwitchControlContextValue = {
  /** `on` / `off` - so Tumbler reads in the common dictionary of the library’s state. */
  state: Accessor<"on" | "off">;
  input: Accessor<SwitchInputProps>;
};

const SwitchControlContext = createContext<SwitchControlContextValue>();

export type SwitchProps = ComponentProps<typeof KobalteSwitch> & {
  /** Countercolor error: `aria-invalid` as at `<input>` and `validationState="invalid"`. */
  invalid?: boolean;
  class?: string;
};

/**
 * Stele UI Tumbler: track 36×20, runner 14px, `data-state="on" | "off"`.
 *
 * Inside `<Field>` He gets his own id counterol, `aria-describedby` and sign
 * mistakes.
 *
 * @example
 * ```tsx
 * <Switch defaultChecked>
 *   <SwitchControl>
 *     <SwitchThumb />
 *   </SwitchControl>
 *   <SwitchLabel>Show Drafts</SwitchLabel>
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

  const control: SwitchControlContextValue = {
    state: () => (checked() ? "on" : "off"),
    input: () => ({
      // id counterlock, not wrappers: he’s looking at `label[for]` from `Field`.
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
    </SwitchControlContext.Provider>
  );
}

export type SwitchControlProps = ComponentProps<typeof KobalteSwitch.Control> & {
  class?: string;
};

/**
 * The track of the Tumblera, inside the runner and the hidden `<input>`: without it at the counterlock
 * I’m not gonna play a role `switch`, no shape value.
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
        // The trick ring wears a hidden one `<input>`, so we light the track.
        "has-focus-visible:border-ring",
        "data-checked:border-primary data-checked:bg-primary",
        "data-invalid:border-destructive",
        "data-disabled:opacity-50",
        local.class,
      )}
      {...rest}
    >
      {/* Runner: your default, or the one the consumer gathered. */}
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
 * The tumble runner: a circle of 14px, leaving 16px to the right -- exactly that way,
 * The gap between the tracks and the track is the same (3px on both sides).
 *
 * Color — From the state of the track, not “always bright“: The bright theme of the runner
 * Dark on the bright track and white on black, dark on the opposite side
 * `--foreground` / `--primary-foreground` Turns over with the theme,
 * So both states are read in both subjects
 * `bg-background`: in the dark, it was dangling with the track off.
 */
export function SwitchThumb(props: SwitchThumbProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSwitch.Thumb
      data-slot="switch-thumb"
      class={cn(
        "pointer-events-none absolute left-0.5 size-3.5 rounded-full",
        "bg-foreground data-checked:bg-primary-foreground",
        "transition-[translate,background-color] duration-slow ease-out motion-reduce:transition-none",
        "data-checked:translate-x-4",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SwitchLabelProps = ComponentProps<typeof KobalteSwitch.Label> & {
  class?: string;
};

/** Tumbler signature: it is a click that changes state. */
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

/** A description signed `aria-describedby` automatically. */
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
 * The text of the error. Kobalte only shows it at the time of the error `validationState="invalid"`,
 * So the empty paragraph isn’t hanging.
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
