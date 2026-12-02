import { render, screen } from "@solidjs/testing-library";
import { Wrench } from "lucide-solid";
import { describe, expect, it } from "vitest";
import { Marker } from "./marker";

describe("Marker", () => {
  it("рендерит разделитель с доступным именем и подписью", () => {
    render(() => <Marker>Начало диалога</Marker>);

    const separator = screen.getByRole("separator", { name: "Начало диалога" });
    expect(separator).toHaveAttribute("data-slot", "marker");
    expect(separator).toHaveAttribute("data-variant", "separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    expect(screen.getByText("Начало диалога")).toHaveAttribute("data-slot", "marker-label");
  });

  it("берёт имя из пропа label, когда подпись собрана из разметки", () => {
    render(() => (
      <Marker label="Шаг инструмента" icon={<Wrench />}>
        <span>Читаю файлы</span>
      </Marker>
    ));

    expect(screen.getByRole("separator", { name: "Шаг инструмента" })).toBeInTheDocument();
    expect(screen.getByText("Читаю файлы")).toBeInTheDocument();
  });

  it("в варианте note отдаёт текст как обычный контент с разрешённым переносом", () => {
    render(() => <Marker variant="note">Модель переключена на Stele 4</Marker>);

    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    const label = screen.getByText("Модель переключена на Stele 4");
    expect(label.className).toContain("text-center");
    expect(label.className).not.toContain("whitespace-nowrap");
    const note = label.closest("[data-slot=marker]");
    expect(note).toHaveAttribute("data-variant", "note");
    expect(note?.className).toContain("text-muted-foreground");
  });

  it("позволяет переопределить роль и класс", () => {
    render(() => <Marker class="custom-class" data-testid="marker" role="status" />);
    const marker = screen.getByTestId("marker");
    expect(marker.className).toContain("custom-class");
    expect(marker).toHaveAttribute("role", "status");
  });
});
