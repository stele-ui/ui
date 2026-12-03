import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "./input-otp";
import { Field, FieldDescription, FieldLabel } from "./field";

function OtpExample(props: {
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
} = {}) {
  return (
    <InputOTP
      maxLength={4}
      aria-label="SMS code"
      onValueChange={props.onValueChange}
      onComplete={props.onComplete}
      disabled={props.disabled}
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  );
}

describe("InputOTP", () => {
  it("renders cells and field with accessible name", () => {
    render(() => <OtpExample />);

    const input = screen.getByRole("textbox", { name: "SMS code" });
    expect(input).toHaveAttribute("data-slot", "input-otp-control");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(document.querySelectorAll("[data-slot=input-otp-slot]")).toHaveLength(4);
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "input-otp-separator");
  });

  it("Fills cells as they enter", () => {
    const onValueChange = vi.fn();
    render(() => <OtpExample onValueChange={onValueChange} />);

    const input = screen.getByRole("textbox", { name: "SMS code" });
    fireEvent.input(input, { target: { value: "12" } });

    expect(onValueChange).toHaveBeenLastCalledWith("12");
    const slots = document.querySelectorAll("[data-slot=input-otp-slot]");
    expect(slots[0]).toHaveTextContent("1");
    expect(slots[1]).toHaveTextContent("2");
    expect(slots[0]).toHaveAttribute("data-filled");
    expect(slots[3]).not.toHaveAttribute("data-filled");
  });

  it("Accepts the box from the buffer and reports the code ready", () => {
    const onComplete = vi.fn();
    render(() => <OtpExample onComplete={onComplete} />);

    const input = screen.getByRole("textbox", { name: "SMS code" });
    fireEvent.input(input, { target: { value: "1234" } });

    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(document.querySelectorAll("[data-filled]")).toHaveLength(4);
  });

  it("not available in disabled state", () => {
    render(() => <OtpExample disabled />);
    expect(screen.getByRole("textbox", { name: "SMS code" })).toBeDisabled();
  });

  it("allows you to re-identify classes and throws attributes", () => {
    render(() => (
      <InputOTP maxLength={4} aria-label="Code" class="custom-class" data-testid="otp">
        <InputOTPSlot index={0} class="slot-class" />
      </InputOTP>
    ));

    const otp = screen.getByTestId("otp");
    expect(otp.className).toContain("custom-class");
    expect(otp).toHaveAttribute("data-slot", "input-otp");
    expect(document.querySelector("[data-slot=input-otp-slot]")?.className).toContain("slot-class");
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>SMS code</FieldLabel>
        <InputOTP maxLength={4}>
          <InputOTPSlot index={0} />
        </InputOTP>
        <FieldDescription>Will be here within a minute</FieldDescription>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "SMS code" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toBe(
      screen.getByText("Will be here within a minute").id,
    );
  });

  it("Supports direct prop invalid outside Field", () => {
    render(() => (
      <InputOTP maxLength={4} invalid data-testid="otp">
        <InputOTPSlot index={0} />
      </InputOTP>
    ));

    const otp = screen.getByTestId("otp");
    const input = screen.getByRole("textbox", { name: "Confirmation code" });
    expect(otp).toHaveAttribute("data-invalid");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(document.querySelector("[data-slot=input-otp-slot]")?.className).toContain(
      "group-data-invalid/input-otp:border-destructive",
    );
  });
});
