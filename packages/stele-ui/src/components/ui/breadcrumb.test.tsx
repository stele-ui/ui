import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";

describe("Breadcrumb", () => {
  it("renders navigation with an accessible name and list", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Components</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    const nav = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(nav).toHaveAttribute("data-slot", "breadcrumb");
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  });

  it("Marks the last paragraph as the current page", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/components">Components</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Button</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    const current = screen.getByText("Button");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("data-slot", "breadcrumb-page");
  });

  it("Supports the reference to aria-surrent and chain closure", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/components/button" current>
              Button
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByText("Missed items")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Button" })).toHaveAttribute("aria-current", "page");
  });

  it("hides the dime from the screen readers", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbSeparator data-testid="separator" />
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByTestId("separator")).toHaveAttribute("aria-hidden", "true");
  });

  it("He’s carrying a long chain, not going behind a container", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList data-testid="list">
          <BreadcrumbItem data-testid="item">
            <BreadcrumbLink href="/docs/components/navigation/breadcrumb">
              breadcrumb-with-a-very-long-name
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    // The transfer is three classes: the list is moved, the paragraph is compressed,
    // The text breaks in letters. Without any of them, one long word
    // He’s pushing the whole chain behind the container.
    expect(screen.getByTestId("list").className).toContain("flex-wrap");
    expect(screen.getByTestId("item").className).toContain("min-w-0");
    expect(screen.getByRole("link").className).toContain("wrap-anywhere");
  });

  it("gives you a lot of strings for another locoly", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbEllipsis label="More pages" />
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByText("More pages")).toBeInTheDocument();
    expect(screen.queryByText("Missed items")).not.toBeInTheDocument();
  });

  it("Makes a long list available for keyboard rolling", () => {
    render(() => (
      <Breadcrumb>
        <BreadcrumbList variant="scroll">
          <BreadcrumbItem>
            <BreadcrumbPage>Long page title of documentation</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    const list = screen.getByRole("list");
    expect(list).toHaveAttribute("tabindex", "0");
    expect(list.className).toContain("overflow-x-auto");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <Breadcrumb class="custom" data-testid="breadcrumb">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" class="custom-link" data-testid="link">
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ));

    expect(screen.getByTestId("breadcrumb").className).toContain("custom");
    expect(screen.getByTestId("link").className).toContain("custom-link");
  });
});
