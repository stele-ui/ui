import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { TriangleAlert } from "lucide-solid";
import { Alert, AlertAction, AlertDescription, AlertIcon, AlertTitle } from "./alert";

describe("Alert", () => {
  it("рендерит информационное сообщение как status с заголовком и описанием", () => {
    render(() => (
      <Alert>
        <AlertTitle>Черновик сохранён</AlertTitle>
        <AlertDescription>Изменения видит только ваша команда.</AlertDescription>
      </Alert>
    ));

    const alert = screen.getByRole("status");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(screen.getByText("Черновик сохранён")).toHaveAttribute("data-slot", "alert-title");
    expect(screen.getByText("Изменения видит только ваша команда.")).toHaveAttribute(
      "data-slot",
      "alert-description",
    );
  });

  it("срочный вариант получает role=alert и слоты иконки и действия", () => {
    const { container } = render(() => (
      <Alert variant="destructive">
        <AlertIcon>
          <TriangleAlert />
        </AlertIcon>
        <AlertTitle>Не удалось сохранить</AlertTitle>
        <AlertAction>
          <button type="button">Повторить</button>
        </AlertAction>
      </Alert>
    ));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-variant", "destructive");
    expect(alert.className).toContain("border-destructive");
    expect(container.querySelector("[data-slot=alert-icon]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Повторить" })).toBeInTheDocument();
  });

  it("позволяет заменить роль, когда сообщение не про статус", () => {
    render(() => (
      <Alert role="note" aria-label="Подсказка">
        <AlertTitle>Подсказка</AlertTitle>
      </Alert>
    ));

    expect(screen.getByRole("note", { name: "Подсказка" })).toBeInTheDocument();
  });

  it("применяет вариант success и переопределяется классом снаружи", () => {
    render(() => (
      <Alert variant="success" class="custom-alert">
        <AlertTitle>Готово</AlertTitle>
      </Alert>
    ));

    const alert = screen.getByRole("status");
    expect(alert.className).toContain("border-success");
    expect(alert.className).toContain("custom-alert");
  });

  it("уводит действие под текст в узком контейнере", () => {
    const { container } = render(() => (
      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlert />
        </AlertIcon>
        <AlertTitle>Заканчивается место</AlertTitle>
        <AlertAction>
          <button type="button">Освободить</button>
        </AlertAction>
      </Alert>
    ));

    // Корень — контейнер запроса, действие переезжает в третью строку.
    expect(screen.getByRole("alert").className).toContain("@container");
    const action = container.querySelector("[data-slot=alert-action]");
    expect(action?.className).toContain("@max-[22rem]:row-start-3");
    expect(action?.className).toContain("@max-[22rem]:col-start-2");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Alert data-testid="alert" aria-live="off">
        <AlertTitle>Текст</AlertTitle>
      </Alert>
    ));

    expect(screen.getByTestId("alert")).toHaveAttribute("aria-live", "off");
  });
});
