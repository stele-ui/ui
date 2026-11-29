import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { StatusDot } from "./status-dot";

describe("StatusDot", () => {
  it("несёт текстовый статус в доступном имени", () => {
    const { container } = render(() => <StatusDot status="online" showLabel />);

    const dot = screen.getByRole("img", { name: "В сети" });
    expect(dot).toHaveAttribute("data-slot", "status-dot");
    expect(container.querySelector("[data-slot=status-dot-core]")?.className).toContain("bg-success");
    expect(container.querySelector("[data-slot=status-dot-label]")).toHaveTextContent("В сети");
  });

  it("переводит статус в свой цвет и подпись", () => {
    const { container } = render(() => <StatusDot status="busy" showLabel />);

    expect(screen.getByRole("img", { name: "Занят" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=status-dot-core]")?.className).toContain(
      "bg-destructive",
    );
  });

  it("рисует пульсацию только по запросу и гасит её при reduce", () => {
    const { container } = render(() => <StatusDot pulse />);

    const pulse = container.querySelector("[data-slot=status-dot-pulse]");
    expect(pulse?.className).toContain("animate-ping");
    expect(pulse?.className).toContain("motion-reduce:hidden");
  });

  it("без pulse пульсации нет", () => {
    const { container } = render(() => <StatusDot />);

    expect(container.querySelector("[data-slot=status-dot-pulse]")).toBeNull();
  });

  it("меняет размер, подпись и переопределяется классом снаружи", () => {
    const { container } = render(() => (
      <StatusDot size="lg" label="Идёт запись" class="custom-dot" data-testid="dot" />
    ));

    const dot = screen.getByTestId("dot");
    expect(dot.className).toContain("custom-dot");
    expect(dot).toHaveAttribute("aria-label", "Идёт запись");
    expect(container.querySelector("[data-slot=status-dot-core]")?.className).toContain("size-3");
  });
});
