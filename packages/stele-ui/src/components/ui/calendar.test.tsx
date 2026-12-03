import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { Calendar } from "./calendar";

describe("Calendar", () => {
  it("renders the month with English labels and starts the week on Monday", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} aria-label="Date" />);

    expect(screen.getByRole("grid", { name: "Date" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun",
    ]);

    const selected = screen.getByRole("button", { name: "May 15, 2026" });
    expect(selected).toHaveAttribute("data-selected");
    expect(selected.closest("[role=gridcell]")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("May 2026")).toBeInTheDocument();
  });

  it("calls onValueChange when choosing the day", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar defaultValue={new CalendarDate(2026, 5, 15)} onValueChange={onValueChange} />
    ));

    fireEvent.click(screen.getByRole("button", { name: "May 20, 2026" }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]?.[0].toString()).toBe("2026-05-20");
  });

  it("♪ Swimming the months with the navigator buttons ♪", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("button", { name: "June 15, 2026" })).toBeInTheDocument();
    expect(screen.getByText("June 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("April 2026")).toBeInTheDocument();
  });

  it("Controlled by keyboard: arrows, PageDown, Home and End", async () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    const day = screen.getByRole("button", { name: "May 15, 2026" });
    day.focus();

    fireEvent.keyDown(day, { key: "ArrowRight" });
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "May 16, 2026" }));

    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "May 23, 2026" }));

    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    await Promise.resolve();
    // May 23, 2026 was a Saturday, starting on Monday, May 18.
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "May 18, 2026" }));

    fireEvent.keyDown(document.activeElement!, { key: "End" });
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "May 24, 2026" }));

    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    await Promise.resolve();
    expect(screen.getByText("June 2026")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "June 24, 2026" }));
  });

  it("Selects the day from the Enter keyboard", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar defaultValue={new CalendarDate(2026, 5, 15)} onValueChange={onValueChange} />
    ));

    const day = screen.getByRole("button", { name: "May 15, 2026" });
    day.focus();
    fireEvent.keyDown(day, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("block days outside the minValue/maxValue range", () => {
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        minValue={new CalendarDate(2026, 5, 10)}
        maxValue={new CalendarDate(2026, 5, 20)}
      />
    ));

    expect(screen.getByRole("button", { name: "May 9, 2026" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "May 21, 2026" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "May 10, 2026" })).toBeEnabled();
  });

  it("Marks unaffordable days and doesn’t choose them", () => {
    const onValueChange = vi.fn();
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        isDateUnavailable={(date) => date.day === 17}
        onValueChange={onValueChange}
      />
    ));

    const unavailable = screen.getByRole("button", { name: "May 17, 2026" });
    expect(unavailable).toHaveAttribute("data-unavailable");
    expect(unavailable).toBeDisabled();

    fireEvent.click(unavailable);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("Accepts ISO-string instead of date object", () => {
    const onValueChange = vi.fn();
    render(() => <Calendar defaultValue="2026-05-15" onValueChange={onValueChange} />);

    expect(screen.getByRole("button", { name: "May 15, 2026" })).toHaveAttribute("data-selected");

    fireEvent.click(screen.getByRole("button", { name: "May 18, 2026" }));
    expect(onValueChange.mock.calls[0]?.[0].toString()).toBe("2026-05-18");
  });

  it("allows the re-definition of classes, lox and button signatures", () => {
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

  it("leaves a month and a year in the hat", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    const month = screen.getByLabelText("Month") as HTMLSelectElement;
    const year = screen.getByLabelText("Year") as HTMLSelectElement;

    expect(month.value).toBe("5");
    expect(year.value).toBe("2026");
    // Signature of visible option, not just the value: list of months to be followed
    // from January, otherwise “May“ would be the first point of signature.
    expect(month.selectedOptions[0]?.textContent).toBe("May");
    expect(month.options[0]?.textContent).toBe("Jan");
    expect(month.options[0]?.value).toBe("1");
    expect(screen.getByRole("option", { name: "Sep" })).toBeInTheDocument();

    fireEvent.change(month, { target: { value: "9" } });
    expect(screen.getByText("September 2026")).toBeInTheDocument();
    expect(
      (screen.getByLabelText("Month") as HTMLSelectElement).selectedOptions[0]?.textContent,
    ).toBe("Sep");

    fireEvent.change(year, { target: { value: "2027" } });
    expect(screen.getByText("September 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "September 15, 2027" })).toBeInTheDocument();
  });

  it("Leaves one tab stop on the grid after a month’s change of list", () => {
    render(() => <Calendar defaultValue={new CalendarDate(2026, 5, 15)} />);

    fireEvent.change(screen.getByLabelText("Month"), { target: { value: "9" } });

    const stops = [...document.querySelectorAll("[data-slot=calendar-day]")].filter(
      (day) => day.getAttribute("tabindex") === "0",
    );
    expect(stops).toHaveLength(1);
  });

  it("The arrows are off when the next month is off range", () => {
    render(() => (
      <Calendar
        defaultValue={new CalendarDate(2026, 5, 15)}
        minValue={new CalendarDate(2026, 5, 1)}
        maxValue={new CalendarDate(2026, 6, 30)}
      />
    ));

    const previous = screen.getByRole("button", { name: "Previous month" });
    const next = screen.getByRole("button", { name: "Next month" });

    expect(previous).toBeDisabled();
    expect(next).toBeEnabled();

    fireEvent.click(next);
    expect(screen.getByText("June 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("Lights up today and gives way to the chosen place", () => {
    const now = today(getLocalTimeZone());
    render(() => <Calendar />);

    const marked = document.querySelector("[data-today]") as HTMLButtonElement;
    expect(marked).not.toBeNull();
    expect(marked).toHaveAttribute("aria-current", "date");
    expect(marked).toHaveAttribute("data-day", now.toString());

    // Today and the day they choose to argue for one fill: “Today“ lighting
    // is removed, and `aria-current` It’s about meaning, not view.
    fireEvent.click(marked);
    const selectedToday = document.querySelector("[data-selected]") as HTMLButtonElement;
    expect(selectedToday).toHaveAttribute("data-day", now.toString());
    expect(selectedToday).not.toHaveAttribute("data-today");
    expect(selectedToday).toHaveAttribute("aria-current", "date");
  });

  it("blocks all days, month switch buttons and month/year lists at disabled", () => {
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
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    expect(screen.getByLabelText("Month")).toBeDisabled();
    expect(screen.getByLabelText("Year")).toBeDisabled();

    const day = screen.getByRole("button", { name: "May 15, 2026" });
    expect(day).toBeDisabled();
    fireEvent.click(day);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
