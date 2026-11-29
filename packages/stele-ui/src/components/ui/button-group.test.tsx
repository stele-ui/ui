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
    // Шов 1px и радиусы только у внешних краёв — правила висят на краях, а не
    // на «средних» кнопках: так они не спорят с радиусом самой кнопки.
    expect(group.className).toContain("[&>*:not(:first-child)]:-ml-px");
    expect(group.className).toContain("[&>*:not(:first-child)]:rounded-l-none");
    expect(group.className).toContain("[&>*:not(:last-child)]:rounded-r-none");
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("склеивает все части группы, а не только кнопки", () => {
    render(() => (
      <ButtonGroup aria-label="Масштаб">
        <Button>−</Button>
        <ButtonGroupText>100 %</ButtonGroupText>
        <Button>+</Button>
      </ButtonGroup>
    ));

    const group = screen.getByRole("group", { name: "Масштаб" });
    // Общее правило `[&>*…]` накрывает и текстовую плашку: иначе её левая
    // рамка вставала бы рядом с правой рамкой соседа и шов был бы 2px.
    expect(group.className).toContain("[&>*:not(:first-child)]:-ml-px");
    expect(screen.getByText("100 %").className).toContain("bg-muted");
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
    expect(group.className).toContain("flex-col");
    expect(group.className).not.toContain("-ml-px");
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

  it("разворачивает разделитель по оси группы", () => {
    const { unmount } = render(() => (
      <ButtonGroup aria-label="Поиск">
        <Button>Найти</Button>
        <ButtonGroupSeparator />
      </ButtonGroup>
    ));
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    unmount();

    render(() => (
      <ButtonGroup aria-label="Поиск" orientation="vertical">
        <Button>Найти</Button>
        <ButtonGroupSeparator />
      </ButtonGroup>
    ));
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    expect(separator.className).toContain("h-px");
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
