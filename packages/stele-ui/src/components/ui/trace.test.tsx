import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Trace, TraceStep, formatDuration } from "./trace";

describe("Trace", () => {
  it("сворачивает шаги и отдаёт состояние переключателя через aria-expanded", () => {
    render(() => (
      <Trace duration={12_000}>
        <TraceStep title="Ищу в документации" status="done" duration={900} />
      </Trace>
    ));

    const trigger = screen.getByRole("button", { name: /Размышлял 12 секунд/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls");
    expect(screen.queryByText("Ищу в документации")).not.toBeInTheDocument();

    trigger.click();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Ищу в документации")).toBeInTheDocument();
  });

  it("раскрывает список сразу и помечает контейнер aria-busy во время работы", () => {
    render(() => (
      <Trace defaultOpen busy>
        <TraceStep title="Читаю файлы" status="running" />
      </Trace>
    ));

    expect(screen.getByRole("button", { name: "Ход рассуждений" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const step = screen.getByText("Читаю файлы").closest("[data-slot=trace-step]");
    expect(step).toHaveAttribute("data-status", "running");
    expect(document.querySelector("[data-slot=trace]")).toHaveAttribute("aria-busy", "true");
  });

  it("раскрывает подробности шага отдельной кнопкой и управляет TraceStep снаружи", () => {
    render(() => (
      <Trace defaultOpen>
        <TraceStep title="Читаю файлы" details={<p>src/index.ts</p>} duration={2400} />
      </Trace>
    ));

    const stepTrigger = screen.getByRole("button", { name: /Читаю файлы/ });
    const step = stepTrigger.closest("[data-slot=trace-step]");
    expect(stepTrigger).toHaveAttribute("aria-expanded", "false");
    expect(step).toHaveAttribute("data-state", "closed");
    expect(screen.queryByText("src/index.ts")).not.toBeInTheDocument();

    stepTrigger.click();
    expect(stepTrigger).toHaveAttribute("aria-expanded", "true");
    expect(step).toHaveAttribute("data-state", "open");
    expect(screen.getByText("src/index.ts")).toBeInTheDocument();
  });

  it("управляет раскрытием TraceStep снаружи через open и onOpenChange", () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Trace defaultOpen>
        <TraceStep
          title="Внешний шаг"
          details={<p>Детали</p>}
          open={false}
          onOpenChange={onOpenChange}
        />
      </Trace>
    ));

    const stepTrigger = screen.getByRole("button", { name: /Внешний шаг/ });
    stepTrigger.click();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(stepTrigger).toHaveAttribute("aria-expanded", "false");
  });

  it("управляется снаружи через open и onOpenChange", () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Trace open={false} summary="Размышления" onOpenChange={onOpenChange}>
        <TraceStep title="Шаг" />
      </Trace>
    ));

    screen.getByRole("button", { name: "Размышления" }).click();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Размышления" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("переопределяет класс и пробрасывает атрибуты", () => {
    render(() => <Trace class="custom-class" data-testid="trace" summary="Ход" />);
    const trace = screen.getByTestId("trace");
    expect(trace.className).toContain("custom-class");
    expect(trace).toHaveAttribute("data-slot", "trace");
  });

  it("склоняет длительность по-русски", () => {
    expect(formatDuration(0)).toBe("0 секунд");
    expect(formatDuration(450)).toBe("< 1 с");
    expect(formatDuration(1200)).toBe("1 секунда");
    expect(formatDuration(3000)).toBe("3 секунды");
    expect(formatDuration(12_000)).toBe("12 секунд");
    expect(formatDuration(65_000)).toBe("1 мин 5 с");
  });
});
