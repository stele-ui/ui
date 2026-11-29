import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from "./textarea";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("Textarea", () => {
  it("рендерит многострочное поле с доступным именем", () => {
    render(() => (
      <>
        <label for="comment">Комментарий</label>
        <Textarea id="comment" rows={4} />
      </>
    ));

    const textarea = screen.getByRole("textbox", { name: "Комментарий" });
    expect(textarea).toHaveAttribute("data-slot", "textarea");
    expect(textarea).toHaveAttribute("rows", "4");
    expect(textarea.className).toContain("min-h-20");
    expect(textarea.className).toContain("resize-y");
  });

  it("принимает ввод и отдаёт значение в onInput", () => {
    const onInput = vi.fn();
    render(() => <Textarea aria-label="Заметка" onInput={onInput} />);

    const textarea = screen.getByRole("textbox", { name: "Заметка" }) as HTMLTextAreaElement;
    textarea.value = "первая строка";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));

    expect(onInput).toHaveBeenCalledTimes(1);
    expect(textarea.value).toBe("первая строка");
  });

  it("недоступно для ввода в состоянии disabled", () => {
    render(() => <Textarea aria-label="Заметка" disabled />);
    expect(screen.getByRole("textbox", { name: "Заметка" })).toBeDisabled();
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", () => {
    render(() => <Textarea aria-label="Заметка" class="custom-class" data-testid="note" />);

    const textarea = screen.getByTestId("note");
    expect(textarea.className).toContain("custom-class");
    expect(textarea).toHaveAttribute("aria-label", "Заметка");
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Комментарий</FieldLabel>
        <Textarea />
        <FieldDescription>До 500 символов</FieldDescription>
      </Field>
    ));

    const textarea = screen.getByRole("textbox", { name: "Комментарий" });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea.getAttribute("aria-describedby")).toBe(
      screen.getByText("До 500 символов").id,
    );
  });
});
