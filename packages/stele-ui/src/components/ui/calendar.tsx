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

/** Первый день недели. По умолчанию — понедельник, как принято в ru-RU. */
export type CalendarWeekStart = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

/**
 * Дата в API календаря: объект `@internationalized/date` или ISO-строка
 * (`"2026-05-15"`). Строка избавляет потребителя от обязательной зависимости
 * на `@internationalized/date` ради одного поля в форме.
 */
export type CalendarValue = DateValue | string;

/** Приводит строку к `DateValue`; объекты проходят насквозь. */
export function toDateValue(value: CalendarValue | null | undefined): DateValue | null {
  if (value == null) return null;
  return typeof value === "string" ? parseDate(value) : value;
}

export type CalendarLabels = {
  /** Доступное имя кнопки «предыдущий месяц». */
  previousMonth?: string;
  /** Доступное имя кнопки «следующий месяц». */
  nextMonth?: string;
  /** Доступное имя списка месяцев. */
  month?: string;
  /** Доступное имя списка годов. */
  year?: string;
};

export type CalendarProps = Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** Выбранная дата (controlled). */
  value?: CalendarValue | null;
  /** Дата по умолчанию (uncontrolled). */
  defaultValue?: CalendarValue | null;
  /** Вызывается при выборе дня. */
  onValueChange?: (value: DateValue) => void;
  /** Локаль форматирования подписей. */
  locale?: string;
  weekStartsOn?: CalendarWeekStart;
  minValue?: CalendarValue;
  maxValue?: CalendarValue;
  /** Дополнительный запрет на конкретные дни (выходные, занятые слоты). */
  isDateUnavailable?: (date: DateValue) => boolean;
  disabled?: boolean;
  labels?: CalendarLabels;
  class?: string;
};

/**
 * Календарь Stele UI на `@internationalized/date`.
 *
 * В `@kobalte/core@0.13` примитива Calendar нет, поэтому поведение написано
 * здесь: сетка `role="grid"`, «скользящий» tabindex по дням и клавиатура как
 * в нативном date picker (стрелки, PageUp/PageDown, Home/End, Shift для года).
 * Сетка всегда 6×7 — высота не прыгает при перелистывании месяца.
 *
 * Месяц и год выбираются списками в шапке, стрелки листают месяц по одному.
 * Списки — нативные `<select>`: клавиатура, поиск по первой букве и мобильный
 * барабан работают без единой строки кода, а вид задаётся классами кита.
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

  const locale = () => local.locale ?? "ru-RU";
  const weekStartsOn = () => local.weekStartsOn ?? "mon";
  const timeZone = getLocalTimeZone();

  const [internal, setInternal] = createSignal<DateValue | null>(toDateValue(local.defaultValue));
  const selected = () => toDateValue(local.value !== undefined ? local.value : internal());

  const [visibleMonth, setVisibleMonth] = createSignal<DateValue>(
    startOfMonth(selected() ?? today(timeZone)),
  );
  const [focused, setFocused] = createSignal<DateValue>(selected() ?? today(timeZone));

  // Внешнее значение всегда переводит календарь на свой месяц: так работает и
  // controlled-режим, и программная установка даты извне.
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
   * Двенадцать подписей месяцев для списка — короткие, как в шапке date picker.
   *
   * Список не зависит от видимого месяца и года: короткое имя месяца от года не
   * меняется, зато стабильный набор пунктов не даёт `<select>` потерять выбор
   * при перелистывании (пункты не пересоздаются на каждом шаге).
   */
  const monthOptions = createMemo(() => {
    const first = today(timeZone).set({ month: 1, day: 1 });
    return Array.from({ length: 12 }, (_, index) => {
      const date = first.add({ months: index });
      return { value: index + 1, label: monthShortFormatter().format(date.toDate(timeZone)) };
    });
  });

  /**
   * Годы для списка: границы `minValue`/`maxValue`, а без них — окно вокруг
   * сегодняшнего года. Текущий год всегда в списке, иначе значение из `value`
   * не отобразилось бы в шапке.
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

  /** Переводит фокус на день, при необходимости перелистывая месяц. */
  const focusDate = (date: DateValue) => {
    setFocused(date);
    if (!isSameMonth(date, visibleMonth())) setVisibleMonth(startOfMonth(date));
    // DOM обновляется синхронно в конце обработчика — микротаска уже видит новый месяц.
    queueMicrotask(() => dayRefs.get(date.toString())?.focus());
  };

  /**
   * Перелистывает месяц, не забирая фокус у списка или стрелки: фокус остаётся
   * там, где его поставил пользователь, а «скользящий» tabindex переезжает на
   * первый день нового месяца — иначе в сетке не осталось бы tab-остановки.
   */
  const goToMonth = (offset: number) => {
    const target = startOfMonth(visibleMonth()).add({ months: offset });
    setVisibleMonth(target);
    setFocused(target);
  };

  /** Перелистывает на соседний год, сохраняя выбранный месяц. */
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

  /** Соседний месяц существует, только если в нём есть доступные дни. */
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
          aria-label={local.labels?.previousMonth ?? "Предыдущий месяц"}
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
              aria-label={local.labels?.month ?? "Месяц"}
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
              aria-label={local.labels?.year ?? "Год"}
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

          {/* Полная подпись месяца — доступное имя сетки и объявление смены
              месяца: списки читаются скринридером как «сент.», «2026». */}
          <span id={monthTitleId} class="sr-only" aria-live="polite">
            {monthTitle()}
          </span>
        </div>

        <button
          type="button"
          data-slot="calendar-nav"
          data-nav="next-month"
          aria-label={local.labels?.nextMonth ?? "Следующий месяц"}
          disabled={Boolean(local.disabled) || !canStep(1)}
          class={navButtonClass}
          onClick={() => goToMonth(1)}
        >
          <ChevronRight class="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        role="grid"
        aria-label={local["aria-label"] ?? "Календарь"}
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
                   * Сегодняшний день подсвечиваем, только если он не выбран и не
                   * принадлежит соседнему месяцу. Иначе две заливки спорили бы
                   * за один и тот же фон, и исход зависел бы от порядка правил в
                   * собранном CSS. Для скринридера сегодня — всегда
                   * `aria-current="date"`, независимо от подсветки.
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
                          "data-[outside]:text-muted-foreground",
                          // Сегодня — рамка и вес, выбранный — инверсия: состояния
                          // не спорят друг с другом и видны в обеих темах.
                          "data-[today]:border-border-hover data-[today]:font-bold data-[today]:text-foreground",
                          "data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:font-bold data-[selected]:text-primary-foreground",
                          "data-[selected]:hover:bg-primary data-[selected]:hover:text-primary-foreground",
                          // Занятый слот перечёркнут: цвет здесь не единственный
                          // носитель смысла, день ещё и `disabled`.
                          "data-[unavailable]:line-through",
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
