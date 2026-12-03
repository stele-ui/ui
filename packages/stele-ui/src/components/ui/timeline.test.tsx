import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Timeline, TimelineItem } from "./timeline";

describe("Timeline", () => {
  it("Resends the event tape with the list", () => {
    render(() => (
      <Timeline aria-label="History of releases">
        <TimelineItem date="12 March 2026" title="Relay 0.0">
          First public release
        </TimelineItem>
        <TimelineItem date="2 April 2026" title="Relay 0.2.0" />
      </Timeline>
    ));

    expect(screen.getByRole("list", { name: "History of releases" })).toHaveAttribute(
      "data-slot",
      "timeline",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("12 March 2026").tagName).toBe("TIME");
    expect(screen.getByText("Relay 0.0")).toHaveAttribute("data-slot", "timeline-title");
    expect(screen.getByText("First public release")).toHaveAttribute(
      "data-slot",
      "timeline-description",
    );
  });

  it("cutting the line at extreme events", () => {
    const { container } = render(() => (
      <Timeline>
        <TimelineItem date="Today" title="First" />
        <TimelineItem date="Yesterday" title="Second" />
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

  it("Paints a dot by tone of event", () => {
    const { container } = render(() => (
      <Timeline>
        <TimelineItem date="Today" title="Failure" tone="danger" />
      </Timeline>
    ));

    const marker = container.querySelector("[data-slot=timeline-marker]");
    expect(marker?.className).toContain("bg-danger");
  });

  it("takes class from the outside and arbitrary attributes", () => {
    const { container } = render(() => <Timeline class="custom" data-testid="timeline" />);

    expect(container.querySelector("[data-slot=timeline]")?.className).toContain("custom");
    expect(screen.getByTestId("timeline")).toHaveAttribute("data-slot", "timeline");
  });
});
