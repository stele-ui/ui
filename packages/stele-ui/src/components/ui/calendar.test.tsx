import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDate } from "@internationalized/date";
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
});
