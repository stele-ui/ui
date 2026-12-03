import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Trace, TraceStep, formatDuration } from "./trace";

describe("Trace", () => {
  it("turns the steps and gives the switch state via aria-expanded", () => {
    render(() => (
      <Trace duration={12_000}>
        <TraceStep title="Looking in the files" status="done" duration={900} />
      </Trace>
    ));

    const trigger = screen.getByRole("button", { name: /Thought for 12 seconds/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls");
    expect(screen.queryByText("Looking in the files")).not.toBeInTheDocument();

    trigger.click();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Looking in the files")).toBeInTheDocument();
  });

  it("Opens the list immediately and marks the container aria-busy during operation", () => {
    render(() => (
      <Trace defaultOpen busy>
        <TraceStep title="Reading Files" status="running" />
      </Trace>
    ));

    expect(screen.getByRole("button", { name: "Reasoning" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const step = screen.getByText("Reading Files").closest("[data-slot=trace-step]");
    expect(step).toHaveAttribute("data-status", "running");
    expect(document.querySelector("[data-slot=trace]")).toHaveAttribute("aria-busy", "true");
  });

  it("Opens step details with a separate button and controls the TraceStep outside", () => {
    render(() => (
      <Trace defaultOpen>
        <TraceStep title="Reading Files" details={<p>src/index.ts</p>} duration={2400} />
      </Trace>
    ));

    const stepTrigger = screen.getByRole("button", { name: /Reading Files/ });
    const step = stepTrigger.closest("[data-slot=trace-step]");
    expect(stepTrigger).toHaveAttribute("aria-expanded", "false");
    expect(step).toHaveAttribute("data-state", "closed");
    expect(screen.queryByText("src/index.ts")).not.toBeInTheDocument();

    stepTrigger.click();
    expect(stepTrigger).toHaveAttribute("aria-expanded", "true");
    expect(step).toHaveAttribute("data-state", "open");
    expect(screen.getByText("src/index.ts")).toBeInTheDocument();
  });

  it("controls the release of the TrackStep from the outside via the open and onopenChange", () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Trace defaultOpen>
        <TraceStep
          title="External step"
          details={<p>Details</p>}
          open={false}
          onOpenChange={onOpenChange}
        />
      </Trace>
    ));

    const stepTrigger = screen.getByRole("button", { name: /External step/ });
    stepTrigger.click();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(stepTrigger).toHaveAttribute("aria-expanded", "false");
  });

  it("controlled from the outside via the open and onopenChange", () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Trace open={false} summary="Thought" onOpenChange={onOpenChange}>
        <TraceStep title="Step" />
      </Trace>
    ));

    screen.getByRole("button", { name: "Thought" }).click();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Thought" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("Re-identifies class and drops attributes", () => {
    render(() => <Trace class="custom-class" data-testid="trace" summary="Progress" />);
    const trace = screen.getByTestId("trace");
    expect(trace.className).toContain("custom-class");
    expect(trace).toHaveAttribute("data-slot", "trace");
  });

  it("formats durations in English", () => {
    expect(formatDuration(0)).toBe("0 seconds");
    expect(formatDuration(450)).toBe("< 1 s");
    expect(formatDuration(1200)).toBe("1 second");
    expect(formatDuration(3000)).toBe("3 seconds");
    expect(formatDuration(12_000)).toBe("12 seconds");
    expect(formatDuration(65_000)).toBe("1 min 5 s");
  });
});
