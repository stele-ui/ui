import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { PromptInput } from "./prompt-input";

function typeInto(field: HTMLElement, text: string) {
  field.textContent = text;
  (field as HTMLTextAreaElement).value = text;
  field.dispatchEvent(new InputEvent("input", { bubbles: true }));
}

describe("PromptInput", () => {
  it("рендерит поле с подсказкой и доступной кнопкой отправки", () => {
    render(() => <PromptInput />);

    const textbox = screen.getByRole("textbox", { name: "Спросите что-нибудь" });
    expect(textbox).toHaveAttribute("data-slot", "prompt-input-textarea");
    expect(screen.getByRole("button", { name: "Отправить" })).toBeDisabled();
    expect(screen.getByText("Enter")).toBeInTheDocument();
    expect(screen.getByText("Shift + Enter")).toBeInTheDocument();
  });

  it("позволяет задать отдельное доступное имя поля через inputLabel", () => {
    render(() => <PromptInput inputLabel="Промпт для модели" placeholder="Введите вопрос" />);
    expect(screen.getByRole("textbox", { name: "Промпт для модели" })).toBeInTheDocument();
  });

  it("отправляет промпт по Enter и очищает поле", async () => {
    const onSubmit = vi.fn();
    render(() => <PromptInput onSubmit={onSubmit} />);

    const field = screen.getByRole("textbox");
    typeInto(field, "Собери отчёт");
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    expect(onSubmit).toHaveBeenCalledWith("Собери отчёт");
    expect(field).toHaveValue("");
  });

  it("по Shift+Enter переносит строку, а не отправляет", () => {
    const onSubmit = vi.fn();
    render(() => <PromptInput onSubmit={onSubmit} />);

    const field = screen.getByRole("textbox");
    typeInto(field, "Первая строка");
    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    field.dispatchEvent(event);

    expect(onSubmit).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it("во время генерации блокирует поле и показывает остановку", () => {
    const onStop = vi.fn();
    render(() => <PromptInput busy onStop={onStop} defaultValue="Пока идёт ответ" />);

    const root = document.querySelector("[data-slot=prompt-input]");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Отправить" })).not.toBeInTheDocument();

    screen.getByRole("button", { name: "Остановить генерацию" }).click();
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("показывает счётчик при подходе к лимиту символов", () => {
    render(() => <PromptInput maxLength={20} defaultValue="123456789012345" />);

    expect(screen.queryByText("15 / 20")).not.toBeInTheDocument();
    typeInto(screen.getByRole("textbox"), "12345678901234567");
    expect(screen.getByText("17 / 20")).toHaveAttribute("data-slot", "prompt-input-counter");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby");
  });

  it("работает управляемым: значение приходит снаружи", () => {
    const [value, setValue] = createSignal("Привет");
    render(() => <PromptInput value={value()} onValueChange={setValue} />);

    expect(screen.getByRole("textbox")).toHaveValue("Привет");
    typeInto(screen.getByRole("textbox"), "Привет, Stele");
    expect(value()).toBe("Привет, Stele");
  });

  it("держит вложения в отдельном слоте", () => {
    render(() => <PromptInput attachments={<span>brief.pdf</span>} hint={false} />);

    expect(screen.getByText("brief.pdf").parentElement).toHaveAttribute(
      "data-slot",
      "prompt-input-attachments",
    );
    expect(document.querySelector("[data-slot=prompt-input-hint]")).not.toBeInTheDocument();
  });

  it("переопределяет класс и пробрасывает атрибуты", () => {
    render(() => <PromptInput class="custom-class" data-testid="prompt" aria-label="Промпт" />);
    const root = screen.getByTestId("prompt");
    expect(root.className).toContain("custom-class");
    expect(root).toHaveAttribute("data-slot", "prompt-input");
  });
});
