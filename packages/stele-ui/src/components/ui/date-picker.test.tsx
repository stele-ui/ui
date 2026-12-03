import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { DatePicker } from "./date-picker";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("DatePicker", () => {
  it("renders the placeholder trigger and the available name", () => {
    render(() => (
      <>
        <label for="date">Date of shipment</label>
        <DatePicker id="date" />
      </>
    ));

    const trigger = screen.getByRole("button", { name: /Date of shipment/ });
    expect(trigger).toHaveAttribute("data-slot", "date-picker-trigger");
    expect(trigger).toHaveAttribute("data-placeholder");
    expect(trigger).toHaveTextContent("Select a date");
  });

  it("Opens the calendar and picks the date", async () => {
    const onValueChange = vi.fn();
    render(() => (
      <DatePicker
        aria-label="Date"
        defaultValue={new CalendarDate(2026, 5, 15)}
        onValueChange={onValueChange}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Date/ }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "May 20, 2026" }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]?.[0].toString()).toBe("2026-05-20");
    expect(screen.getByRole("button", { name: /Date/ })).toHaveTextContent("May 20, 2026");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("drops the value with the Clear button", async () => {
    const onValueChange = vi.fn();
    render(() => (
      <DatePicker
        aria-label="Date"
        defaultValue={new CalendarDate(2026, 5, 15)}
        onValueChange={onValueChange}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Date/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Clear" }));

    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: /Date/ })).toHaveTextContent("Select a date");
  });

  it("block days outside range", async () => {
    render(() => (
      <DatePicker
        aria-label="Date"
        defaultValue={new CalendarDate(2026, 5, 15)}
        minValue={new CalendarDate(2026, 5, 10)}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Date/ }));
    expect(await screen.findByRole("button", { name: "May 9, 2026" })).toBeDisabled();
  });

  it("does not open in disabled state", () => {
    render(() => <DatePicker aria-label="Date" disabled />);

    const trigger = screen.getByRole("button", { name: /Date/ });
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Date of shipment</FieldLabel>
        <DatePicker />
        <FieldDescription>Not until next week</FieldDescription>
      </Field>
    ));

    const trigger = screen.getByRole("button", { name: "Date of shipment" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger.getAttribute("aria-describedby")).toBe(
      screen.getByText("Not until next week").id,
    );
  });

  it("allows for the re-definition of classes and cellar signatures", async () => {
    render(() => (
      <DatePicker
        aria-label="Date"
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

  it("Cuts the long date, not releases it by button", () => {
    render(() => (
      <DatePicker aria-label="Date" defaultValue={new CalendarDate(2026, 12, 31)} />
    ));

    // `truncate` only works for a flex element that can compress:
    // without `min-w-0` The signature came out of the trigger.
    const value = document.querySelector("[data-slot=date-picker-value]");
    expect(value?.className).toContain("min-w-0");
    expect(value?.className).toContain("truncate");
  });

  it("Supports the dimensions of size, straight prop invalid and the transfer of labels to the calendar", async () => {
    render(() => (
      <DatePicker
        aria-label="Date"
        size="lg"
        invalid
        data-testid="date-picker"
        labels={{ nextMonth: "Next month", year: "Year" }}
      />
    ));

    const trigger = screen.getByTestId("date-picker");
    expect(trigger.className).toContain("h-control-lg");
    expect(trigger.className).toContain("px-3.5");
    expect(trigger).toHaveAttribute("aria-invalid", "true");

    fireEvent.click(trigger);
    expect(await screen.findByRole("button", { name: "Next month" })).toBeInTheDocument();
    expect(screen.getByLabelText("Year")).toBeInTheDocument();
  });

  it("locks the “Today“ button if today is off-band or unavailable", async () => {
    const onValueChange = vi.fn();
    const tomorrow = today(getLocalTimeZone()).add({ days: 1 });

    render(() => (
      <DatePicker
        aria-label="Date"
        minValue={tomorrow}
        onValueChange={onValueChange}
      />
    ));

    fireEvent.click(screen.getByRole("button", { name: /Date/ }));
    const todayButton = await screen.findByRole("button", { name: "Today" });
    expect(todayButton).toBeDisabled();
    expect(todayButton.className).toContain("disabled:pointer-events-none");
    expect(todayButton.className).toContain("disabled:opacity-40");

    fireEvent.click(todayButton);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
