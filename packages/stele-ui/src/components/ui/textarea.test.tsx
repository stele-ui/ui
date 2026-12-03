import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from "./textarea";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("Textarea", () => {
  it("renders multi-line field with accessible name", () => {
    render(() => (
      <>
        <label for="comment">Commentary</label>
        <Textarea id="comment" rows={4} />
      </>
    ));

    const textarea = screen.getByRole("textbox", { name: "Commentary" });
    expect(textarea).toHaveAttribute("data-slot", "textarea");
    expect(textarea).toHaveAttribute("rows", "4");
    expect(textarea.className).toContain("min-h-20");
    expect(textarea.className).toContain("resize-y");
  });

  it("takes input and gives value to onInput", () => {
    const onInput = vi.fn();
    render(() => <Textarea aria-label="Note" onInput={onInput} />);

    const textarea = screen.getByRole("textbox", { name: "Note" }) as HTMLTextAreaElement;
    textarea.value = "first line";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));

    expect(onInput).toHaveBeenCalledTimes(1);
    expect(textarea.value).toBe("first line");
  });

  it("not available for disabled", () => {
    render(() => <Textarea aria-label="Note" disabled />);
    expect(screen.getByRole("textbox", { name: "Note" })).toBeDisabled();
  });

  it("allows classes to be re-defined and throws arbitrary attributes", () => {
    render(() => <Textarea aria-label="Note" class="custom-class" data-testid="note" />);

    const textarea = screen.getByTestId("note");
    expect(textarea.className).toContain("custom-class");
    expect(textarea).toHaveAttribute("aria-label", "Note");
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Commentary</FieldLabel>
        <Textarea />
        <FieldDescription>Up to 500 characters</FieldDescription>
      </Field>
    ));

    const textarea = screen.getByRole("textbox", { name: "Commentary" });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea.getAttribute("aria-describedby")).toBe(
      screen.getByText("Up to 500 characters").id,
    );
  });
});
