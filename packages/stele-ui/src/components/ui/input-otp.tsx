import { Show, splitProps, type ComponentProps } from "solid-js";
import OtpField, { useContext as useOtpFieldContext } from "@corvu/otp-field";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";

export type InputOTPProps = Omit<ComponentProps<"div">, "onChange"> & {
  /** Сколько цифр в коде. По умолчанию 6 — самый частый формат. */
  maxLength?: number;
  value?: string;
  onValueChange?: (value: string) => void;
  /** Вызывается, когда все ячейки заполнены — удобно для автопроверки кода. */
  onComplete?: (value: string) => void;
  disabled?: boolean;
  /** Признак ошибки: красит рамки слотов в `border-destructive` и ставит `aria-invalid`. */
  invalid?: boolean;
  class?: string;
};

/**
 * Код подтверждения из нескольких ячеек на `@corvu/otp-field`.
 *
 * Corvu держит один настоящий `<input>` поверх ячеек: он принимает вставку из
 * буфера, работает с менеджерами паролей и автоответами SMS, а `InputOTPSlot`
 * лишь рисует символ по индексу. Поэтому вставка «123456» заполняет все шесть
 * ячеек сразу, а не одну.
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
        // `group/input-otp` — чтобы ячейки видели ошибку поля: своего
        // `aria-invalid` у декоративной ячейки быть не может (у `div` нет роли,
        // которая этот атрибут поддерживает).
        "group/input-otp relative flex w-fit items-center gap-2 has-[:disabled]:opacity-50",
        local.class,
      )}
      {...rest}
    >
      <OtpField.Input
        data-slot="input-otp-control"
        id={local.id ?? field?.controlId}
        disabled={local.disabled ?? field?.disabled()}
        aria-label={local["aria-label"] ?? (field ? undefined : "Код подтверждения")}
        aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
        aria-invalid={isInvalid() || undefined}
      />
      {local.children}
    </OtpField>
  );
}

export type InputOTPGroupProps = ComponentProps<"div"> & { class?: string };

/** Группа ячеек: одна рамка на группу, между группами — разделитель. */
export function InputOTPGroup(props: InputOTPGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="input-otp-group" class={cn("flex items-center", local.class)} {...rest} />
  );
}

export type InputOTPSlotProps = ComponentProps<"div"> & {
  /** Индекс ячейки, с нуля. */
  index: number;
  class?: string;
};

/** Одна ячейка кода: символ, активное состояние и «каретка» в пустой ячейке. */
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
        // Высота ячейки — общая высота контролов кита: код стоит в одной форме
        // с полями ввода и обязан попадать с ними в одну линию.
        "relative flex size-control-md items-center justify-center border border-input bg-card",
        "font-mono text-sm text-foreground transition-colors duration-base ease-out",
        "first:rounded-l-md last:rounded-r-md",
        // Общая граница без удвоения: каждая следующая ячейка наезжает на 1px.
        "[&:not(:first-child)]:-ml-px",
        "data-[active]:z-10 data-[active]:border-ring",
        "group-data-[invalid]/input-otp:border-destructive",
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

/** Пустая активная ячейка показывает статичную каретку — без мигания. */
function Caret(props: { active: boolean }) {
  return (
    <Show when={props.active}>
      <span class="h-4 w-px bg-foreground" aria-hidden="true" />
    </Show>
  );
}

export type InputOTPSeparatorProps = ComponentProps<"div"> & { class?: string };

/** Разделитель между группами ячеек: «123» — «456». */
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
