import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DescriptionItem, DescriptionList } from "./description-list";

describe("DescriptionList", () => {
  it("рендерит пары «термин → значение»", () => {
    const { container } = render(() => (
      <DescriptionList>
        <DescriptionItem term="Стек">SolidJS 1.9</DescriptionItem>
        <DescriptionItem term="Стили">Tailwind CSS v4</DescriptionItem>
      </DescriptionList>
    ));

    expect(container.querySelector("[data-slot=description-list]")?.tagName).toBe("DL");
    expect(screen.getByText("Стек").tagName).toBe("DT");
    expect(screen.getByText("SolidJS 1.9").tagName).toBe("DD");
    expect(container.querySelectorAll("[data-slot=description-item]")).toHaveLength(2);
  });

  it("разворачивает пары в одну колонку на мобильных", () => {
    const { container } = render(() => (
      <DescriptionList>
        <DescriptionItem term="Лицензия">MIT</DescriptionItem>
      </DescriptionList>
    ));

    const row = container.querySelector("[data-slot=description-item]");
    expect(row?.className).toContain("grid");
    expect(row?.className).toContain("md:grid-cols-[minmax(0,12rem)_1fr]");
    expect(row?.className).toContain("border-b");
    expect(row?.className).toContain("border-border");
  });

  it("показывает прочерк, когда значения нет", () => {
    render(() => (
      <DescriptionList>
        <DescriptionItem term="Обновлено" />
      </DescriptionList>
    ));

    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("принимает класс снаружи и произвольные атрибуты на списке и строке", () => {
    const { container } = render(() => (
      <DescriptionList class="custom" aria-label="Характеристики">
        <DescriptionItem term="Версия" data-testid="row-version" class="item-custom">
          0.1.0
        </DescriptionItem>
      </DescriptionList>
    ));

    const list = container.querySelector("[data-slot=description-list]");
    expect(list?.className).toContain("custom");
    expect(list).toHaveAttribute("aria-label", "Характеристики");

    const item = screen.getByTestId("row-version");
    expect(item).toHaveAttribute("data-slot", "description-item");
    expect(item.className).toContain("item-custom");
  });
});
