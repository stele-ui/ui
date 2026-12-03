import { Show, createMemo, createSignal, splitProps, type ComponentProps } from "solid-js";
import { Popover } from "@kobalte/core/popover";
import { DateFormatter, getLocalTimeZone, today, type DateValue } from "@internationalized/date";
import { CalendarDays } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";
import {
  Calendar,
  toDateValue,
  type CalendarLabels,
  type CalendarValue,
  type CalendarWeekStart,
} from "./calendar";

export const datePickerVariants = cva(
  "flex items-center justify-start gap-2 text-left data-placeholder:text-muted-foreground",
  {
    variants: {
      size: {
        sm: "h-control-sm px-2.5",
        md: "h-control-md px-3",
        lg: "h-control-lg px-3.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type DatePickerLabels = CalendarLabels & {
  /** The “today“ button is in the basement. */
  today?: string;
  /** The drop button. */
  clear?: string;
};

export type DatePickerProps = Omit<
  ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children"
> &
  VariantProps<typeof datePickerVariants> & {
    value?: CalendarValue | null;
    defaultValue?: CalendarValue | null;
    onValueChange?: (value: DateValue | null) => void;
    locale?: string;
    weekStartsOn?: CalendarWeekStart;
    minValue?: CalendarValue;
    maxValue?: CalendarValue;
    isDateUnavailable?: (date: DateValue) => boolean;
    /** Text when no date is selected. */
    placeholder?: string;
    /** Whether to show the basement with the “Today“ and “Purify“ buttons. */
    clearable?: boolean;
    /** Field error: `aria-invalid` And paints the trigger frame. */
    invalid?: boolean;
    /** The real-time class. */
    contentClass?: string;
    labels?: DatePickerLabels;
    class?: string;
  };

/**
 * Date selection: Trigger button in the total surface of the counter-ol plus over with
 * We’ll do it.
 *
 * The truth is collected directly on the Kobalte Primitive (not on the component) `Popover`
 * The Panel recommends no compensation for loss of profits
 * It prohibits the control of other people’s components, and it also prohibits the duplication of their API.
 */
export function DatePicker(props: DatePickerProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "contentClass",
    "size",
    "invalid",
    "value",
    "defaultValue",
    "onValueChange",
    "locale",
    "weekStartsOn",
    "minValue",
    "maxValue",
    "isDateUnavailable",
    "placeholder",
    "clearable",
    "labels",
    "disabled",
    "id",
    "aria-invalid",
    "aria-describedby",
  ]);

  const locale = () => local.locale ?? "en-US";
  const timeZone = getLocalTimeZone();
  const [open, setOpen] = createSignal(false);
  const [internal, setInternal] = createSignal<DateValue | null>(
    toDateValue(local.defaultValue),
  );

  const selected = () => toDateValue(local.value !== undefined ? local.value : internal());

  const formatter = createMemo(
    () => new DateFormatter(locale(), { day: "numeric", month: "long", year: "numeric" }),
  );

  const displayValue = () =>
    selected() ? formatter().format(selected()!.toDate(timeZone)) : (local.placeholder ?? "Select a date");

  const commit = (value: DateValue | null) => {
    if (local.value === undefined) setInternal(value);
    local.onValueChange?.(value);
  };

  const isTodayUnavailable = () => {
    const now = today(timeZone);
    const min = toDateValue(local.minValue);
    const max = toDateValue(local.maxValue);
    return (
      (min != null && now.compare(min) < 0) ||
      (max != null && now.compare(max) > 0) ||
      Boolean(local.isDateUnavailable?.(now))
    );
  };

  const footerButtonClass =
    "rounded-xs px-2 py-1 text-sm text-muted-foreground transition-colors duration-fast ease-out hover:bg-tag hover:text-foreground disabled:pointer-events-none disabled:opacity-40";

  return (
    <Popover open={open()} onOpenChange={setOpen} placement="bottom-start" gutter={6}>
      <Popover.Trigger
        data-slot="date-picker-trigger"
        data-placeholder={selected() ? undefined : ""}
        id={local.id ?? field?.controlId}
        disabled={local.disabled ?? field?.disabled()}
        aria-invalid={local["aria-invalid"] ?? ((local.invalid ?? field?.invalid()) || undefined)}
        aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
        aria-haspopup="dialog"
        class={cn(
          controlSurface,
          datePickerVariants({ size: local.size }),
          local.class,
        )}
        {...rest}
      >
        <CalendarDays class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {/* `min-w-0` Mandatory: without it the flex element shall not compress below the text
            and a long date comes out of the button instead of the trimming. */}
        <span data-slot="date-picker-value" class="min-w-0 truncate">
          {displayValue()}
        </span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          data-slot="date-picker-content"
          class={cn(
            "z-(--z-popover) rounded-md border border-border bg-popover text-popover-foreground shadow-popover outline-hidden",
            local.contentClass,
          )}
        >
          <Calendar
            value={selected()}
            onValueChange={(date) => {
              commit(date);
              setOpen(false);
            }}
            locale={locale()}
            weekStartsOn={local.weekStartsOn}
            minValue={local.minValue}
            maxValue={local.maxValue}
            isDateUnavailable={local.isDateUnavailable}
            labels={local.labels}
            class="border-0"
          />

          <Show when={local.clearable !== false}>
            <div class="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
              <button
                type="button"
                data-slot="date-picker-today"
                disabled={isTodayUnavailable()}
                class={footerButtonClass}
                onClick={() => {
                  if (isTodayUnavailable()) return;
                  commit(today(timeZone));
                  setOpen(false);
                }}
              >
                {local.labels?.today ?? "Today"}
              </button>
              <button
                type="button"
                data-slot="date-picker-clear"
                class={footerButtonClass}
                onClick={() => {
                  commit(null);
                  setOpen(false);
                }}
              >
                {local.labels?.clear ?? "Clear"}
              </button>
            </div>
          </Show>
        </Popover.Content>
      </Popover.Portal>
    </Popover>
  );
}
