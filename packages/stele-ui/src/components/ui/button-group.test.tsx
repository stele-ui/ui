import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Button } from "./button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group";

describe("ButtonGroup", () => {
  it("рендерит группу кнопок и склеивает им границы", () => {
    render(() => (
      <ButtonGroup aria-label="Действия">
        <Button>Сохранить</Button>
        <Button>Черновик</Button>
      </ButtonGroup>
    ));

    const group = screen.getByRole("group", { name: "Действия" });
    expect(group).toHaveAttribute("data-slot", "button-group");
    expect(group.className).toContain("-ml-px");
    expect(group.className).toContain("[&>[data-slot=button]:first-child]:rounded-l-md");
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("разворачивается вертикально", () => {
    render(() => (
      <ButtonGroup aria-label="Действия" orientation="vertical" data-testid="vertical">
        <Button>Вверх</Button>
        <Button>Вниз</Button>
      </ButtonGroup>
    ));

    const group = screen.getByTestId("vertical");
    expect(group).toHaveAttribute("data-orientation", "vertical");
    expect(group.className).toContain("-mt-px");
  });

  it("содержит разделитель и текстовую плашку", () => {
    render(() => (
      <ButtonGroup aria-label="Поиск">
        <Button>Найти</Button>
        <ButtonGroupSeparator />
        <ButtonGroupText>или</ButtonGroupText>
      </ButtonGroup>
    ));

    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "button-group-separator");
    expect(screen.getByText("или")).toHaveAttribute("data-slot", "button-group-text");
  });

  it("позволяет переопределить классы и пробрасывает атрибуты", () => {
    render(() => (
      <ButtonGroup aria-label="Действия" class="custom-class" data-testid="group">
        <Button>Ок</Button>
      </ButtonGroup>
    ));

    const group = screen.getByTestId("group");
    expect(group.className).toContain("custom-class");
    expect(group).toHaveAttribute("aria-label", "Действия");
  });
});
