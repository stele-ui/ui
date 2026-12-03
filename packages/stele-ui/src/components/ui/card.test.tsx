import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
} from "./card";

describe("Card", () => {
  it("renders the composite card with all slots", () => {
    render(() => (
      <Card>
        <CardHeader>
          <CardTitle>Heading</CardTitle>
          <CardDescription>Description</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Basement</CardFooter>
      </Card>
    ));

    expect(screen.getByText("Heading")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("Description")).toHaveAttribute("data-slot", "card-description");
    expect(screen.getByText("Action")).toHaveAttribute("data-slot", "card-action");
    expect(screen.getByText("Body")).toHaveAttribute("data-slot", "card-content");
    expect(screen.getByText("Basement")).toHaveAttribute("data-slot", "card-footer");
  });

  it("default uses the option of plain with a transparent frame, and in hover and bordered changes the boundary", () => {
    const { container } = render(() => (
      <div>
        <Card data-testid="plain" />
        <Card variant="hover" data-testid="hover" />
        <Card variant="bordered" data-testid="bordered" />
      </div>
    ));

    const plain = screen.getByTestId("plain");
    const hover = screen.getByTestId("hover");
    const bordered = container.querySelector('[data-testid="bordered"]');

    expect(plain.className).toContain("border-transparent");
    expect(hover.className).toContain("hover:border-border-hover");
    // ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪ ♪:
    // The only remaining markings are the last, i.e. the visible boundary.
    expect(bordered?.className).toContain("border-border");
    expect(bordered?.className).not.toContain("border-transparent");
    expect(cardVariants({ variant: "hover" })).toContain("hover:border-border-hover");
  });

  it("allows classes to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <Card class="custom-card" data-testid="card" aria-label="Module card">
        <CardContent>Contact</CardContent>
      </Card>
    ));

    const card = screen.getByTestId("card");
    expect(card.className).toContain("custom-card");
    expect(card).toHaveAttribute("aria-label", "Module card");
  });
});
