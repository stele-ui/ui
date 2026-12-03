import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { AspectRatio } from "./aspect-ratio";

describe("AspectRatio", () => {
  it("default 16/9 and rendezvous the contents", () => {
    render(() => (
      <AspectRatio data-testid="ratio">
        <img src="/cover.png" alt="Release cover" />
      </AspectRatio>
    ));

    expect(screen.getByTestId("ratio")).toHaveAttribute("data-slot", "aspect-ratio");
    expect(screen.getByTestId("ratio").className).toContain("aspect-video");
    expect(screen.getByAltText("Release cover")).toBeInTheDocument();
  });

  it("changes proportions with the ratuo version", () => {
    render(() => (
      <>
        <AspectRatio ratio="square" data-testid="square" />
        <AspectRatio ratio="photo" data-testid="photo" />
        <AspectRatio ratio="wide" data-testid="wide" />
        <AspectRatio ratio="portrait" data-testid="portrait" />
      </>
    ));

    expect(screen.getByTestId("square").className).toContain("aspect-square");
    expect(screen.getByTestId("photo").className).toContain("aspect-4/3");
    expect(screen.getByTestId("wide").className).toContain("aspect-21/9");
    expect(screen.getByTestId("portrait").className).toContain("aspect-3/4");
  });

  it("Cuts corners only on the skip of the runded", () => {
    render(() => (
      <>
        <AspectRatio data-testid="plain" />
        <AspectRatio rounded data-testid="rounded" />
      </>
    ));

    expect(screen.getByTestId("plain").className).not.toContain("rounded-md");
    expect(screen.getByTestId("rounded").className).toContain("rounded-md");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <AspectRatio class="custom" aria-label="Overhead" data-testid="ratio" />
    ));

    const ratio = screen.getByTestId("ratio");
    expect(ratio.className).toContain("custom");
    expect(ratio).toHaveAttribute("aria-label", "Overhead");
  });
});
