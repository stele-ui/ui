import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDate } from "@internationalized/date";
import { DatePicker } from "./date-picker";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("DatePicker", () => {
  it("рендерит триггер с плейсхолдером и доступным именем", () => {
    render(() => (
      <>
        <label for="date">Дата отгрузки</label>
        <DatePicker id="date" />
      </>
    ));

    const trigger = screen.getByRole("button", { name: /Дата отгрузки/ });
    expect(trigger).toHaveAttribute("data-slot", "date-picker-trigger");
    expect(trigger).toHaveAttribute("data-placeholder");
    expect(trigger).toHaveTextContent("Выберите дату");
  });

  it("открывает календарь и выбирает дату", async () => {
    const onValueChange = vi.fn();
    render(() => (
      <DatePicker
        aria-label="Дата"
        defaultValue={new CalendarDate(2026, 5, 15)}
        onValueChange={onValueChange}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Дата/ }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "20 мая 2026 г." }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]?.[0].toString()).toBe("2026-05-20");
    expect(screen.getByRole("button", { name: /Дата/ })).toHaveTextContent("20 мая 2026 г.");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("сбрасывает значение кнопкой «Очистить»", async () => {
    const onValueChange = vi.fn();
    render(() => (
      <DatePicker
        aria-label="Дата"
        defaultValue={new CalendarDate(2026, 5, 15)}
        onValueChange={onValueChange}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Дата/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Очистить" }));

    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: /Дата/ })).toHaveTextContent("Выберите дату");
  });

  it("блокирует дни вне диапазона", async () => {
    render(() => (
      <DatePicker
        aria-label="Дата"
        defaultValue={new CalendarDate(2026, 5, 15)}
        minValue={new CalendarDate(2026, 5, 10)}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Дата/ }));
    expect(await screen.findByRole("button", { name: "9 мая 2026 г." })).toBeDisabled();
  });

  it("не открывается в состоянии disabled", () => {
    render(() => <DatePicker aria-label="Дата" disabled />);

    const trigger = screen.getByRole("button", { name: /Дата/ });
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Дата отгрузки</FieldLabel>
        <DatePicker />
        <FieldDescription>Не раньше следующей недели</FieldDescription>
      </Field>
    ));

    const trigger = screen.getByRole("button", { name: "Дата отгрузки" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger.getAttribute("aria-describedby")).toBe(
      screen.getByText("Не раньше следующей недели").id,
    );
  });

  it("позволяет переопределить классы и подписи подвала", async () => {
    render(() => (
      <DatePicker
        aria-label="Дата"
        class="custom-class"
        data-testid="date-picker"
        defaultValue={new CalendarDate(2026, 5, 15)}
        labels={{ today: "Today", clear: "Clear" }}
      />
    ));

    const trigger = screen.getByTestId("date-picker");
    expect(trigger.className).toContain("custom-class");
    expect(trigger.className).toContain("h-control-md");

    fireEvent.click(trigger);
    expect(await screen.findByRole("button", { name: "Clear" })).toBeInTheDocument();
  });

  it("обрезает длинную дату, а не выпускает её за кнопку", () => {
    render(() => (
      <DatePicker aria-label="Дата" defaultValue={new CalendarDate(2026, 12, 31)} />
    ));

    // `truncate` работает только у flex-элемента, который может сжиматься:
    // без `min-w-0` подпись вылезала за триггер.
    const value = document.querySelector("[data-slot=date-picker-value]");
    expect(value?.className).toContain("min-w-0");
    expect(value?.className).toContain("truncate");
  });
});
