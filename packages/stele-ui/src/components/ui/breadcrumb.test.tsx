import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";

describe("Breadcrumb", () => {
  it("рендерит навигацию с доступным именем и списком", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Главная</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Компоненты</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    const nav = screen.getByRole("navigation", { name: "Хлебные крошки" });
    expect(nav).toHaveAttribute("data-slot", "breadcrumb");
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Главная" })).toHaveAttribute("href", "/");
  });

  it("помечает последний пункт как текущую страницу", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/components">Компоненты</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Кнопка</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    const current = screen.getByText("Кнопка");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("data-slot", "breadcrumb-page");
  });

  it("поддерживает ссылку с aria-current и усечение цепочки", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/components/button" current>
              Кнопка
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByText("Пропущенные пункты")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Кнопка" })).toHaveAttribute("aria-current", "page");
  });

  it("скрывает разделитель от скринридеров", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbSeparator data-testid="separator" />
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByTestId("separator")).toHaveAttribute("aria-hidden", "true");
  });

  it("переносит длинную цепочку, а не выезжает за контейнер", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList data-testid="list">
          <BreadcrumbItem data-testid="item">
            <BreadcrumbLink href="/docs/components/navigation/breadcrumb">
              breadcrumb-with-a-very-long-name
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    // Перенос — это три класса: список переносится, пункт сжимается,
    // текст рвётся по буквам. Без любого из них одно длинное слово
    // выталкивает всю цепочку за контейнер.
    expect(screen.getByTestId("list").className).toContain("flex-wrap");
    expect(screen.getByTestId("item").className).toContain("min-w-0");
    expect(screen.getByRole("link").className).toContain("wrap-anywhere");
  });

  it("даёт многоточию свою подпись для другой локали", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbEllipsis label="More pages" />
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByText("More pages")).toBeInTheDocument();
    expect(screen.queryByText("Пропущенные пункты")).not.toBeInTheDocument();
  });

  it("делает длинный список доступным для прокрутки с клавиатуры", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList variant="scroll">
          <BreadcrumbItem>
            <BreadcrumbPage>Длинное название страницы документации</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    const list = screen.getByRole("list");
    expect(list).toHaveAttribute("tabindex", "0");
    expect(list.className).toContain("overflow-x-auto");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Breadcrumb class="custom" data-testid="breadcrumb">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" class="custom-link" data-testid="link">
              Главная
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByTestId("breadcrumb").className).toContain("custom");
    expect(screen.getByTestId("link").className).toContain("custom-link");
  });
});
