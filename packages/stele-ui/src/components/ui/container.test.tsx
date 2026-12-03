import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Container } from "./container";

describe("Container", () => {
  it("renders the contents and center it in the 10px fields", () => {
    render(() => (
      <Container data-testid="container">
        <p>Components</p>
      </Container>
    ));

    const container = screen.getByTestId("container");
    expect(container).toHaveAttribute("data-slot", "container");
    expect(container.className).toContain("mx-auto");
    expect(container.className).toContain("px-2.5");
    expect(screen.getByText("Components")).toBeInTheDocument();
  });

  it("Switches width to size", () => {
    render(() => (
      <>
        <Container size="narrow" data-testid="narrow" />
        <Container data-testid="default" />
        <Container size="wide" data-testid="wide" />
      </>
    ));

    expect(screen.getByTestId("narrow").className).toContain("max-w-3xl");
    expect(screen.getByTestId("default").className).toContain("max-w-page");
    expect(screen.getByTestId("wide").className).toContain("max-w-full");
  });

  it("allows the class to be re-defined from the outside", () => {
    render(() => <Container class="custom" data-testid="container" />);
    expect(screen.getByTestId("container").className).toContain("custom");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => <Container aria-label="Work Area" data-testid="container" />);
    expect(screen.getByTestId("container")).toHaveAttribute("aria-label", "Work Area");
  });
});
