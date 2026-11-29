import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Timeline, TimelineItem } from "./timeline";

describe("Timeline", () => {
  it("рендерит ленту событий списком", () => {
    render(() => (
      <Timeline aria-label="История релизов">
        <TimelineItem date="12 марта 2026" title="Релиз 0.1.0">
          Первый публичный выпуск
        </TimelineItem>
        <TimelineItem date="2 апреля 2026" title="Релиз 0.2.0" />
      </Timeline>
    ));

    expect(screen.getByRole("list", { name: "История релизов" })).toHaveAttribute(
      "data-slot",
      "timeline",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("12 марта 2026").tagName).toBe("TIME");
    expect(screen.getByText("Релиз 0.1.0")).toHaveAttribute("data-slot", "timeline-title");
    expect(screen.getByText("Первый публичный выпуск")).toHaveAttribute(
      "data-slot",
      "timeline-description",
    );
  });

  it("подрезает линию у крайних событий", () => {
    const { container } = render(() => (
      <Timeline>
        <TimelineItem date="Сегодня" title="Первое" />
        <TimelineItem date="Вчера" title="Второе" />
      </Timeline>
    ));

    const rails = container.querySelectorAll("[data-slot=timeline-rail]");
    expect(rails).toHaveLength(2);
    for (const rail of rails) {
      expect(rail.className).toContain("border-l");
      expect(rail.className).toContain("border-border");
      expect(rail.className).toContain("group-last:hidden");
    }
    expect(container.querySelectorAll("[data-slot=timeline-marker]")).toHaveLength(2);
    expect(rails[0]?.className).toContain("group-first:top-3");
  });

  it("красит точку по тону события", () => {
    const { container } = render(() => (
      <Timeline>
        <TimelineItem date="Сегодня" title="Сбой" tone="danger" />
      </Timeline>
    ));

    const marker = container.querySelector("[data-slot=timeline-marker]");
    expect(marker?.className).toContain("bg-danger");
  });

  it("принимает класс снаружи и произвольные атрибуты", () => {
    const { container } = render(() => <Timeline class="custom" data-testid="timeline" />);

    expect(container.querySelector("[data-slot=timeline]")?.className).toContain("custom");
    expect(screen.getByTestId("timeline")).toHaveAttribute("data-slot", "timeline");
  });
});
