import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";

describe("Card", () => {
  it("рендерит составную карточку", () => {
    render(() => (
      <Card>
        <CardHeader>
          <CardTitle>Заголовок</CardTitle>
          <CardDescription>Описание</CardDescription>
        </CardHeader>
        <CardContent>Тело</CardContent>
      </Card>
    ));

    expect(screen.getByText("Заголовок")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("Описание")).toHaveAttribute("data-slot", "card-description");
    expect(screen.getByText("Тело")).toHaveAttribute("data-slot", "card-content");
  });

  it("включает границу только в варианте bordered", () => {
    const { container } = render(() => <Card variant="bordered" />);
    const card = container.querySelector("[data-slot=card]");
    // tailwind-merge снимает конфликт border-transparent ↔ border-border:
    // в разметке остаётся только последний, то есть видимая граница.
    expect(card?.className).toContain("border-border");
    expect(card?.className).not.toContain("border-transparent");
  });
});
