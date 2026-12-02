import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
} from "./card";

describe("Card", () => {
  it("рендерит составную карточку со всеми слотами", () => {
    render(() => (
      <Card>
        <CardHeader>
          <CardTitle>Заголовок</CardTitle>
          <CardDescription>Описание</CardDescription>
          <CardAction>Действие</CardAction>
        </CardHeader>
        <CardContent>Тело</CardContent>
        <CardFooter>Подвал</CardFooter>
      </Card>
    ));

    expect(screen.getByText("Заголовок")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("Описание")).toHaveAttribute("data-slot", "card-description");
    expect(screen.getByText("Действие")).toHaveAttribute("data-slot", "card-action");
    expect(screen.getByText("Тело")).toHaveAttribute("data-slot", "card-content");
    expect(screen.getByText("Подвал")).toHaveAttribute("data-slot", "card-footer");
  });

  it("по умолчанию использует вариант plain с прозрачной рамкой, а в hover и bordered меняет границу", () => {
    const { container } = render(() => (
      <div>
        <Card data-testid="plain" />
        <Card variant="hover" data-testid="hover" />
        <Card variant="bordered" data-testid="bordered" />
      </div>
    ));

    const plain = screen.getByTestId("plain");
    const hover = screen.getByTestId("hover");
    const bordered = container.querySelector('[data-testid="bordered"]');

    expect(plain.className).toContain("border-transparent");
    expect(hover.className).toContain("hover:border-border-hover");
    // tailwind-merge снимает конфликт border-transparent ↔ border-border:
    // в разметке остаётся только последний, то есть видимая граница.
    expect(bordered?.className).toContain("border-border");
    expect(bordered?.className).not.toContain("border-transparent");
    expect(cardVariants({ variant: "hover" })).toContain("hover:border-border-hover");
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Card class="custom-card" data-testid="card" aria-label="Карточка модуля">
        <CardContent>Контент</CardContent>
      </Card>
    ));

    const card = screen.getByTestId("card");
    expect(card.className).toContain("custom-card");
    expect(card).toHaveAttribute("aria-label", "Карточка модуля");
  });
});
