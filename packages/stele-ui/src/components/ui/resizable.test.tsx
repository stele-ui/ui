import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Resizable, ResizableHandle, ResizablePanel } from "./resizable";

function Demo(props: { orientation?: "horizontal" | "vertical" }) {
  return (
    <Resizable orientation={props.orientation} class="h-40" data-testid="resizable">
      <ResizablePanel initialSize={0.3} minSize={0.2}>
        List
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel initialSize={0.7} maxSize={0.8}>
        Content
      </ResizablePanel>
    </Resizable>
  );
}

describe("Resizable", () => {
  it("renders panel and ARIA contract divider", () => {
    render(() => <Demo />);

    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    expect(handle).toHaveAttribute("aria-valuenow", "0.3");
    expect(handle).toHaveAttribute("aria-valuemin", "0.2");
    expect(handle).toHaveAttribute("aria-valuemax", "1");
    expect(handle).toHaveAttribute("aria-controls");
    expect(document.querySelectorAll('[data-slot="resizable-panel"]')).toHaveLength(2);
  });

  it("changes the size of the arrows from the keyboard", () => {
    render(() => <Demo />);

    const handle = screen.getByRole("separator");
    handle.focus();
    fireEvent.keyDown(handle, { key: "ArrowRight" });

    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(0.3);
  });

  it("drops the dimensions with a double click", () => {
    render(() => <Demo />);

    const handle = screen.getByRole("separator");
    handle.focus();
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    const resized = Number(handle.getAttribute("aria-valuenow"));
    expect(resized).toBeGreaterThan(0.3);

    fireEvent.dblClick(handle);

    expect(Number(handle.getAttribute("aria-valuenow"))).toBeCloseTo(0.3, 5);
  });

  it("Supports vertical orientation", () => {
    render(() => <Demo orientation="vertical" />);

    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByTestId("resizable")).toHaveAttribute("data-orientation", "vertical");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <Resizable class="custom" aria-label="Editor and Prove" data-testid="resizable">
        <ResizablePanel class="custom-panel">Left</ResizablePanel>
        <ResizableHandle class="custom-handle" data-testid="handle" />
        <ResizablePanel>Right drawer</ResizablePanel>
      </Resizable>
    ));

    expect(screen.getByTestId("resizable").className).toContain("custom");
    expect(screen.getByTestId("resizable")).toHaveAttribute("aria-label", "Editor and Prove");
    expect(screen.getByTestId("handle").className).toContain("custom-handle");
    expect(document.querySelector(".custom-panel")).not.toBeNull();
  });

  it("renders the pen cap at the withhandle", () => {
    render(() => (
      <Resizable>
        <ResizablePanel>Left</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>Right drawer</ResizablePanel>
      </Resizable>
    ));

    const grip = document.querySelector('[data-slot="resizable-handle-grip"]');
    expect(grip).not.toBeNull();
    expect(grip?.querySelector("svg")).not.toBeNull();
  });
});
