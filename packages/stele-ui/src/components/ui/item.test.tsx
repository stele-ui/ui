import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
} from "./item";

describe("Item", () => {
  it("рендерит строку списка со слотами start/content/end", () => {
    render(() => (
      <ItemGroup>
        <Item>
          <ItemStart>01</ItemStart>
          <ItemContent>
            <ItemTitle>Контракт</ItemTitle>
            <ItemDescription>Обновлён сегодня</ItemDescription>
          </ItemContent>
          <ItemEnd>12 КБ</ItemEnd>
        </Item>
      </ItemGroup>
    ));

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-slot", "item");
    expect(screen.getByText("Контракт")).toBeInTheDocument();
    expect(screen.getByText("12 КБ")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="item-start"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="item-end"]')).not.toBeNull();
  });

  it("помечает выбранную строку состоянием selected", () => {
    render(() => (
      <ItemGroup>
        <Item selected>
          <ItemContent>
            <ItemTitle>Выбранная строка</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    ));

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-state", "selected");
    expect(item.className).toContain("bg-accent");
  });

  it("отключает строку и сообщает об этом вспомогательным технологиям", () => {
    render(() => (
      <ItemGroup>
        <Item disabled>
          <ItemContent>
            <ItemTitle>Недоступная строка</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    ));

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-disabled");
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item.className).toContain("opacity-50");
  });

  it("включает подсветку наведения только у интерактивных строк", () => {
    render(() => (
      <ItemGroup>
        <Item interactive data-testid="interactive" />
        <Item data-testid="static" />
      </ItemGroup>
    ));

    expect(screen.getByTestId("interactive").className).toContain("hover:bg-accent");
    expect(screen.getByTestId("static").className).not.toContain("hover:bg-accent");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <ItemGroup class="custom-group" aria-label="Файлы проекта" data-testid="group">
        <Item class="custom-item" data-testid="item" />
      </ItemGroup>
    ));

    expect(screen.getByTestId("group").className).toContain("custom-group");
    expect(screen.getByTestId("group")).toHaveAttribute("aria-label", "Файлы проекта");
    expect(screen.getByTestId("item").className).toContain("custom-item");
  });
});
