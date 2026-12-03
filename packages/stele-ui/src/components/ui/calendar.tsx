import {
  For,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  splitProps,
  type ComponentProps,
  type JSX,
} from "solid-js";
import {
  DateFormatter,
  getDayOfWeek,
  getLocalTimeZone,
  isSameDay,
  isSameMonth,
  isToday,
  parseDate,
  startOfMonth,
  today,
  type DateValue,
} from "@internationalized/date";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-solid";
import { cn } from "../../lib/cn";

/** First day of the week, Monday by default. */
export type CalendarWeekStart = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

/**
 * Date in API calendar: Subject `@internationalized/date` or ISO-string
 * (`"2026-05-15"`) The line frees consumers from mandatory dependence
 * as at `@internationalized/date` For one field in uniform.
 */
export type CalendarValue = DateValue | string;

/** Brings the row to `DateValue`; objects pass through. */
export function toDateValue(value: CalendarValue | null | undefined): DateValue | null {
  if (value == null) return null;
  return typeof value === "string" ? parseDate(value) : value;
}

export type CalendarLabels = {
  /** The name of the previous month button is available. */
  previousMonth?: string;
  /** The name of the next month button is available. */
  nextMonth?: string;
  /** The names of the month list are available. */
  month?: string;
  /** The name of the list of years is available. */
  year?: string;
};

export type CalendarProps = Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** The date chosen (controlled). */
  value?: CalendarValue | null;
  /** The default date (uncontrolled). */
  defaultValue?: CalendarValue | null;
  /** Called in when you pick a day. */
  onValueChange?: (value: DateValue) => void;
  /** The signature formatting local. */
  locale?: string;
  weekStartsOn?: CalendarWeekStart;
  minValue?: CalendarValue;
  maxValue?: CalendarValue;
  /** Additional prohibition on specific days (exit, busy slots). */
  isDateUnavailable?: (date: DateValue) => boolean;
  disabled?: boolean;
  labels?: CalendarLabels;
  class?: string;
};

/**
 * Stele UI calendar on `@internationalized/date`.
 *
 * B `@kobalte/core@0.13` Calendar’s not a primitive, so it says behavior
 * Here: grid `role="grid"`, the “slip“ day-to-day tab and the keyboard as
 * In the year’s number of rounds, the number of rounds used is the number of rounds used in the year.
 * The grid is always 6x7 — not a high jump in a month’s swing.
 *
 * The month and year are chosen by the hat lists, and the arrows are drawn one month each.
 * Lists — Authentic `<select>`: keyboard, first-letter search and mobile
 * The drum is running without a single code line, and the species is designed by library classes.
 */
export function Calendar(props: CalendarProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "value",
    "defaultValue",
    "onValueChange",
    "locale",
    "weekStartsOn",
    "minValue",
    "maxValue",
    "isDateUnavailable",
    "disabled",
    "labels",
    "aria-label",
  ]);

  const locale = () => local.locale ?? "en-US";
  const weekStartsOn = () => local.weekStartsOn ?? "mon";
  const timeZone = getLocalTimeZone();

  const [internal, setInternal] = createSignal<DateValue | null>(toDateValue(local.defaultValue));
  const selected = () => toDateValue(local.value !== undefined ? local.value : internal());

  const [visibleMonth, setVisibleMonth] = createSignal<DateValue>(
    startOfMonth(selected() ?? today(timeZone)),
  );
  const [focused, setFocused] = createSignal<DateValue>(selected() ?? today(timeZone));

  // External importance always translates the calendar into its month: so it works and
  // Controlled mode, and the external date software.
  createEffect(() => {
    const value = selected();
    if (!value) return;
    setFocused(value);
    setVisibleMonth(startOfMonth(value));
  });

  const dayFormatter = createMemo(
    () => new DateFormatter(locale(), { day: "numeric", month: "long", year: "numeric" }),
  );
  const monthFormatter = createMemo(
    () => new DateFormatter(locale(), { month: "long", year: "numeric" }),
  );
  const monthShortFormatter = createMemo(() => new DateFormatter(locale(), { month: "short" }));
  const weekdayFormatter = createMemo(() => new DateFormatter(locale(), { weekday: "short" }));

  const gridStart = createMemo(() =>
    startOfMonth(visibleMonth()).subtract({
      days: getDayOfWeek(startOfMonth(visibleMonth()), locale(), weekStartsOn()),
    }),
  );

  const weeks = createMemo(() => {
    const start = gridStart();
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => start.add({ days: week * 7 + day })),
    );
  });

  const weekdays = createMemo(() =>
    (weeks()[0] ?? []).map((date) => weekdayFormatter().format(date.toDate(timeZone))),
  );

  const monthTitle = createMemo(() => monthFormatter().format(visibleMonth().toDate(timeZone)));

  /**
   * Twelve months’ signatures for the list are short, like a Data Picker hat.
   *
   * The list is independent of the month and year visible: short name of the month from year to year not
   * Changed, but a stable set of paragraphs doesn’t give `<select>` Lose Choice
   * The number of places which are not re-created at each step is changed.
   */
  const monthOptions = createMemo(() => {
    const first = today(timeZone).set({ month: 1, day: 1 });
    return Array.from({ length: 12 }, (_, index) => {
      const date = first.add({ months: index });
      return { value: index + 1, label: monthShortFormatter().format(date.toDate(timeZone)) };
    });
  });

  /**
   * Years for the list: boundaries `minValue`/`maxValue`, And without them, the window around
   * This year is always on the list, otherwise the meaning of the `value`
   * I wouldn’t have seen it in a hat.
   */
  const yearOptions = createMemo(() => {
    const now = today(timeZone).year;
    const shown = visibleMonth().year;
    const from = Math.min(toDateValue(local.minValue)?.year ?? now - 80, shown);
    const to = Math.max(toDateValue(local.maxValue)?.year ?? now + 20, shown);
    return Array.from({ length: to - from + 1 }, (_, index) => from + index);
  });

  const isDisabledDate = (date: DateValue) => {
    const min = toDateValue(local.minValue);
    const max = toDateValue(local.maxValue);

    return (
      Boolean(local.disabled) ||
      (min != null && date.compare(min) < 0) ||
      (max != null && date.compare(max) > 0) ||
      Boolean(local.isDateUnavailable?.(date))
    );
  };

  const dayRefs = new Map<string, HTMLButtonElement>();

  const select = (date: DateValue) => {
    if (isDisabledDate(date)) return;
    if (local.value === undefined) setInternal(date);
    local.onValueChange?.(date);
  };

  /** Translates focus for day, if necessary, by turning over a month. */
  const focusDate = (date: DateValue) => {
    setFocused(date);
    if (!isSameMonth(date, visibleMonth())) setVisibleMonth(startOfMonth(date));
    // DOM is updated in time at the end of the processor, and the microcar is already seeing a new month.
    queueMicrotask(() => dayRefs.get(date.toString())?.focus());
  };

  /**
   * Turns over the month without taking the trick from the list or the arrow: the trick stays
   * where the user has put it, and the “slip“ tabindex moves to
   * The first day of the new month would be a tab stop.
   */
  const goToMonth = (offset: number) => {
    const target = startOfMonth(visibleMonth()).add({ months: offset });
    setVisibleMonth(target);
    setFocused(target);
  };

  /** It’s going to be next year, keeping the month it’s chosen. */
  const goToYear = (year: number) => {
    const target = startOfMonth(visibleMonth()).set({ year });
    setVisibleMonth(target);
    setFocused(target);
  };

  const goToMonthNumber = (month: number) => {
    const target = startOfMonth(visibleMonth()).set({ month });
    setVisibleMonth(target);
    setFocused(target);
  };

  /** The next month only exists if it has days available. */
  const canStep = (offset: number) => {
    const target = startOfMonth(visibleMonth()).add({ months: offset });
    const min = toDateValue(local.minValue);
    const max = toDateValue(local.maxValue);
    if (min != null && target.compare(startOfMonth(min)) < 0) return false;
    if (max != null && target.compare(startOfMonth(max)) > 0) return false;
    return true;
  };

  const onKeyDown: JSX.EventHandlerUnion<HTMLDivElement, KeyboardEvent> = (event) => {
    const current = focused();
    const firstDayOffset = () => getDayOfWeek(current, locale(), weekStartsOn());

    switch (event.key) {
      case "ArrowLeft":
        focusDate(current.subtract({ days: 1 }));
        break;
      case "ArrowRight":
        focusDate(current.add({ days: 1 }));
        break;
      case "ArrowUp":
        focusDate(current.subtract({ days: 7 }));
        break;
      case "ArrowDown":
        focusDate(current.add({ days: 7 }));
        break;
      case "PageUp":
        focusDate(event.shiftKey ? current.subtract({ years: 1 }) : current.subtract({ months: 1 }));
        break;
      case "PageDown":
        focusDate(event.shiftKey ? current.add({ years: 1 }) : current.add({ months: 1 }));
        break;
      case "Home":
        focusDate(current.subtract({ days: firstDayOffset() }));
        break;
      case "End":
        focusDate(current.add({ days: 6 - firstDayOffset() }));
        break;
      case "Enter":
      case " ":
        select(current);
        break;
      default:
        return;
    }

    event.preventDefault();
  };

  const monthTitleId = `calendar-month-${createUniqueId()}`;

  const navButtonClass =
    "inline-flex size-icon-btn shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast ease-out hover:bg-tag hover:text-foreground disabled:pointer-events-none disabled:opacity-40";

  const selectClass =
    "h-control-sm cursor-pointer appearance-none rounded-xs bg-transparent py-0 pl-2 pr-6 text-left font-sans text-sm text-foreground transition-colors duration-fast ease-out hover:bg-tag disabled:pointer-events-none disabled:opacity-40";

  return (
    <div
      data-slot="calendar"
      data-disabled={local.disabled ? "" : undefined}
      class={cn("w-fit rounded-md border border-border bg-card p-3", local.class)}
      {...rest}
    >
      <div class="flex items-center justify-between gap-1 pb-2">
        <button
          type="button"
          data-slot="calendar-nav"
          data-nav="previous-month"
          aria-label={local.labels?.previousMonth ?? "Previous month"}
          disabled={Boolean(local.disabled) || !canStep(-1)}
          class={navButtonClass}
          onClick={() => goToMonth(-1)}
        >
          <ChevronLeft class="size-4" aria-hidden="true" />
        </button>

        <div
          data-slot="calendar-caption"
          class="flex min-w-0 flex-1 items-center justify-center gap-1"
        >
          <span class="relative flex items-center">
            <select
              data-slot="calendar-month"
              aria-label={local.labels?.month ?? "Month"}
              value={visibleMonth().month}
              disabled={local.disabled}
              class={selectClass}
              onChange={(event) => goToMonthNumber(Number(event.currentTarget.value))}
            >
              <For each={monthOptions()}>
                {(option) => <option value={option.value}>{option.label}</option>}
              </For>
            </select>
            <ChevronDown
              class="pointer-events-none absolute top-1/2 right-1.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </span>

          <span class="relative flex items-center">
            <select
              data-slot="calendar-year"
              aria-label={local.labels?.year ?? "Year"}
              value={visibleMonth().year}
              disabled={local.disabled}
              class={selectClass}
              onChange={(event) => goToYear(Number(event.currentTarget.value))}
            >
              <For each={yearOptions()}>{(year) => <option value={year}>{year}</option>}</For>
            </select>
            <ChevronDown
              class="pointer-events-none absolute top-1/2 right-1.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </span>

          {/* Full month’s signature — a web name and a change of name
              The list is read as “Sent.“ 2026. */}
          <span id={monthTitleId} class="sr-only" aria-live="polite">
            {monthTitle()}
          </span>
        </div>

        <button
          type="button"
          data-slot="calendar-nav"
          data-nav="next-month"
          aria-label={local.labels?.nextMonth ?? "Next month"}
          disabled={Boolean(local.disabled) || !canStep(1)}
          class={navButtonClass}
          onClick={() => goToMonth(1)}
        >
          <ChevronRight class="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        role="grid"
        aria-label={local["aria-label"] ?? "Calendar"}
        aria-labelledby={local["aria-label"] ? undefined : monthTitleId}
        class="flex flex-col gap-1"
        onKeyDown={onKeyDown}
      >
        <div role="row" class="grid grid-cols-7">
          <For each={weekdays()}>
            {(label) => (
              <div
                role="columnheader"
                class="grid size-8 place-items-center font-mono text-sm text-muted-foreground"
              >
                {label}
              </div>
            )}
          </For>
        </div>

        <For each={weeks()}>
          {(week) => (
            <div role="row" class="grid grid-cols-7">
              <For each={week}>
                {(date) => {
                  const isSelected = () => {
                    const value = selected();
                    return value != null && isSameDay(date, value);
                  };
                  const isOutside = () => !isSameMonth(date, visibleMonth());
                  /**
                   * Today’s day is a candle unless it’s chosen and not chosen
                   * It’s a month next to the other month, or two of the fillings would argue
                   * for the same background, and the outcome would depend on the order of rules in the
                   * CSS collected. For the screenrider today, always
                   * `aria-current="date"`, no matter how much light you get.
                   */
                  const markToday = () =>
                    isToday(date, timeZone) && !isSelected() && !isOutside();

                  return (
                    <div role="gridcell" aria-selected={isSelected()} class="grid place-items-center">
                      <button
                        type="button"
                        ref={(element) => dayRefs.set(date.toString(), element)}
                        data-slot="calendar-day"
                        data-day={date.toString()}
                        data-selected={isSelected() ? "" : undefined}
                        data-today={markToday() ? "" : undefined}
                        data-outside={isOutside() ? "" : undefined}
                        data-unavailable={local.isDateUnavailable?.(date) ? "" : undefined}
                        aria-label={dayFormatter().format(date.toDate(timeZone))}
                        aria-current={isToday(date, timeZone) ? "date" : undefined}
                        disabled={isDisabledDate(date)}
                        tabindex={isSameDay(date, focused()) ? 0 : -1}
                        class={cn(
                          "grid size-8 place-items-center rounded-xs border border-transparent text-sm",
                          "transition-colors duration-fast ease-out",
                          "hover:bg-tag hover:text-foreground",
                          "focus-visible:z-10",
                          "data-outside:text-muted-foreground",
                          // Today, the frame and weight chosen is inversion: state
                          // They are not arguing with each other, nor are they seen in both subjects.
                          "data-today:border-border-hover data-today:font-bold data-today:text-foreground",
                          "data-selected:border-primary data-selected:bg-primary data-selected:font-bold data-selected:text-primary-foreground",
                          "data-selected:hover:bg-primary data-selected:hover:text-primary-foreground",
                          // The busy slot is crossed out: the color is not the only one
                          // A day and a day `disabled`.
                          "data-unavailable:line-through",
                          "disabled:pointer-events-none disabled:opacity-40 disabled:line-through",
                        )}
                        onClick={() => select(date)}
                      >
                        {date.day}
                      </button>
                    </div>
                  );
                }}
              </For>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
