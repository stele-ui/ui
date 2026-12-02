import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("рендерит h1, описание и действия", () => {
    render(() => (
      <PageHeader
        title="Кнопка"
        description="Шесть вариантов, четыре размера"
        actions={<button type="button">Скопировать</button>}
      />
    ));

    expect(screen.getByRole("heading", { level: 1, name: "Кнопка" })).toBeInTheDocument();
    expect(screen.getByText("Шесть вариантов, четыре размера")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Скопировать" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="page-header-actions"]')).not.toBeNull();
  });

  it("строит хлебные крошки и помечает текущую страницу", () => {
    render(() => (
      <PageHeader
        title="Кнопка"
        breadcrumbs={[
          { label: "Компоненты", href: "/components" },
          { label: "Кнопка" },
        ]}
      />
    ));

    expect(screen.getByRole("navigation", { name: "Хлебные крошки" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Компоненты" })).toHaveAttribute(
      "href",
      "/components",
    );
    expect(screen.getByText("Кнопка", { selector: '[data-slot="breadcrumb-page"]' })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("складывается в колонку на мобильном", () => {
    render(() => <PageHeader title="Кнопка" actions={<button type="button">Ок</button>} />);

    const header = document.querySelector('[data-slot="page-header"]')!;
    expect(header.className).toContain("flex-col");
    expect(header.className).toContain("md:flex-row");
  });

  it("рендерит дополнительный слот children под описанием", () => {
    render(() => (
      <PageHeader title="Кнопка">
        <p>Дополнительная строка</p>
      </PageHeader>
    ));

    expect(screen.getByText("Дополнительная строка")).toBeInTheDocument();
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => <PageHeader title="Кнопка" class="custom" data-testid="header" />);

    const header = screen.getByTestId("header");
    expect(header.className).toContain("custom");
    expect(header.tagName).toBe("HEADER");
    expect(header).toHaveAttribute("data-slot", "page-header");
  });

  it("переносит длинный заголовок и описание, а не выдавливает их за край", () => {
    render(() => <PageHeader title="Переключатель темы" description="Длинное пояснение" />);

    expect(document.querySelector('[data-slot="page-header-title"]')!.className).toContain(
      "wrap-break-word",
    );
    expect(document.querySelector('[data-slot="page-header-description"]')!.className).toContain(
      "wrap-break-word",
    );
  });

  it("позволяет переопределить aria-label навигации крошек через breadcrumbLabel", () => {
    render(() => (
      <PageHeader
        title="Button"
        breadcrumbLabel="Breadcrumb"
        breadcrumbs={[{ label: "Components", href: "/components" }, { label: "Button" }]}
      />
    ));

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  });
});
