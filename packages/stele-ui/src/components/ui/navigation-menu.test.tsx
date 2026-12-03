import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuMenu,
  NavigationMenuTrigger,
} from "./navigation-menu";

function Demo() {
  return (
    <NavigationMenu>
      <NavigationMenuMenu>
        <NavigationMenuTrigger>Product</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuItem href="/docs">Documentation</NavigationMenuItem>
          <NavigationMenuItem href="/pricing">Prices</NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuMenu>
      <NavigationMenuLink href="/about" current>
        About the project
      </NavigationMenuLink>
    </NavigationMenu>
  );
}

describe("NavigationMenu", () => {
  it("renders the top-level strip", () => {
    render(() => <Demo />);

    const root = screen.getByRole("menubar");
    expect(root).toHaveAttribute("data-slot", "navigation-menu");
    expect(root.closest("nav")).not.toBeNull();
    expect(screen.getByRole("menuitem", { name: /Product/ })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "About the project" })).toHaveAttribute("href", "/about");
  });

  it("Lights the active point via aria-current", () => {
    render(() => <Demo />);

    const current = screen.getByRole("menuitem", { name: "About the project" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.className).toContain("aria-[current=page]:bg-tag");
  });

  it("Opens the orientation panel and shows menu items", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("menuitem", { name: /Product/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.pointerDown(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Documentation" })).toHaveAttribute(
      "href",
      "/docs",
    );
  });

  it("Closes the panel on Escape", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("menuitem", { name: /Product/ });
    fireEvent.pointerDown(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("Opens keyboard panel", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("menuitem", { name: /Product/ });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <NavigationMenu class="custom" data-testid="navigation">
        <NavigationMenuMenu>
          <NavigationMenuTrigger class="custom-trigger">Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuItem href="/docs" class="custom-item" data-testid="item">
              Documentation
            </NavigationMenuItem>
          </NavigationMenuContent>
        </NavigationMenuMenu>
      </NavigationMenu>
    ));

    expect(screen.getByTestId("navigation").className).toContain("custom");
    expect(screen.getByRole("menuitem", { name: /Product/ }).className).toContain(
      "custom-trigger",
    );

    fireEvent.pointerDown(screen.getByRole("menuitem", { name: /Product/ }));
    expect(screen.getByTestId("item").className).toContain("custom-item");
  });
});
