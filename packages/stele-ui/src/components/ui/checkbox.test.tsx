import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Checkbox,
  CheckboxControl,
  CheckboxDescription,
  CheckboxErrorMessage,
  CheckboxIndicator,
  CheckboxLabel,
} from "./checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

/** Разметка флажка: без неё тесты превращаются в копипасту одной и той же пары частей. */
function Terms(props: { label?: string; description?: string }) {
  return (
    <Checkbox>
      <CheckboxControl>
        <CheckboxIndicator />
      </CheckboxControl>
      <CheckboxLabel>{props.label ?? "Принимаю условия"}</CheckboxLabel>
      {props.description ? (
        <CheckboxDescription>{props.description}</CheckboxDescription>
      ) : null}
    </Checkbox>
  );
}

describe("Checkbox", () => {
  it("рендерит флажок с доступным именем и частями по data-slot", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Принимаю условия" });
    const root = checkbox.closest("[data-slot='checkbox']");

    expect(root).not.toBeNull();
    expect(root).toHaveAttribute("data-state", "unchecked");
    expect(root?.className).toContain("group/checkbox");
    expect(checkbox.closest("[data-slot='checkbox-control']")).not.toBeNull();
    expect(document.querySelector("[data-slot='checkbox-label']")).not.toBeNull();
  });

  it("переключается по клику и меняет data-state", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Принимаю условия" });
    const root = checkbox.closest("[data-slot='checkbox']");

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(root).toHaveAttribute("data-state", "checked");

    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "unchecked");
  });

  it("переключается кликом по видимой коробке", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Принимаю условия" });
    const control = document.querySelector("[data-slot='checkbox-control']");

    fireEvent.click(control as HTMLElement);

    expect(checkbox).toBeChecked();
    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("ставит галочку по defaultChecked", () => {
    render(() => (
      <Checkbox defaultChecked>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Согласие</CheckboxLabel>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Согласие" });
    expect(checkbox).toBeChecked();
    expect(checkbox.closest("[data-slot='checkbox']")).toHaveAttribute("data-state", "checked");
  });

  it("не переключается, пока контролируемый проп не обновлён", () => {
    render(() => (
      <Checkbox checked={false} onChange={() => {}}>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Согласие</CheckboxLabel>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Согласие" });
    const root = checkbox.closest("[data-slot='checkbox']");

    fireEvent.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "unchecked");
  });

  it("принимает фокус и переключается по Space", () => {
    render(() => <Terms />);

    const checkbox = screen.getByRole("checkbox", { name: "Принимаю условия" });
    const control = document.querySelector("[data-slot='checkbox-control']") as HTMLElement;

    checkbox.focus();
    expect(checkbox).toHaveFocus();

    // В браузере Space обрабатывает сам `<input>`; Kobalte дублирует обработчик
    // на коробке, поэтому в jsdom зовём его напрямую.
    fireEvent.keyDown(control, { key: " " });
    expect(checkbox).toBeChecked();
  });

  it("отдаёт состояние в onChange", () => {
    const onChange = vi.fn();
    render(() => (
      <Checkbox onChange={onChange}>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Согласие</CheckboxLabel>
      </Checkbox>
    ));

    fireEvent.click(screen.getByRole("checkbox", { name: "Согласие" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("показывает прочерк в смешанном состоянии", () => {
    render(() => (
      <Checkbox indeterminate>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Выбрать всё</CheckboxLabel>
      </Checkbox>
    ));

    const indicator = document.querySelector("[data-slot='checkbox-indicator']");
    expect(indicator).not.toBeNull();
    expect((screen.getByRole("checkbox", { name: "Выбрать всё" }) as HTMLInputElement).indeterminate).toBe(
      true,
    );
  });

  it("недоступен для переключения в состоянии disabled", () => {
    render(() => (
      <Checkbox disabled>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Согласие</CheckboxLabel>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Согласие" });
    expect(checkbox).toBeDisabled();

    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("помечает ошибку через aria-invalid и показывает текст ошибки", () => {
    render(() => (
      <Checkbox invalid>
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>Согласие</CheckboxLabel>
        <CheckboxErrorMessage>Без согласия нельзя</CheckboxErrorMessage>
      </Checkbox>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Согласие" });
    const control = document.querySelector("[data-slot='checkbox-control']");
    const error = screen.getByRole("alert");

    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("data-invalid");
    expect(control?.className).toContain("data-[invalid]:border-destructive");
    expect(checkbox.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(error.className).toContain("text-destructive");
  });

  it("позволяет переопределить класс и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Checkbox class="custom-class" data-testid="terms" aria-label="Согласие">
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
      </Checkbox>
    ));

    const root = screen.getByTestId("terms");
    expect(root.className).toContain("custom-class");
    expect(screen.getByRole("checkbox", { name: "Согласие" })).toBeInTheDocument();
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Согласие</FieldLabel>
        <Checkbox>
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
        </Checkbox>
        <FieldDescription>Нужно для публикации</FieldDescription>
        <FieldError>Отметьте согласие</FieldError>
      </Field>
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Согласие" });
    const describedBy = checkbox.getAttribute("aria-describedby") ?? "";

    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Нужно для публикации").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
    expect(screen.getByText("Согласие")).toHaveAttribute("for", checkbox.id);
  });

  it("держит радиус контрола 4px, как у input и button", () => {
    render(() => (
      <Checkbox aria-label="Условия">
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
      </Checkbox>
    ));

    expect(document.querySelector('[data-slot="checkbox-control"]')?.className).toContain(
      "rounded-md",
    );
  });
});
