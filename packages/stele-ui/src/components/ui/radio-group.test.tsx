import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  RadioGroup,
  RadioGroupDescription,
  RadioGroupErrorMessage,
  RadioGroupItem,
  RadioGroupItemControl,
  RadioGroupItemDescription,
  RadioGroupItemIndicator,
  RadioGroupItemLabel,
  RadioGroupLabel,
} from "./radio-group";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

const DENSITIES = [
  { value: "compact", label: "Tight", hint: "32px vertically" },
  { value: "cozy", label: "Free", hint: "44px vertically" },
];

/** The two-point group: without it, the tests turn into a pixie of markings. */
function Density() {
  return (
    <RadioGroup aria-label="Density">
      {DENSITIES.map((item) => (
        <RadioGroupItem value={item.value}>
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          <RadioGroupItemDescription>{item.hint}</RadioGroupItemDescription>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("renders the group with the items and names available", () => {
    render(() => <Density />);

    expect(screen.getByRole("radiogroup", { name: "Density" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Tight" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Free" })).toBeInTheDocument();
    expect(document.querySelector("[data-slot='radio-group-item-control']")).not.toBeNull();
    expect(document.querySelector("[data-slot='radio-group-item-description']")).not.toBeNull();
  });

  it("Selects a click and gives a data-state", () => {
    render(() => <Density />);

    const compact = screen.getByRole("radio", { name: "Tight" });
    const cozy = screen.getByRole("radio", { name: "Free" });
    const items = document.querySelectorAll("[data-slot='radio-group-item']");

    expect(items[0]).toHaveAttribute("data-state", "unchecked");
    expect(items[1]).toHaveAttribute("data-state", "unchecked");

    fireEvent.click(cozy);

    expect(cozy).toBeChecked();
    expect(compact).not.toBeChecked();
    expect(items[0]).toHaveAttribute("data-state", "unchecked");
    expect(items[1]).toHaveAttribute("data-state", "checked");
    expect(document.querySelector("[data-slot='radio-group-item-control']")).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("Sets the selected value for defaultValue", () => {
    render(() => (
      <RadioGroup defaultValue="cozy" aria-label="Density">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    expect(screen.getByRole("radio", { name: "Free" })).toBeChecked();
  });

  it("Doesn’t change the choice until the controlled is up to date", () => {
    render(() => (
      <RadioGroup value="compact" onChange={() => {}} aria-label="Density">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    const compact = screen.getByRole("radio", { name: "Tight" });
    const cozy = screen.getByRole("radio", { name: "Free" });

    fireEvent.click(cozy);

    expect(cozy).not.toBeChecked();
    expect(compact).toBeChecked();
    expect(document.querySelectorAll("[data-slot='radio-group-item']")[1]).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("Selects Space item and focuses on input", () => {
    render(() => <Density />);

    const compact = screen.getByRole("radio", { name: "Tight" });
    const control = document.querySelector("[data-slot='radio-group-item-control']") as HTMLElement;

    compact.focus();
    expect(compact).toHaveFocus();

    // Space handles it in the browser `<input>`; Kobalte duplicates the processor
    // In a mug, so we call him directly in jsdom.
    fireEvent.keyDown(control, { key: " " });
    expect(compact).toBeChecked();
  });

  it("Turns the horizontal group into a line", () => {
    render(() => (
      <RadioGroup orientation="horizontal" aria-label="Density">
        <RadioGroupItem value="compact">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Tight</RadioGroupItemLabel>
        </RadioGroupItem>
      </RadioGroup>
    ));

    const group = screen.getByRole("radiogroup", { name: "Density" });
    expect(group).toHaveAttribute("aria-orientation", "horizontal");
    expect(group.className).toContain("flex-row");
  });

  it("gives the selected value onChange", () => {
    const onChange = vi.fn();
    render(() => (
      <RadioGroup onChange={onChange} aria-label="Density">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    fireEvent.click(screen.getByRole("radio", { name: "Tight" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("compact");
  });

  it("not available for selection in disabled state", () => {
    render(() => (
      <RadioGroup disabled aria-label="Density">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    const compact = screen.getByRole("radio", { name: "Tight" });
    expect(compact).toBeDisabled();

    fireEvent.click(compact);
    expect(compact).not.toBeChecked();
  });

  it("Marks error through aria-invalid and shows text of error", () => {
    render(() => (
      <RadioGroup invalid aria-label="Density">
        <RadioGroupItem value="compact">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Tight</RadioGroupItemLabel>
        </RadioGroupItem>
        <RadioGroupErrorMessage>Select density</RadioGroupErrorMessage>
      </RadioGroup>
    ));

    const group = screen.getByRole("radiogroup", { name: "Density" });
    const control = document.querySelector("[data-slot='radio-group-item-control']");
    const error = screen.getByRole("alert");

    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("data-invalid");
    expect(control?.className).toContain("data-invalid:border-destructive");
    expect(group.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(error.className).toContain("text-destructive");
  });

  it("Connects the heading and description of the group to the paragraphs", () => {
    render(() => (
      <RadioGroup>
        <RadioGroupLabel>Density of list</RadioGroupLabel>
        <RadioGroupDescription>Impact on the height of the lines</RadioGroupDescription>
        <RadioGroupItem value="compact">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Tight</RadioGroupItemLabel>
        </RadioGroupItem>
      </RadioGroup>
    ));

    const group = screen.getByRole("radiogroup", { name: "Density of list" });
    const radio = screen.getByRole("radio", { name: "Tight" });

    expect(group).toHaveAttribute(
      "aria-describedby",
      screen.getByText("Impact on the height of the lines").id,
    );
    expect(radio.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByText("Impact on the height of the lines").id,
    );
  });

  it("allows the class to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <RadioGroup class="custom-class" data-testid="density" aria-label="Density" />
    ));

    const group = screen.getByTestId("density");
    expect(group.className).toContain("custom-class");
    expect(screen.getByRole("radiogroup", { name: "Density" })).toBeInTheDocument();
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Density</FieldLabel>
        <RadioGroup>
          <RadioGroupItem value="compact">
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>Tight</RadioGroupItemLabel>
          </RadioGroupItem>
        </RadioGroup>
        <FieldDescription>Impact on the height of the lines</FieldDescription>
        <FieldError>Select density</FieldError>
      </Field>
    ));

    const group = screen.getByRole("radiogroup");
    const radio = screen.getByRole("radio", { name: "Tight" });
    const describedBy = radio.getAttribute("aria-describedby") ?? "";

    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Impact on the height of the lines").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
    expect(group).toHaveAttribute("id", screen.getByText("Density").getAttribute("for") ?? "");
  });

  it("Draws the point of the selected paragraph 8px", () => {
    render(() => (
      <RadioGroup defaultValue="md" aria-label="Density">
        <RadioGroupItem value="md">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Free</RadioGroupItemLabel>
        </RadioGroupItem>
      </RadioGroup>
    ));

    expect(document.querySelector('[data-slot="radio-group-item-indicator"]')?.className).toContain(
      "size-2",
    );
  });
});
