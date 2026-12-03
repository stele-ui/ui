import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "./field";
import { Input } from "./input";

describe("Field", () => {
  it("Connects the label to the sill and sets the id automatically", () => {
    render(() => (
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.id).not.toBe("");
    expect(screen.getByText("Email")).toHaveAttribute("for", input.id);
  });

  it("Gather aria-describedby from clue and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
        <FieldDescription>Work address only</FieldDescription>
        <FieldError>Address’s already taken</FieldError>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Email" });
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");

    expect(ids).toContain(screen.getByText("Work address only").id);
    expect(ids).toContain(screen.getByRole("alert").id);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("group")).toHaveAttribute("data-invalid");
  });

  it("does not refer to id which is not marked", () => {
    render(() => (
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input />
      </Field>
    ));

    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAttribute("aria-describedby");
  });

  it("does not rendezvous empty error text", () => {
    render(() => (
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input />
        <FieldError>{undefined}</FieldError>
      </Field>
    ));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("Adds an error to aria-descriedby when the text appeared after the drawing", () => {
    const [error, setError] = createSignal<string | undefined>(undefined);

    render(() => (
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input />
        <FieldError>{error()}</FieldError>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).not.toHaveAttribute("aria-describedby");

    setError("Field mandatory");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  });

  it("transmits disabled control to inside field", () => {
    render(() => (
      <Field disabled>
        <FieldLabel>Name</FieldLabel>
        <Input />
      </Field>
    ));

    expect(screen.getByRole("textbox", { name: "Name" })).toBeDisabled();
    expect(screen.getByRole("group")).toHaveAttribute("data-disabled");
  });

  it("allows classes to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <Field class="custom-class" data-testid="field" orientation="responsive">
        <FieldLabel>Name</FieldLabel>
        <Input />
      </Field>
    ));

    const field = screen.getByTestId("field");
    expect(field.className).toContain("custom-class");
    expect(field.className).toContain("sm:flex-row");
    expect(field).toHaveAttribute("data-orientation", "responsive");
  });

  it("The data-orientation is='vertical' default", () => {
    render(() => (
      <Field data-testid="default-field">
        <FieldLabel>Name</FieldLabel>
        <Input />
      </Field>
    ));

    expect(screen.getByTestId("default-field")).toHaveAttribute("data-orientation", "vertical");
  });

  it("It’s a bad idea to get it out of the array of errors to FieldError)", () => {
    const { unmount } = render(() => (
      <Field invalid>
        <FieldLabel>Password</FieldLabel>
        <Input type="password" />
        <FieldError errors={[{ message: "At least 8 characters" }, undefined, { message: "" }]} />
      </Field>
    ));

    const singleAlert = screen.getByRole("alert");
    expect(singleAlert).toHaveTextContent("At least 8 characters");
    expect(singleAlert.querySelector("ul")).toBeNull();
    unmount();

    render(() => (
      <Field invalid>
        <FieldLabel>Password</FieldLabel>
        <Input type="password" />
        <FieldError
          errors={[
            { message: "At least 8 characters" },
            { message: "At least 8 characters" },
            "I need at least one figure",
          ]}
        />
      </Field>
    ));

    const multiAlert = screen.getByRole("alert");
    const items = multiAlert.querySelectorAll("li");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("At least 8 characters");
    expect(items[1]).toHaveTextContent("I need at least one figure");
    expect(multiAlert.querySelector("ul")?.className).toContain("list-disc");
  });

  it("Collects a form from a fieldset, legend, group and divider (including signed)", () => {
    render(() => (
      <FieldSet>
        <FieldLegend>Profile</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input />
          </Field>
          <FieldSeparator />
          <FieldSeparator>Or via SSO</FieldSeparator>
        </FieldGroup>
      </FieldSet>
    ));

    expect(screen.getByRole("group", { name: "Profile" })).toBeInTheDocument();
    const separators = screen.getAllByRole("separator");
    expect(separators[0]).toHaveAttribute("data-slot", "field-separator");
    expect(separators[1]).toHaveAttribute("data-slot", "field-separator");

    const label = screen.getByText("Or via SSO");
    expect(label).toHaveAttribute("data-slot", "field-separator-content");
    expect(label.className).toContain("bg-background");
  });

  it("does not give back the clues and errors to the external CSS", () => {
    render(() => (
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input />
        <FieldDescription>The answer will come in the course of the day</FieldDescription>
        <FieldError>Address without@</FieldError>
      </Field>
    ));

    // `m-0` Mandatory: the porcelain is hung on `<p>` their 12px, and they’re
    // the current situation `gap` The fields were 8px, 20 and 32.
    expect(screen.getByText("The answer will come in the course of the day").className).toContain("m-0");
    expect(screen.getByRole("alert").className).toContain("m-0");
  });
});
