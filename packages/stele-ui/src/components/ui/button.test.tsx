import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("Resends the text button and default type", () => {
    render(() => <Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-slot", "button");
  });

  it("calls onClick by click", async () => {
    const onClick = vi.fn();
    render(() => <Button onClick={onClick}>Push it</Button>);
    screen.getByRole("button", { name: "Push it" }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not cause onClick in disabled state", () => {
    const onClick = vi.fn();
    render(() => (
      <Button disabled onClick={onClick}>
        You can’t
      </Button>
    ));
    const button = screen.getByRole("button", { name: "You can’t" });
    expect(button).toBeDisabled();
    button.click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Applys options and allows the classes to be re-defined from the outside", () => {
    render(() => (
      <Button variant="primary" size="lg" class="custom-class">
        Okay
      </Button>
    ));
    const button = screen.getByRole("button", { name: "Okay" });
    expect(button.className).toContain("bg-primary");
    expect(button.className).toContain("h-control-lg");
    expect(button.className).toContain("custom-class");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => (
      <Button aria-label="Close" data-testid="x">
        ×
      </Button>
    ));
    expect(screen.getByTestId("x")).toHaveAttribute("aria-label", "Close");
  });
});
