import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./input";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

describe("Input", () => {
  it("рендерит поле с доступным именем и плейсхолдером", () => {
    render(() => (
      <>
        <label for="email">Почта</label>
        <Input id="email" placeholder="you@example.com" />
      </>
    ));

    const input = screen.getByRole("textbox", { name: "Почта" });
    expect(input).toHaveAttribute("data-slot", "input");
    expect(input).toHaveAttribute("placeholder", "you@example.com");
    expect(input.className).toContain("h-control-md");
    expect(input.className).toContain("placeholder:text-muted-foreground");
  });

  it("принимает ввод и отдаёт значение в onInput", async () => {
    const onInput = vi.fn();
    render(() => <Input aria-label="Поиск" onInput={onInput} />);

    const input = screen.getByRole("textbox", { name: "Поиск" }) as HTMLInputElement;
    input.value = "стела";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(onInput).toHaveBeenCalledTimes(1);
    expect((input as HTMLInputElement).value).toBe("стела");
  });

  it("состояние ошибки помечается aria-invalid и красит рамку", () => {
    render(() => <Input aria-label="Почта" aria-invalid="true" />);

    const input = screen.getByRole("textbox", { name: "Почта" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.className).toContain("aria-invalid:border-destructive");
  });

  it("недоступен для ввода в состоянии disabled", () => {
    render(() => <Input aria-label="Почта" disabled />);
    expect(screen.getByRole("textbox", { name: "Почта" })).toBeDisabled();
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", () => {
    render(() => <Input aria-label="Код" class="custom-class" data-testid="code" autocomplete="off" />);

    const input = screen.getByTestId("code");
    expect(input.className).toContain("custom-class");
    expect(input).toHaveAttribute("autocomplete", "off");
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Почта</FieldLabel>
        <Input type="email" />
        <FieldDescription>Только рабочий адрес</FieldDescription>
        <FieldError>Адрес занят</FieldError>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Почта" });
    const describedBy = input.getAttribute("aria-describedby") ?? "";

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Только рабочий адрес").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
  });
});
