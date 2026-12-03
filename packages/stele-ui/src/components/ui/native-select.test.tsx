import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { NativeSelect, NativeSelectOption, NativeSelectOptGroup } from "./native-select";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("NativeSelect", () => {
  it("Re-navigating the list with available names and options", () => {
    render(() => (
      <>
        <label for="city">City</label>
        <NativeSelect id="city" value="msk">
          <NativeSelectOption value="msk">Moscow</NativeSelectOption>
          <NativeSelectOption value="spb">St. Petersburg</NativeSelectOption>
        </NativeSelect>
      </>
    ));

    const select = screen.getByRole("combobox", { name: "City" });
    expect(select).toHaveAttribute("data-slot", "native-select-control");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(select.className).toContain("appearance-none");
  });

  it("Report change of value", () => {
    const onChange = vi.fn();
    render(() => (
      <NativeSelect aria-label="City" onChange={onChange}>
        <NativeSelectOption value="msk">Moscow</NativeSelectOption>
        <NativeSelectOption value="spb">St. Petersburg</NativeSelectOption>
      </NativeSelect>
    ));

    fireEvent.change(screen.getByRole("combobox", { name: "City" }), {
      target: { value: "spb" },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("Marks the empty value as a playsholdr in uncontrolled mode", () => {
    render(() => (
      <NativeSelect aria-label="Status">
        <NativeSelectOption value="">Select status</NativeSelectOption>
        <NativeSelectOption value="done">Done</NativeSelectOption>
      </NativeSelect>
    ));

    const select = screen.getByRole("combobox", { name: "Status" });
    expect(select).toHaveAttribute("data-placeholder");
    expect(select.className).toContain("data-placeholder:text-muted-foreground");

    fireEvent.change(select, { target: { value: "done" } });
    expect(select).not.toHaveAttribute("data-placeholder");
  });

  it("Supports the optic and re-definition of classes", () => {
    render(() => (
      <NativeSelect aria-label="Tariff" class="custom-class" data-testid="tariff">
        <NativeSelectOptGroup label="Month">
          <NativeSelectOption value="m1">Start</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    ));

    const select = screen.getByTestId("tariff");
    expect(select.className).toContain("custom-class");
    expect(screen.getByRole("group", { name: "Month" })).toHaveAttribute(
      "data-slot",
      "native-select-optgroup",
    );
  });

  it("not available in disabled state", () => {
    render(() => (
      <NativeSelect aria-label="City" disabled>
        <NativeSelectOption value="msk">Moscow</NativeSelectOption>
      </NativeSelect>
    ));

    expect(screen.getByRole("combobox", { name: "City" })).toBeDisabled();
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>City</FieldLabel>
        <NativeSelect>
          <NativeSelectOption value="msk">Moscow</NativeSelectOption>
        </NativeSelect>
        <FieldDescription>Impact on delivery time</FieldDescription>
      </Field>
    ));

    const select = screen.getByRole("combobox", { name: "City" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select.getAttribute("aria-describedby")).toBe(
      screen.getByText("Impact on delivery time").id,
    );
  });

  it("Accepts the size of the field from the total library scale", () => {
    render(() => (
      <NativeSelect aria-label="City" size="sm">
        <NativeSelectOption value="msk">Moscow</NativeSelectOption>
      </NativeSelect>
    ));

    const select = screen.getByRole("combobox", { name: "City" });
    // 28px is the same step as y `Input size="sm"`; right-wing padding is wider
    // Left over the chevron, otherwise the text goes under the icon.
    expect(select.className).toContain("h-control-sm");
    expect(select.className).toContain("pr-7");
  });

  it("Keeps the icon in the center and doesn’t intercept the click", () => {
    const { container } = render(() => (
      <NativeSelect aria-label="City">
        <NativeSelectOption value="msk">Moscow</NativeSelectOption>
      </NativeSelect>
    ));

    const icon = container.querySelector("svg");
    expect(icon?.getAttribute("class")).toContain("pointer-events-none");
    expect(icon?.getAttribute("class")).toContain("right-3");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
  });
});
