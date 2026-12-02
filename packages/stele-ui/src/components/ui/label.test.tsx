import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Label } from "./label";
import { Input } from "./input";
import { Field } from "./field";

describe("Label", () => {
  it("рендерит метку и связывает её с контролом через for", () => {
    render(() => (
      <>
        <Label for="nickname">Ник</Label>
        <Input id="nickname" />
      </>
    ));

    const label = screen.getByText("Ник");
    expect(label).toHaveAttribute("data-slot", "label");
    expect(label).toHaveAttribute("for", "nickname");
    // Связь через for даёт контролу доступное имя — это и есть смысл метки.
    expect(screen.getByRole("textbox", { name: "Ник" })).toBeInTheDocument();
  });

  it("внутри Field автоматически получает for и id и приглушается при disabled", () => {
    render(() => (
      <Field disabled>
        <Label>Логин</Label>
        <Input />
      </Field>
    ));

    const label = screen.getByText("Логин");
    const input = screen.getByRole("textbox", { name: "Логин" });

    expect(label).toHaveAttribute("for", input.id);
    expect(label.id).toContain("-label");
    expect(label.className).toContain("group-data-[disabled]/field:opacity-50");
    expect(label.className).toContain("group-data-[disabled]/field:cursor-not-allowed");
    expect(input).toBeDisabled();
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Label class="custom-class" data-testid="label" title="подсказка">
        Подпись
      </Label>
    ));

    const label = screen.getByTestId("label");
    expect(label.className).toContain("custom-class");
    expect(label.className).toContain("text-sm");
    expect(label).toHaveAttribute("title", "подсказка");
  });
});
