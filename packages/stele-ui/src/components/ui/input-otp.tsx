import { Show, splitProps, type ComponentProps } from "solid-js";
import OtpField, { useContext as useOtpFieldContext } from "@corvu/otp-field";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

export type InputOTPProps = Omit<ComponentProps<"div">, "onChange"> & {
  /** How many numbers are in the code. The default 6 is the most frequent format. */
  maxLength?: number;
  value?: string;
  onValueChange?: (value: string) => void;
  /** It’s called when all the cells are filled, which is convenient for auto-checking the code. */
  onComplete?: (value: string) => void;
  disabled?: boolean;
  /** A sign of error: colores the slot frame in `border-destructive` And put it on `aria-invalid`. */
  invalid?: boolean;
  class?: string;
};

/**
 * Several Cell Confirmation Code `@corvu/otp-field`.
 *
 * Corvu holds one real `<input>` On top of cells: he takes the box from
 * The buffers, they work with password managers and SMS auto-responses, and `InputOTPSlot`
 * So the box “123456“ fills all six
 * Cells at once, not one.
 */
export function InputOTP(props: InputOTPProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "maxLength",
    "value",
    "onValueChange",
    "onComplete",
    "disabled",
    "invalid",
    "id",
    "aria-label",
    "aria-describedby",
    "children",
  ]);

  const isInvalid = () => Boolean(local.invalid ?? field?.invalid());

  return (
    <OtpField
      data-slot="input-otp"
      data-invalid={isInvalid() ? "" : undefined}
      maxLength={local.maxLength ?? 6}
      value={local.value}
      onValueChange={local.onValueChange}
      onComplete={local.onComplete}
      class={cn(
        // `group/input-otp` - so that cells can see the field error: their own
        // `aria-invalid` Ornamental cell can’t have `div` No role,
        // The same attribute supports this attribute).
        "group/input-otp relative flex w-fit items-center gap-2 has-disabled:opacity-50",
        local.class,
      )}
      {...rest}
    >
      <OtpField.Input
        data-slot="input-otp-control"
        id={local.id ?? field?.controlId}
        disabled={local.disabled ?? field?.disabled()}
        aria-label={local["aria-label"] ?? (field ? undefined : "Confirmation code")}
        aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
        aria-invalid={isInvalid() || undefined}
      />
      {local.children}
    </OtpField>
  );
}

export type InputOTPGroupProps = ComponentProps<"div"> & { class?: string };

/** Cell group: one frame per group, group by group by unit by divider. */
export function InputOTPGroup(props: InputOTPGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="input-otp-group" class={cn("flex items-center", local.class)} {...rest} />
  );
}

export type InputOTPSlotProps = ComponentProps<"div"> & {
  /** Cell index, from zero. */
  index: number;
  class?: string;
};

/** One code box: symbol, active state and “carretque“ in an empty cell. */
export function InputOTPSlot(props: InputOTPSlotProps) {
  const context = useOtpFieldContext();
  const [local, rest] = splitProps(props, ["class", "index"]);

  const char = () => context.value()[local.index] ?? "";
  const isFilled = () => char() !== "";
  const isActive = () => context.isFocused() && context.activeSlots().includes(local.index);

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive() ? "" : undefined}
      data-filled={isFilled() ? "" : undefined}
      class={cn(
        // Cell height - total library counterol height: code in one form
        // with the entry fields and is obliged to enter the same line with them.
        "relative flex size-control-md items-center justify-center border border-input bg-card",
        "font-mono text-sm text-foreground transition-colors duration-base ease-out",
        "first:rounded-l-md last:rounded-r-md",
        // Common boundary without doubling: each of the following cells hits 1px.
        "not-first:-ml-px",
        "data-active:z-10 data-active:border-ring",
        "group-data-invalid/input-otp:border-destructive",
        local.class,
      )}
      {...rest}
    >
      <Show when={isFilled()} fallback={<Caret active={isActive()} />}>
        {char()}
      </Show>
    </div>
  );
}

/** An empty active cell shows a static carriage — without flashing. */
function Caret(props: { active: boolean }) {
  return (
    <Show when={props.active}>
      <span class="h-4 w-px bg-foreground" aria-hidden="true" />
    </Show>
  );
}

export type InputOTPSeparatorProps = ComponentProps<"div"> & { class?: string };

/** Cell divider: “123“ is “456. */
export function InputOTPSeparator(props: InputOTPSeparatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="input-otp-separator"
      role="separator"
      aria-orientation="vertical"
      class={cn("mx-1 h-4 w-px shrink-0 bg-border", local.class)}
      {...rest}
    />
  );
}
