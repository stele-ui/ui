import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Search } from "lucide-solid";
import { Input } from "./input";
import { InputGroup, InputGroupAddon, InputGroupText } from "./input-group";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("InputGroup", () => {
  it("renders field with addon in common frame", () => {
    render(() => (
      <InputGroup aria-label="Catalogue Search">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <Input aria-label="Query" placeholder="Find" />
      </InputGroup>
    ));

    const group = screen.getByRole("group", { name: "Catalogue Search" });
    expect(group).toHaveAttribute("data-slot", "input-group");
    expect(group.querySelector("[data-slot=input-group-addon]")).toHaveAttribute(
      "data-align",
      "start",
    );
    expect(screen.getByRole("textbox", { name: "Query" })).toHaveAttribute("data-slot", "input");
  });

  it("removes the frame from the field and leaves it to the group", () => {
    render(() => (
      <InputGroup aria-label="Amount" data-testid="group">
        <Input aria-label="Amount" />
        <InputGroupAddon align="end">
          <InputGroupText>₽</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    ));

    const group = screen.getByTestId("group");
    expect(group.className).toContain("*:data-[slot=input]:border-0");
    expect(group.className).toContain("has-[input:focus-visible]:border-ring");
    expect(group.className).toContain("h-control-md");
    expect(screen.getByText("₽")).toHaveAttribute("data-slot", "input-group-text");
  });

  it("Accepts class size and redefinition", () => {
    render(() => <InputGroup aria-label="Field" data-testid="group" size="lg" class="custom-class" />);

    const group = screen.getByTestId("group");
    expect(group.className).toContain("h-control-lg");
    expect(group.className).toContain("custom-class");
  });

  it("Paints the overall frame when the error is marked in the group itself", () => {
    render(() => <InputGroup aria-label="Address" invalid data-testid="group" />);

    const group = screen.getByTestId("group");
    expect(group).toHaveAttribute("data-invalid");
    // The only fault that ever came out of the box was the counterwall that was involved(`has-[…]`), i) and
    // `invalid` I didn’t paint anything in the group.
    expect(group.className).toContain("data-invalid:border-destructive");
  });

  it("It’s a big addon to the height of the group", () => {
    render(() => (
      <InputGroup aria-label="Amount">
        <Input aria-label="Amount" />
        <InputGroupAddon align="end" divider data-testid="addon">
          <InputGroupText>per year</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    ));

    // Without `self-stretch` The dime would have been drawn in the middle.
    const addon = screen.getByTestId("addon");
    expect(addon.className).toContain("self-stretch");
    expect(addon.className).toContain("border-s");
    expect(addon.className).toContain("bg-muted");
  });

  it("within Field receives description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Amount</FieldLabel>
        <InputGroup aria-label="Amount">
          <Input />
          <InputGroupAddon align="end">
            <InputGroupText>₽</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Without delivery count</FieldDescription>
      </Field>
    ));

    const group = document.querySelector("[data-slot=input-group]");
    expect(group).toHaveAttribute("data-invalid");
    expect(group?.getAttribute("aria-describedby")).toBe(screen.getByText("Without delivery count").id);
  });

  it("drops id on the root element of the group", () => {
    render(() => <InputGroup id="price-group" aria-label="Price" />);
    expect(screen.getByRole("group", { name: "Price" })).toHaveAttribute("id", "price-group");
  });
});
