import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Section, SectionDescription, SectionHeader, SectionTitle } from "./section";

describe("Section", () => {
  it("рендерит секцию с якорем и отступом под sticky-шапку", () => {
    render(() => (
      <Section id="api" title="API" description="Пропсы компонента">
        <p>Таблица</p>
      </Section>
    ));

    const section = screen.getByText("API").closest("section");
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute("id", "api");
    expect(section).toHaveAttribute("data-slot", "section");
    expect(section!.className).toContain("scroll-mt-header");
    expect(screen.getByText("Таблица")).toBeInTheDocument();
  });

  it("рендерит заголовок ступенью h2 и описание", () => {
    render(() => <Section title="Варианты" description="Шесть вариантов кнопки" />);

    expect(screen.getByRole("heading", { name: "Варианты", level: 2 })).toBeInTheDocument();
    expect(screen.getByText("Шесть вариантов кнопки").className).toContain("text-muted-foreground");
  });

  it("без заголовка и описания шапку не рендерит", () => {
    render(() => <Section data-testid="section">Только содержимое</Section>);

    expect(screen.getByTestId("section")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("собирается вручную из частей и принимает внешний класс", () => {
    render(() => (
      <Section class="custom" data-testid="section">
        <SectionHeader>
          <SectionTitle>Доступность</SectionTitle>
          <SectionDescription>Клавиатура и ARIA</SectionDescription>
        </SectionHeader>
      </Section>
    ));

    expect(screen.getByTestId("section").className).toContain("custom");
    expect(screen.getByRole("heading", { name: "Доступность" })).toBeInTheDocument();
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Section aria-label="Раздел документации" data-testid="section" />);
    expect(screen.getByTestId("section")).toHaveAttribute("aria-label", "Раздел документации");
  });

  it("связывает секцию с заголовком через aria-labelledby", () => {
    render(() => <Section title="API" description="Пропсы компонента" data-testid="section" />);

    const section = screen.getByTestId("section");
    const heading = screen.getByRole("heading", { name: "API" });
    const labelledBy = section.getAttribute("aria-labelledby");

    expect(labelledBy).toBeTruthy();
    expect(heading).toHaveAttribute("id", labelledBy!);
  });

  it("не подписывает секцию без заголовка", () => {
    render(() => <Section data-testid="section">Только содержимое</Section>);
    expect(screen.getByTestId("section")).not.toHaveAttribute("aria-labelledby");
  });
});
