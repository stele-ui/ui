import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { Calendar } from "./calendar";

describe("Calendar", () => {
  it("рендерит месяц с русской локалью и неделей с понедельника", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} aria-label="Дата" />);

    expect(screen.getByRole("grid", { name: "Дата" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "пн",
      "вт",
      "ср",
      "чт",
      "пт",
      "сб",
      "вс",
    ]);

    const selected = screen.getByRole("button", { name: "15 мая 2026 г." });
    expect(selected).toHaveAttribute("data-selected");
    expect(selected.closest("[role=gridcell]")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("май 2026 г.")).toBeInTheDocument();
  });

  it("вызывает onValueChange при выборе дня", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar defaultValue={new CalendarDate(2026, 5, 15)} onValueChange={onValueChange} />
    ));

    fireEvent.click(screen.getByRole("button", { name: "20 мая 2026 г." }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]?.[0].toString()).toBe("2026-05-20");
  });

  it("перелистывает месяцы кнопками навигации", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    fireEvent.click(screen.getByRole("button", { name: "Следующий месяц" }));
    expect(screen.getByRole("button", { name: "15 июня 2026 г." })).toBeInTheDocument();
    expect(screen.getByText("июнь 2026 г.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Предыдущий месяц" }));
    fireEvent.click(screen.getByRole("button", { name: "Предыдущий месяц" }));
    expect(screen.getByText("апрель 2026 г.")).toBeInTheDocument();
  });

  it("управляется клавиатурой: стрелки, PageDown, Home и End", async () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    const day = screen.getByRole("button", { name: "15 мая 2026 г." });
    day.focus();

    fireEvent.keyDown(day, { key: "ArrowRight" });
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "16 мая 2026 г." }));

    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "23 мая 2026 г." }));

    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    await Promise.resolve();
    // 23 мая 2026 — суббота, начало недели с понедельника — 18 мая.
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "18 мая 2026 г." }));

    fireEvent.keyDown(document.activeElement!, { key: "End" });
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "24 мая 2026 г." }));

    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    await Promise.resolve();
    expect(screen.getByText("июнь 2026 г.")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "24 июня 2026 г." }));
  });

  it("выбирает день с клавиатуры по Enter", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar defaultValue={new CalendarDate(2026, 5, 15)} onValueChange={onValueChange} />
    ));

    const day = screen.getByRole("button", { name: "15 мая 2026 г." });
    day.focus();
    fireEvent.keyDown(day, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("блокирует дни вне диапазона minValue/maxValue", () => {
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        minValue={new CalendarDate(2026, 5, 10)}
        maxValue={new CalendarDate(2026, 5, 20)}
      />
    ));

    expect(screen.getByRole("button", { name: "9 мая 2026 г." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "21 мая 2026 г." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "10 мая 2026 г." })).toBeEnabled();
  });

  it("помечает недоступные дни и не выбирает их", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        isDateUnavailable={(date) => date.day === 17}
        onValueChange={onValueChange}
      />
    ));

    const unavailable = screen.getByRole("button", { name: "17 мая 2026 г." });
    expect(unavailable).toHaveAttribute("data-unavailable");
    expect(unavailable).toBeDisabled();

    fireEvent.click(unavailable);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("принимает ISO-строку вместо объекта даты", () => {
    const onValueChange = vi.fn();
    render(() => <Calendar defaultValue="2026-05-15" onValueChange={onValueChange} />);

    expect(screen.getByRole("button", { name: "15 мая 2026 г." })).toHaveAttribute("data-selected");

    fireEvent.click(screen.getByRole("button", { name: "18 мая 2026 г." }));
    expect(onValueChange.mock.calls[0]?.[0].toString()).toBe("2026-05-18");
  });

  it("позволяет переопределить классы, локаль и подписи кнопок", () => {
    render(() => (
      <Calendar
        class="custom-class"
        data-testid="calendar"
        locale="en-US"
        labels={{ previousMonth: "Previous month", nextMonth: "Next month" }}
        defaultValue={new CalendarDate(2026, 5, 15)}
      />
    ));

    const calendar = screen.getByTestId("calendar");
    expect(calendar.className).toContain("custom-class");
    expect(calendar).toHaveAttribute("data-slot", "calendar");
    expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "May 15, 2026" })).toBeInTheDocument();
  });

  it("листает месяц и год списками в шапке", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    const month = screen.getByLabelText("Месяц") as HTMLSelectElement;
    const year = screen.getByLabelText("Год") as HTMLSelectElement;

    expect(month.value).toBe("5");
    expect(year.value).toBe("2026");
    // Подпись видимой опции, а не только значение: список месяцев обязан идти
    // от января, иначе «май» окажется подписью первого пункта.
    expect(month.selectedOptions[0]?.textContent).toBe("май");
    expect(month.options[0]?.textContent).toBe("янв.");
    expect(month.options[0]?.value).toBe("1");
    expect(screen.getByRole("option", { name: "сент." })).toBeInTheDocument();

    fireEvent.change(month, { target: { value: "9" } });
    expect(screen.getByText("сентябрь 2026 г.")).toBeInTheDocument();
    expect(
      (screen.getByLabelText("Месяц") as HTMLSelectElement).selectedOptions[0]?.textContent,
    ).toBe("сент.");

    fireEvent.change(year, { target: { value: "2027" } });
    expect(screen.getByText("сентябрь 2027 г.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "15 сентября 2027 г." })).toBeInTheDocument();
  });

  it("оставляет в сетке одну tab-остановку после смены месяца списком", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    fireEvent.change(screen.getByLabelText("Месяц"), { target: { value: "9" } });

    const stops = [...document.querySelectorAll("[data-slot=calendar-day]")].filter(
      (day) => day.getAttribute("tabindex") === "0",
    );
    expect(stops).toHaveLength(1);
  });

  it("гасит стрелки, когда соседний месяц вне диапазона", () => {
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        minValue={new CalendarDate(2026, 5, 1)}
        maxValue={new CalendarDate(2026, 6, 30)}
      />
    ));

    const previous = screen.getByRole("button", { name: "Предыдущий месяц" });
    const next = screen.getByRole("button", { name: "Следующий месяц" });

    expect(previous).toBeDisabled();
    expect(next).toBeEnabled();

    fireEvent.click(next);
    expect(screen.getByText("июнь 2026 г.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Следующий месяц" })).toBeDisabled();
  });

  it("подсвечивает сегодняшний день и уступает место выбранному", () => {
    const now = today(getLocalTimeZone());
    render(() => <Calendar />);

    const marked = document.querySelector("[data-today]") as HTMLButtonElement;
    expect(marked).not.toBeNull();
    expect(marked).toHaveAttribute("aria-current", "date");
    expect(marked).toHaveAttribute("data-day", now.toString());

    // Сегодня и выбранный день спорят за одну заливку: подсветка «сегодня»
    // снимается, а `aria-current` остаётся — он про смысл, а не про вид.
    fireEvent.click(marked);
    const selectedToday = document.querySelector("[data-selected]") as HTMLButtonElement;
    expect(selectedToday).toHaveAttribute("data-day", now.toString());
    expect(selectedToday).not.toHaveAttribute("data-today");
    expect(selectedToday).toHaveAttribute("aria-current", "date");
  });

  it("блокирует все дни, кнопки переключения месяцев и списки месяца/года при disabled", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        disabled
        data-testid="calendar"
        onValueChange={onValueChange}
      />
    ));

    expect(screen.getByTestId("calendar")).toHaveAttribute("data-disabled");
    expect(screen.getByRole("button", { name: "Предыдущий месяц" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Следующий месяц" })).toBeDisabled();
    expect(screen.getByLabelText("Месяц")).toBeDisabled();
    expect(screen.getByLabelText("Год")).toBeDisabled();

    const day = screen.getByRole("button", { name: "15 мая 2026 г." });
    expect(day).toBeDisabled();
    fireEvent.click(day);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
