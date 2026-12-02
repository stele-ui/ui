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
      aria-label="Код из SMS"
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
  it("рендерит ячейки и поле с доступным именем", () => {
    render(() => <OtpExample />);

    const input = screen.getByRole("textbox", { name: "Код из SMS" });
    expect(input).toHaveAttribute("data-slot", "input-otp-control");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(document.querySelectorAll("[data-slot=input-otp-slot]")).toHaveLength(4);
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "input-otp-separator");
  });

  it("заполняет ячейки по мере ввода", () => {
    const onValueChange = vi.fn();
    render(() => <OtpExample onValueChange={onValueChange} />);

    const input = screen.getByRole("textbox", { name: "Код из SMS" });
    fireEvent.input(input, { target: { value: "12" } });

    expect(onValueChange).toHaveBeenLastCalledWith("12");
    const slots = document.querySelectorAll("[data-slot=input-otp-slot]");
    expect(slots[0]).toHaveTextContent("1");
    expect(slots[1]).toHaveTextContent("2");
    expect(slots[0]).toHaveAttribute("data-filled");
    expect(slots[3]).not.toHaveAttribute("data-filled");
  });

  it("принимает вставку из буфера и сообщает о готовности кода", () => {
    const onComplete = vi.fn();
    render(() => <OtpExample onComplete={onComplete} />);

    const input = screen.getByRole("textbox", { name: "Код из SMS" });
    fireEvent.input(input, { target: { value: "1234" } });

    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(document.querySelectorAll("[data-filled]")).toHaveLength(4);
  });

  it("недоступен в состоянии disabled", () => {
    render(() => <OtpExample disabled />);
    expect(screen.getByRole("textbox", { name: "Код из SMS" })).toBeDisabled();
  });

  it("позволяет переопределить классы и пробрасывает атрибуты", () => {
    render(() => (
      <InputOTP maxLength={4} aria-label="Код" class="custom-class" data-testid="otp">
        <InputOTPSlot index={0} class="slot-class" />
      </InputOTP>
    ));

    const otp = screen.getByTestId("otp");
    expect(otp.className).toContain("custom-class");
    expect(otp).toHaveAttribute("data-slot", "input-otp");
    expect(document.querySelector("[data-slot=input-otp-slot]")?.className).toContain("slot-class");
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Код из SMS</FieldLabel>
        <InputOTP maxLength={4}>
          <InputOTPSlot index={0} />
        </InputOTP>
        <FieldDescription>Придёт в течение минуты</FieldDescription>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Код из SMS" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toBe(
      screen.getByText("Придёт в течение минуты").id,
    );
  });

  it("поддерживает прямой проп invalid вне Field", () => {
    render(() => (
      <InputOTP maxLength={4} invalid data-testid="otp">
        <InputOTPSlot index={0} />
      </InputOTP>
    ));

    const otp = screen.getByTestId("otp");
    const input = screen.getByRole("textbox", { name: "Код подтверждения" });
    expect(otp).toHaveAttribute("data-invalid");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(document.querySelector("[data-slot=input-otp-slot]")?.className).toContain(
      "group-data-[invalid]/input-otp:border-destructive",
    );
  });
});
