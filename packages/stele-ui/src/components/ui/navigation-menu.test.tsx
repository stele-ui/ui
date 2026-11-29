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
        <NavigationMenuTrigger>Продукт</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuItem href="/docs">Документация</NavigationMenuItem>
          <NavigationMenuItem href="/pricing">Цены</NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuMenu>
      <NavigationMenuLink href="/about" current>
        О проекте
      </NavigationMenuLink>
    </NavigationMenu>
  );
}

describe("NavigationMenu", () => {
  it("рендерит полосу пунктов верхнего уровня", () => {
    render(() => <Demo />);

    const root = screen.getByRole("menubar");
    expect(root).toHaveAttribute("data-slot", "navigation-menu");
    expect(root.closest("nav")).not.toBeNull();
    expect(screen.getByRole("menuitem", { name: /Продукт/ })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "О проекте" })).toHaveAttribute("href", "/about");
  });

  it("подсвечивает активный пункт через aria-current", () => {
    render(() => <Demo />);

    const current = screen.getByRole("menuitem", { name: "О проекте" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.className).toContain("aria-[current=page]:bg-tag");
  });

  it("раскрывает панель по наведению и показывает пункты меню", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("menuitem", { name: /Продукт/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.pointerDown(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Документация" })).toHaveAttribute(
      "href",
      "/docs",
    );
  });

  it("закрывает панель по Escape", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("menuitem", { name: /Продукт/ });
    fireEvent.pointerDown(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("открывает панель с клавиатуры", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("menuitem", { name: /Продукт/ });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <NavigationMenu class="custom" data-testid="navigation">
        <NavigationMenuMenu>
          <NavigationMenuTrigger class="custom-trigger">Продукт</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuItem href="/docs" class="custom-item" data-testid="item">
              Документация
            </NavigationMenuItem>
          </NavigationMenuContent>
        </NavigationMenuMenu>
      </NavigationMenu>
    ));

    expect(screen.getByTestId("navigation").className).toContain("custom");
    expect(screen.getByRole("menuitem", { name: /Продукт/ }).className).toContain(
      "custom-trigger",
    );

    fireEvent.pointerDown(screen.getByRole("menuitem", { name: /Продукт/ }));
    expect(screen.getByTestId("item").className).toContain("custom-item");
  });
});
