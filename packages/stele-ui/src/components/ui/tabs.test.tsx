import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

function Demo() {
  return (
    <Tabs defaultValue="props">
      <TabsList variant="pill">
        <TabsTrigger value="props">Пропсы</TabsTrigger>
        <TabsTrigger value="a11y">Доступность</TabsTrigger>
      </TabsList>
      <TabsContent value="props">Таблица пропсов</TabsContent>
      <TabsContent value="a11y">Клавиатура и ARIA</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("рендерит список вкладок и панель активной", () => {
    render(() => <Demo />);

    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "pill");
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Таблица пропсов");
  });

  it("помечает активную вкладку data-state и aria-selected", () => {
    render(() => <Demo />);

    const active = screen.getByRole("tab", { name: "Пропсы" });
    expect(active).toHaveAttribute("data-state", "active");
    expect(active).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Доступность" })).toHaveAttribute(
      "data-state",
      "inactive",
    );
  });

  it("связывает вкладку и панель через aria-controls и aria-labelledby", () => {
    render(() => <Demo />);

    const tab = screen.getByRole("tab", { name: "Пропсы" });
    const panel = screen.getByRole("tabpanel");

    expect(tab).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("aria-labelledby", tab.id);
  });

  it("переключает панель по клику", () => {
    render(() => <Demo />);

    screen.getByRole("tab", { name: "Доступность" }).click();

    expect(screen.getByRole("tab", { name: "Доступность" })).toHaveAttribute(
      "data-state",
      "active",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Клавиатура и ARIA");
  });

  it("переключает вкладки стрелками с клавиатуры", () => {
    render(() => <Demo />);

    const first = screen.getByRole("tab", { name: "Пропсы" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });

    expect(screen.getByRole("tab", { name: "Доступность" })).toHaveAttribute(
      "data-state",
      "active",
    );
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Tabs defaultValue="one" class="custom" data-testid="tabs" aria-label="Разделы компонента">
        <TabsList class="custom-list">
          <TabsTrigger value="one">Первый</TabsTrigger>
        </TabsList>
        <TabsContent value="one" class="custom-content">
          Содержимое
        </TabsContent>
      </Tabs>
    ));

    expect(screen.getByTestId("tabs").className).toContain("custom");
    expect(screen.getByTestId("tabs")).toHaveAttribute("aria-label", "Разделы компонента");
    expect(screen.getByRole("tablist").className).toContain("custom-list");
    expect(screen.getByRole("tabpanel").className).toContain("custom-content");
  });

  it("поддерживает вертикальную ориентацию", () => {
    render(() => (
      <Tabs defaultValue="props" orientation="vertical" data-testid="vertical-tabs">
        <TabsList variant="line">
          <TabsTrigger value="props">Пропсы</TabsTrigger>
          <TabsTrigger value="a11y">Доступность</TabsTrigger>
        </TabsList>
        <TabsContent value="props">Таблица пропсов</TabsContent>
        <TabsContent value="a11y">Клавиатура и ARIA</TabsContent>
      </Tabs>
    ));

    const root = screen.getByTestId("vertical-tabs");
    const list = screen.getByRole("tablist");
    const first = screen.getByRole("tab", { name: "Пропсы" });

    expect(root).toHaveAttribute("data-orientation", "vertical");
    expect(root.className).toContain("data-[orientation=vertical]:flex-row");
    expect(list).toHaveAttribute("aria-orientation", "vertical");
    expect(list).toHaveAttribute("data-orientation", "vertical");
    expect(list.className).toContain("data-[orientation=vertical]:flex-col");
    expect(first).toHaveAttribute("data-orientation", "vertical");

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(screen.getByRole("tab", { name: "Доступность" })).toHaveAttribute(
      "data-state",
      "active",
    );
  });
});
