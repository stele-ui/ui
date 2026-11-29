import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { AspectRatio } from "./aspect-ratio";

describe("AspectRatio", () => {
  it("по умолчанию держит пропорции 16/9 и рендерит содержимое", () => {
    render(() => (
      <AspectRatio data-testid="ratio">
        <img src="/cover.png" alt="Обложка релиза" />
      </AspectRatio>
    ));

    expect(screen.getByTestId("ratio")).toHaveAttribute("data-slot", "aspect-ratio");
    expect(screen.getByTestId("ratio").className).toContain("aspect-video");
    expect(screen.getByAltText("Обложка релиза")).toBeInTheDocument();
  });

  it("переключает пропорции вариантом ratio", () => {
    render(() => (
      <>
        <AspectRatio ratio="square" data-testid="square" />
        <AspectRatio ratio="photo" data-testid="photo" />
        <AspectRatio ratio="wide" data-testid="wide" />
        <AspectRatio ratio="portrait" data-testid="portrait" />
      </>
    ));

    expect(screen.getByTestId("square").className).toContain("aspect-square");
    expect(screen.getByTestId("photo").className).toContain("aspect-[4/3]");
    expect(screen.getByTestId("wide").className).toContain("aspect-[21/9]");
    expect(screen.getByTestId("portrait").className).toContain("aspect-[3/4]");
  });

  it("обрезает углы только по пропу rounded", () => {
    render(() => (
      <>
        <AspectRatio data-testid="plain" />
        <AspectRatio rounded data-testid="rounded" />
      </>
    ));

    expect(screen.getByTestId("plain").className).not.toContain("rounded-md");
    expect(screen.getByTestId("rounded").className).toContain("rounded-md");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <AspectRatio class="custom" aria-label="Превью компонента" data-testid="ratio" />
    ));

    const ratio = screen.getByTestId("ratio");
    expect(ratio.className).toContain("custom");
    expect(ratio).toHaveAttribute("aria-label", "Превью компонента");
  });
});
