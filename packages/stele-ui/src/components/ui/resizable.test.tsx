import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Resizable, ResizableHandle, ResizablePanel } from "./resizable";

function Demo(props: { orientation?: "horizontal" | "vertical" }) {
  return (
    <Resizable orientation={props.orientation} class="h-40" data-testid="resizable">
      <ResizablePanel initialSize={0.3} minSize={0.2}>
        Список
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel initialSize={0.7} maxSize={0.8}>
        Содержимое
      </ResizablePanel>
    </Resizable>
  );
}

describe("Resizable", () => {
  it("рендерит панели и разделитель с ARIA-контрактом", () => {
    render(() => <Demo />);

    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    expect(handle).toHaveAttribute("aria-valuenow", "0.3");
    expect(handle).toHaveAttribute("aria-valuemin", "0.2");
    expect(handle).toHaveAttribute("aria-valuemax", "1");
    expect(handle).toHaveAttribute("aria-controls");
    expect(document.querySelectorAll('[data-slot="resizable-panel"]')).toHaveLength(2);
  });

  it("меняет размер стрелками с клавиатуры", () => {
    render(() => <Demo />);

    const handle = screen.getByRole("separator");
    handle.focus();
    fireEvent.keyDown(handle, { key: "ArrowRight" });

    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(0.3);
  });

  it("сбрасывает размеры двойным кликом", () => {
    render(() => <Demo />);

    const handle = screen.getByRole("separator");
    handle.focus();
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    const resized = Number(handle.getAttribute("aria-valuenow"));
    expect(resized).toBeGreaterThan(0.3);

    fireEvent.dblClick(handle);

    expect(Number(handle.getAttribute("aria-valuenow"))).toBeCloseTo(0.3, 5);
  });

  it("поддерживает вертикальную ориентацию", () => {
    render(() => <Demo orientation="vertical" />);

    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByTestId("resizable")).toHaveAttribute("data-orientation", "vertical");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Resizable class="custom" aria-label="Редактор и превью" data-testid="resizable">
        <ResizablePanel class="custom-panel">Слева</ResizablePanel>
        <ResizableHandle class="custom-handle" data-testid="handle" />
        <ResizablePanel>Справа</ResizablePanel>
      </Resizable>
    ));

    expect(screen.getByTestId("resizable").className).toContain("custom");
    expect(screen.getByTestId("resizable")).toHaveAttribute("aria-label", "Редактор и превью");
    expect(screen.getByTestId("handle").className).toContain("custom-handle");
    expect(document.querySelector(".custom-panel")).not.toBeNull();
  });

  it("рендерит плашку-ручку при withHandle", () => {
    render(() => (
      <Resizable>
        <ResizablePanel>Слева</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>Справа</ResizablePanel>
      </Resizable>
    ));

    const grip = document.querySelector('[data-slot="resizable-handle-grip"]');
    expect(grip).not.toBeNull();
    expect(grip?.querySelector("svg")).not.toBeNull();
  });
});
