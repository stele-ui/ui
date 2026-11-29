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

  it("выравнивает слот начала по заголовку, когда есть описание", () => {
    render(() => (
      <ItemGroup>
        <Item data-testid="item">
          <ItemStart data-testid="start" />
          <ItemContent>
            <ItemTitle>Контракт</ItemTitle>
            <ItemDescription>Правила приёмки</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    ));

    expect(screen.getByTestId("item").className).toContain("group/item");
    const start = screen.getByTestId("start");
    expect(start.className).toContain("group-has-[[data-slot=item-description]]/item:self-start");
    expect(start.className).toContain("group-has-[[data-slot=item-description]]/item:mt-0.5");
  });

  it("обрезает длинное значение в слоте конца, а не выдавливает строку", () => {
    render(() => (
      <ItemGroup>
        <Item>
          <ItemContent>
            <ItemTitle>Токены</ItemTitle>
          </ItemContent>
          <ItemEnd data-testid="end">
            <span class="mono">12 КБ</span>
          </ItemEnd>
        </Item>
      </ItemGroup>
    ));

    const end = screen.getByTestId("end");
    expect(end.className).toContain("min-w-0");
    expect(end.className).not.toContain("shrink-0");
    expect(end.className).toContain("[&>*]:truncate");
  });
});
