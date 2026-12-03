import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./input";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

describe("Input", () => {
  it("renders field with accessible name and playholdr", () => {
    render(() => (
      <>
        <label for="email">Email</label>
        <Input id="email" placeholder="you@example.com" />
      </>
    ));

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("data-slot", "input");
    expect(input).toHaveAttribute("placeholder", "you@example.com");
    expect(input.className).toContain("h-control-md");
    expect(input.className).toContain("placeholder:text-muted-foreground");
  });

  it("takes input and gives value to onInput", async () => {
    const onInput = vi.fn();
    render(() => <Input aria-label="Search" onInput={onInput} />);

    const input = screen.getByRole("textbox", { name: "Search" }) as HTMLInputElement;
    input.value = "Stella";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(onInput).toHaveBeenCalledTimes(1);
    expect((input as HTMLInputElement).value).toBe("Stella");
  });

  it("The error state is marked aria-invalid and dyes the frame", () => {
    render(() => <Input aria-label="Email" aria-invalid="true" />);

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.className).toContain("aria-invalid:border-destructive");
  });

  it("not available for entry in disabled state", () => {
    render(() => <Input aria-label="Email" disabled />);
    expect(screen.getByRole("textbox", { name: "Email" })).toBeDisabled();
  });

  it("allows classes to be re-defined and throws arbitrary attributes", () => {
    render(() => <Input aria-label="Code" class="custom-class" data-testid="code" autocomplete="off" />);

    const input = screen.getByTestId("code");
    expect(input.className).toContain("custom-class");
    expect(input).toHaveAttribute("autocomplete", "off");
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
        <FieldDescription>Work address only</FieldDescription>
        <FieldError>Address busy</FieldError>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Email" });
    const describedBy = input.getAttribute("aria-describedby") ?? "";

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Work address only").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
  });
});
