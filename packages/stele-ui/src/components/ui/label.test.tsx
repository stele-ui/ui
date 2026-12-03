import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Label } from "./label";
import { Input } from "./input";
import { Field } from "./field";

describe("Label", () => {
  it("renders the mark and connect it to the sub-wreck through the pen", () => {
    render(() => (
      <>
        <Label for="nickname">Nick</Label>
        <Input id="nickname" />
      </>
    ));

    const label = screen.getByText("Nick");
    expect(label).toHaveAttribute("data-slot", "label");
    expect(label).toHaveAttribute("for", "nickname");
    // The connection through the fort gives the counterol an accessible name -- that’s the meaning of the tag.
    expect(screen.getByRole("textbox", { name: "Nick" })).toBeInTheDocument();
  });

  it("In Field automatically receives for and id and is muffled at disabled", () => {
    render(() => (
      <Field disabled>
        <Label>Login</Label>
        <Input />
      </Field>
    ));

    const label = screen.getByText("Login");
    const input = screen.getByRole("textbox", { name: "Login" });

    expect(label).toHaveAttribute("for", input.id);
    expect(label.id).toContain("-label");
    expect(label.className).toContain("group-data-disabled/field:opacity-50");
    expect(label.className).toContain("group-data-disabled/field:cursor-not-allowed");
    expect(input).toBeDisabled();
  });

  it("allows classes to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <Label class="custom-class" data-testid="label" title="clue">
        Signature
      </Label>
    ));

    const label = screen.getByTestId("label");
    expect(label.className).toContain("custom-class");
    expect(label.className).toContain("text-sm");
    expect(label).toHaveAttribute("title", "clue");
  });
});
