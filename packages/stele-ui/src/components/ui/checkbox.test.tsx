import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Checkbox,
  CheckboxControl,
  CheckboxDescription,
  CheckboxErrorMessage,
  CheckboxIndicator,
  CheckboxLabel,
} from "./checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

/** Flag decal: Without it, tests turn into a copy of the same pair of parts. */
function Terms(props: { label?: string; description?: string }) {
  return (
    <Checkbox>
      <CheckboxControl>
        <CheckboxIndicator />
      </CheckboxControl>
      <CheckboxLabel>{props.label ?? "Accepting the conditions"}</CheckboxLabel>
      {props.description ? (
        <CheckboxDescription>{props.description}</CheckboxDescription>
      ) : null}
    </Checkbox>
  );
}

describe("Checkbox", () => {
  it("renders the flag with accessible name and parts by data-slot", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Accepting the conditions" });
    const root = checkbox.closest("[data-slot='checkbox']");

    expect(root).not.toBeNull();
    expect(root).toHaveAttribute("data-state", "unchecked");
    expect(root?.className).toContain("group/checkbox");
    expect(checkbox.closest("[data-slot='checkbox-control']")).not.toBeNull();
    expect(document.querySelector("[data-slot='checkbox-label']")).not.toBeNull();
  });

  it("Switches by click and changes data-state", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Accepting the conditions" });
    const root = checkbox.closest("[data-slot='checkbox']");

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(root).toHaveAttribute("data-state", "checked");

    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "unchecked");
  });

  it("Switched click on visible box", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Accepting the conditions" });
    const control = document.querySelector("[data-slot='checkbox-control']");

    fireEvent.click(control as HTMLElement);

    expect(checkbox).toBeChecked();
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("Checks the defaultChecked", () => {
    render(() => (
      <Checkbox defaultChecked>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Consent</CheckboxLabel>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Consent" });
    expect(checkbox).toBeChecked();
    expect(checkbox.closest("[data-slot='checkbox']")).toHaveAttribute("data-state", "checked");
  });

  it("Doesn’t switch until the controlled is up to date", () => {
    render(() => (
      <Checkbox checked={false} onChange={() => {}}>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Consent</CheckboxLabel>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Consent" });
    const root = checkbox.closest("[data-slot='checkbox']");

    fireEvent.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "unchecked");
  });

  it("Accepts focus and changes on Space", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Accepting the conditions" });
    const control = document.querySelector("[data-slot='checkbox-control']") as HTMLElement;

    checkbox.focus();
    expect(checkbox).toHaveFocus();

    // Space handles it in the browser `<input>`; Kobalte duplicates the processor
    // On the box, so we call it jsdom directly.
    fireEvent.keyDown(control, { key: " " });
    expect(checkbox).toBeChecked();
  });

  it("gives a fortune to onChange", () => {
    const onChange = vi.fn();
    render(() => (
      <Checkbox onChange={onChange}>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Consent</CheckboxLabel>
      </Checkbox>
    ));

    fireEvent.click(screen.getByRole("checkbox", { name: "Consent" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("shows the dip in mixed state", () => {
    render(() => (
      <Checkbox indeterminate>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Select All</CheckboxLabel>
      </Checkbox>
    ));

    const indicator = document.querySelector("[data-slot='checkbox-indicator']");
    expect(indicator).not.toBeNull();
    expect((screen.getByRole("checkbox", { name: "Select All" }) as HTMLInputElement).indeterminate).toBe(
      true,
    );
  });

  it("not available for switching in disabled state", () => {
    render(() => (
      <Checkbox disabled>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Consent</CheckboxLabel>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Consent" });
    expect(checkbox).toBeDisabled();

    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("Marks error through aria-invalid and shows text of error", () => {
    render(() => (
      <Checkbox invalid>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Consent</CheckboxLabel>
        <CheckboxErrorMessage>Without consent</CheckboxErrorMessage>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Consent" });
    const control = document.querySelector("[data-slot='checkbox-control']");
    const error = screen.getByRole("alert");

    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("data-invalid");
    expect(control?.className).toContain("data-invalid:border-destructive");
    expect(checkbox.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(error.className).toContain("text-destructive");
  });

  it("allows the class to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <Checkbox class="custom-class" data-testid="terms" aria-label="Consent">
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
      </Checkbox>
    ));

    const root = screen.getByTestId("terms");
    expect(root.className).toContain("custom-class");
    expect(screen.getByRole("checkbox", { name: "Consent" })).toBeInTheDocument();
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Consent</FieldLabel>
        <Checkbox>
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
        </Checkbox>
        <FieldDescription>Needed for publication</FieldDescription>
        <FieldError>Note the consent</FieldError>
      </Field>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Consent" });
    const describedBy = checkbox.getAttribute("aria-describedby") ?? "";

    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Needed for publication").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
    expect(screen.getByText("Consent")).toHaveAttribute("for", checkbox.id);
  });

  it("Keeps the 4px counterval radius like input and button", () => {
    render(() => (
      <Checkbox aria-label="Conditions">
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
      </Checkbox>
    ));

    expect(document.querySelector('[data-slot="checkbox-control"]')?.className).toContain(
      "rounded-md",
    );
  });
});
